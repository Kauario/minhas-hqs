import './shim.js';
import { TelegramClient, Api } from 'telegram';
import { StringSession } from 'telegram/sessions';
import { Preferences } from '@capacitor/preferences';

const K = { id: 'tg_api_id', hash: 'tg_api_hash', ses: 'tg_session' };
const get = async (k) => (await Preferences.get({ key: k })).value;
const put = (k, v) => Preferences.set({ key: k, value: String(v) });
const del = (k) => Preferences.remove({ key: k });

let client = null, creds = null, pend = null;

async function ensure() {
  if (client && client.connected) return client;
  const apiId = parseInt(await get(K.id), 10), apiHash = await get(K.hash);
  if (!apiId || !apiHash) throw new Error('informe api_id e api_hash primeiro');
  creds = { apiId, apiHash };

  const errs = [];
  const origErr = console.error;
  console.error = (...a) => {
    errs.push(a.map((x) => (x && x.message) || String(x)).join(' '));
    origErr.apply(console, a);
  };

  try {
    client = new TelegramClient(
      new StringSession((await get(K.ses)) || ''),
      apiId,
      apiHash,
      { connectionRetries: 2, useWSS: true }
    );
    const ok = await client.connect();
    if (!ok || !client.connected) {
      client = null;
      throw new Error('Falha ao ligar: ' + (errs.slice(-2).join(' | ') || 'sem resposta do servidor'));
    }
  } catch (e) {
    client = null;
    throw new Error((e && e.message) || errs.slice(-1)[0] || String(e));
  } finally {
    console.error = origErr;
  }
  return client;
}

window.HQTG = {
  async state() {
    const hasCreds = !!((await get(K.id)) && (await get(K.hash)));
    let loggedIn = false;
    if (hasCreds && (await get(K.ses))) {
      try { loggedIn = await (await ensure()).checkAuthorization(); } catch (e) {}
    }
    return { loggedIn, hasCreds };
  },
  async init({ apiId, apiHash }) {
    await put(K.id, apiId); await put(K.hash, apiHash); client = null;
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
      await c.invoke(new Api.auth.SignIn({ phoneNumber: pend.phone, phoneCodeHash: pend.hash, phoneCode: code }));
    } catch (e) {
      if (e && e.errorMessage === 'SESSION_PASSWORD_NEEDED') return { needPassword: true };
      throw e;
    }
    await put(K.ses, c.session.save());
    return { needPassword: false };
  },
  async checkPassword(pw) {
    const c = await ensure();
    await c.signInWithPassword({ apiId: creds.apiId, apiHash: creds.apiHash },
      { password: async () => pw, onError: async (e) => { throw e; } });
    await put(K.ses, c.session.save());
  },
  async signOut() {
    try { await (await ensure()).invoke(new Api.auth.LogOut()); } catch (e) {}
    try { if (client) await client.disconnect(); } catch (e) {}
    client = null; await del(K.ses);
  },
  async download(ref, opts) {
    opts = opts || {};
    const c = await ensure();
    let ent;
    if (ref.priv) { await c.getDialogs({ limit: 300 }); ent = await c.getEntity(Number('-100' + ref.chat)); }
    else ent = await c.getEntity(ref.chat);
    const m = (await c.getMessages(ent, { ids: [ref.id] }))[0];
    if (!m || !m.document) throw new Error('essa mensagem não tem um ficheiro');
    const fa = (m.document.attributes || []).find((a) => a.className === 'DocumentAttributeFilename');
    const name = fa ? fa.fileName : 'arquivo', size = Number(m.document.size);
    if (opts.check) opts.check({ name, size });
    const buf = await c.downloadMedia(m, {
      progressCallback: (d, t) => { if (opts.onProgress) opts.onProgress(Number(d), Number(t) || size); }
    });
    return { blob: new Blob([buf]), name };
  }
};
