import { Buffer } from 'buffer';
import { EventEmitter } from 'events';

globalThis.Buffer = Buffer;
globalThis.global = globalThis;
globalThis.process = globalThis.process || {
  env: { NODE_ENV: 'production' },
  browser: true,
  version: 'v20.0.0',
  nextTick: (fn, ...args) => Promise.resolve().then(() => fn(...args))
};

const webCrypto = globalThis.crypto;

const mods = {
  buffer: { Buffer },
  events: Object.assign(EventEmitter, { EventEmitter }),
  util: {
    inherits(ctor, superCtor) {
      if (superCtor) {
        ctor.super_ = superCtor;
        Object.setPrototypeOf(ctor.prototype, superCtor.prototype);
      }
    },
    promisify: (fn) => (...args) => new Promise((res, rej) => fn(...args, (e, v) => e ? rej(e) : res(v))),
    inspect: (x) => String(x),
    debuglog: () => () => {}
  },
  assert: Object.assign((ok, msg) => { if (!ok) throw new Error(msg || 'Assertion failed'); }, {
    ok: (ok, msg) => { if (!ok) throw new Error(msg || 'Assertion failed'); },
    strictEqual: (a, b) => { if (a !== b) throw new Error(`${a} !== ${b}`); }
  }),
  path: {
    join: (...p) => p.filter(Boolean).join('/'),
    resolve: (...p) => '/' + p.filter(Boolean).join('/'),
    dirname: (p) => p.split('/').slice(0, -1).join('/') || '.',
    basename: (p) => p.split('/').pop() || '',
    extname: (p) => { const m = p.match(/\.[^./]+$/); return m ? m[0] : ''; }
  },
  os: {
    type: () => 'Android',
    release: () => '14',
    arch: () => 'arm64',
    platform: () => 'android',
    hostname: () => 'localhost',
    homedir: () => '/',
    tmpdir: () => '/tmp',
    cpus: () => [],
    endianness: () => 'LE',
    EOL: '\n'
  },
  constants: {},
  fs: { existsSync: () => false, readFileSync: () => '', promises: {} },
  crypto: {
    getRandomValues: (arr) => webCrypto.getRandomValues(arr),
    subtle: webCrypto && webCrypto.subtle,
    randomBytes: (size) => {
      const buf = Buffer.alloc(size);
      webCrypto.getRandomValues(buf);
      return buf;
    }
  }
};

globalThis.require = function (name) {
  const clean = name.replace(/^node:/, '');
  if (mods[clean]) return mods[clean];
  return new Proxy({}, { get: (_, prop) => (prop === '__esModule' ? false : () => ({})) });
};
