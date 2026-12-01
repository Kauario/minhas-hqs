import './shim.js';
import { TelegramClient, Api } from 'telegram';
import { StringSession } from 'telegram/sessions';
import { Preferences } from '@capacitor/preferences';
import bigInt from 'big-integer';

const K = { id: 'tg_api_id', hash: 'tg_api_hash', ses: 'tg_session' };
const get = async (k) => (await Preferences.get({ key: k })).value;
const put = (k, v) => Preferences.set({ key: k, value: String(v) });
const del = (k) => Preferences.remove({ key: k });

let client = null, creds = null, pend = null, connecting = null;

async function ensure() {
  if (client && client.connected) return client;
  if (!connecting) connecting = connectClient().finally(() => { connecting = null; });
  return connecting;
}

async function connectClient() {
  if (client && client.connected) return client;
  const apiId = parseInt(await get(K.id), 10);
  const apiHash = await get(K.hash);
  if (!apiId || !apiHash) throw new Error('informe api_id e api_hash primeiro');
  creds = { apiId, apiHash };

  const errs = [];
  const origErr = console.error;
  console.error = (...a) => {
    errs.push(a.map((x) => (x && x.message) || String(x)).join(' '));
    origErr.apply(console, a);
  };

  try {
    if (client) {
      try { await client.disconnect(); } catch (_) {}
      client = null;
    }
    const nextClient = new TelegramClient(
      new StringSession((await get(K.ses)) || ''),
      apiId,
      apiHash,
      { connectionRetries: 3, useWSS: true }
    );
    const ok = await nextClient.connect();
    if (!ok || !nextClient.connected) {
      try { await nextClient.disconnect(); } catch (_) {}
      throw new Error('Falha ao ligar: ' + (errs.slice(-2).join(' | ') || 'sem resposta do servidor'));
    }
    client = nextClient;
    return client;
  } catch (e) {
    client = null;
    throw new Error((e && e.message) || errs.slice(-1)[0] || String(e));
  } finally {
    console.error = origErr;
  }
}

async function resolveEntity(c, ref) {
  if (ref.priv) {
    await c.getDialogs({ limit: 300 });
    return c.getEntity(bigInt('-100' + String(ref.chat)));
  }
  return c.getEntity(ref.chat);
}

window.HQTG = {
  async state() {
    const hasCreds = !!((await get(K.id)) && (await get(K.hash)));
    let loggedIn = false;
    if (hasCreds && (await get(K.ses))) {
      try { loggedIn = await (await ensure()).checkAuthorization(); } catch (_) {}
    }
    return { loggedIn, hasCreds };
  },
  async init({ apiId, apiHash }) {
    await put(K.id, apiId);
    await put(K.hash, apiHash);
    if (client) {
      try { await client.disconnect(); } catch (_) {}
      client = null;
    }
  },
  async sendCode(phone) {
    const c = await ensure();
    const r = await c.sendCode({ apiId: creds.apiId, apiHash: creds.apiHash }, phone);
    pend = { phone, hash: r.phoneCodeHash };
  },
  async signIn(code) {
    const c = await ensure();
    if (!pend) throw new Error('peça o código primeiro');
    try {
      await c.invoke(new Api.auth.SignIn({
        phoneNumber: pend.phone,
        phoneCodeHash: pend.hash,
        phoneCode: code
      }));
    } catch (e) {
      if (e && e.errorMessage === 'SESSION_PASSWORD_NEEDED') return { needPassword: true };
      throw e;
    }
    await put(K.ses, c.session.save());
    return { needPassword: false };
  },
  async checkPassword(pw) {
    const c = await ensure();
    await c.signInWithPassword(
      { apiId: creds.apiId, apiHash: creds.apiHash },
      { password: async () => pw, onError: async (e) => { throw e; } }
    );
    await put(K.ses, c.session.save());
  },
  async signOut() {
    try { await (await ensure()).invoke(new Api.auth.LogOut()); } catch (_) {}
    try { if (client) await client.disconnect(); } catch (_) {}
    client = null;
    pend = null;
    await del(K.ses);
  },
  async download(ref, opts) {
    opts = opts || {};
    const c = await ensure();
    const ent = await resolveEntity(c, ref);
    const m = (await c.getMessages(ent, { ids: [ref.id] }))[0];
    if (!m || !m.document) throw new Error('essa mensagem não tem um arquivo');
    const fa = (m.document.attributes || []).find((a) => a.className === 'DocumentAttributeFilename');
    const name = fa ? fa.fileName : 'arquivo';
    const size = Number(m.document.size) || 0;
    if (opts.check) opts.check({ name, size });
    const buf = await c.downloadMedia(m, {
      progressCallback: (d, t) => {
        if (opts.onProgress) opts.onProgress(Number(d), Number(t) || size);
      }
    });
    return { blob: new Blob([buf]), name };
  }
};

/* ===== leitura por trechos (streaming) ===== */
const BS = 512 * 1024;
const ents = new Map(), msgs = new Map(), blocks = new Map();
let queue = Promise.resolve();

async function listDialogs() {
  const c = await ensure();
  const ds = await c.getDialogs({ limit: 200 });
  const out = [];
  for (const d of ds) {
    const e = d.entity;
    if (!e) continue;
    const self = e.self === true;
    if (!(d.isChannel || d.isGroup || self)) continue;
    const key = String(d.id);
    ents.set(key, e);
    out.push({
      key,
      title: self ? 'Mensagens salvas' : (d.title || d.name || key),
      kind: self ? 'salvas' : (d.isChannel && !d.isGroup ? 'canal' : 'grupo')
    });
  }
  return out;
}

async function entOf(key) {
  if (!ents.has(key)) await listDialogs();
  const e = ents.get(key);
  if (!e) throw new Error('grupo ou canal não encontrado');
  return e;
}

async function msgOf(key, id) {
  const k = key + ':' + id;
  if (msgs.has(k)) return msgs.get(k);
  const c = await ensure();
  const m = (await c.getMessages(await entOf(key), { ids: [id] }))[0];
  if (!m || !m.document) throw new Error('essa mensagem não tem um arquivo');
  msgs.set(k, m);
  return m;
}

const fname = (m) => {
  const fa = (m.document.attributes || []).find((a) => a.className === 'DocumentAttributeFilename');
  return fa ? fa.fileName : '';
};

async function listFiles(key, offsetId) {
  const c = await ensure();
  const ms = await c.getMessages(await entOf(key), {
    limit: 100,
    offsetId: offsetId || 0,
    filter: new Api.InputMessagesFilterDocument()
  });
  const items = [];
  for (const m of ms) {
    if (!m.document) continue;
    const name = fname(m);
    if (!/\.(cbz|cbr|zip|rar)$/i.test(name)) continue;
    msgs.set(key + ':' + m.id, m);
    items.push({ id: m.id, name, size: Number(m.document.size) || 0, date: m.date });
  }
  return { items, last: ms.length ? ms[ms.length - 1].id : 0, more: ms.length >= 100 };
}

async function block(key, id, i) {
  const ck = key + ':' + id + ':' + i;
  if (blocks.has(ck)) {
    const v = blocks.get(ck);
    blocks.delete(ck);
    blocks.set(ck, v);
    return v;
  }
  const m = await msgOf(key, id);
  const c = await ensure();
  const size = Number(m.document.size) || 0;
  const parts = [];
  for await (const ch of c.iterDownload({
    file: m.media,
    offset: bigInt(i * BS),
    limit: 1,
    requestSize: BS,
    chunkSize: BS,
    fileSize: bigInt(size)
  })) {
    parts.push(ch);
  }
  const buf = Buffer.concat(parts);
  blocks.set(ck, buf);
  while (blocks.size > 40) blocks.delete(blocks.keys().next().value);
  return buf;
}

async function readRange(key, id, a, b) {
  const out = new Uint8Array(b - a);
  for (let i = Math.floor(a / BS); i <= Math.floor((b - 1) / BS); i++) {
    const blk = await block(key, id, i);
    const s = i * BS;
    const from = Math.max(a, s);
    const to = Math.min(b, s + blk.length);
    if (to > from) out.set(blk.subarray(from - s, to - s), from - a);
  }
  return out;
}

async function fetchFull(key, id, opts) {
  opts = opts || {};
  const m = await msgOf(key, id);
  const size = Number(m.document.size) || 0;
  const buf = await (await ensure()).downloadMedia(m, {
    progressCallback: (d, t) => {
      if (opts.onProgress) opts.onProgress(Number(d), Number(t) || size);
    }
  });
  return { blob: new Blob([buf]), name: fname(m) || 'arquivo' };
}

/* ===== busca nos grupos e canais ===== */
async function searchFiles(q) {
  q = String(q || '').trim();
  if (!q) return { items: [] };
  const c = await ensure();
  const r = await c.invoke(new Api.messages.SearchGlobal({
    q,
    filter: new Api.InputMessagesFilterDocument(),
    minDate: 0,
    maxDate: 0,
    offsetRate: 0,
    offsetPeer: new Api.InputPeerEmpty(),
    offsetId: 0,
    limit: 100
  }));
  const chats = new Map();
  (r.chats || []).forEach((ch) => chats.set(String(ch.id), ch));
  const items = [];
  for (const m of (r.messages || [])) {
    const doc = m.media && m.media.document;
    if (!doc) continue;
    const pid = m.peerId;
    const cn = pid && pid.className;
    if (cn !== 'PeerChannel' && cn !== 'PeerChat') continue;
    const cid = String(pid.channelId || pid.chatId);
    const chat = chats.get(cid);
    if (!chat) continue;
    const fa = (doc.attributes || []).find((a) => a.className === 'DocumentAttributeFilename');
    const name = fa ? fa.fileName : '';
    if (!/\.(cbz|cbr|zip|rar)$/i.test(name)) continue;
    const key = 's' + cid;
    ents.set(key, chat);
    items.push({
      key,
      id: m.id,
      name,
      size: Number(doc.size) || 0,
      date: m.date,
      chat: chat.title || cid
    });
  }
  items.sort((x, y) => y.date - x.date);
  return { items };
}

Object.assign(window.HQTG, {
  dialogs: listDialogs,
  files: listFiles,
  search: searchFiles,
  fetch: fetchFull,
  range: (key, id, a, b) => (queue = queue.catch(() => {}).then(() => readRange(key, id, a, b)))
});
