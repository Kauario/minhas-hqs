import { build } from 'esbuild';
import fs from 'fs';
import os from 'os';
import path from 'path';

// 1) assinatura fixa
try {
  if (fs.existsSync('debug.keystore')) {
    const d = path.join(os.homedir(), '.android');
    fs.mkdirSync(d, { recursive: true });
    fs.copyFileSync('debug.keystore', path.join(d, 'debug.keystore'));
    console.log('chave de assinatura fixa instalada');
  }
} catch (e) { console.log('chave fixa não instalada:', e.message); }

// 2) empacota o cliente do Telegram
await build({
  entryPoints: ['hqtg-src.js'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'chrome80',
  inject: ['./shim.js'],
  outfile: 'hqtg-adapter.js',
  logLevel: 'info',
  define: {
    global: 'globalThis',
    'process.env.NODE_ENV': '"production"'
  },
  alias: {
    events: 'events',
    buffer: 'buffer',
    crypto: 'crypto-browserify',
    stream: 'stream-browserify'
  },
  external: [
    'fs', 'net', 'tls', 'os', 'path', 'child_process', 'readline',
    'zlib', 'util', 'http', 'https', 'url', 'dns', 'worker_threads',
    'assert', 'constants', 'timers', 'tty', 'vm', 'querystring', 'string_decoder'
  ]
});
console.log('cliente do Telegram empacotado com sucesso!');
