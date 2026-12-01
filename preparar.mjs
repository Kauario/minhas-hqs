// Roda depois do "npm install" (postinstall). Nada aqui derruba a montagem do APK.
import { build } from 'esbuild';
import fs from 'fs';
import os from 'os';
import path from 'path';

// 1) assinatura fixa: o Android só atualiza o app por cima se a chave for sempre a mesma
try {
  if (fs.existsSync('debug.keystore')) {
    const d = path.join(os.homedir(), '.android');
    fs.mkdirSync(d, { recursive: true });
    fs.copyFileSync('debug.keystore', path.join(d, 'debug.keystore'));
    console.log('chave de assinatura fixa instalada');
  }
} catch (e) { console.log('chave fixa não instalada:', e.message); }

// 2) empacota o cliente do Telegram; se falhar, fica o adaptador vazio e o app continua funcionando
try {
  await build({
    entryPoints: ['hqtg-src.js'],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'chrome80',
    inject: ['./shim.js'],
    outfile: 'hqtg-adapter.js',
    logLevel: 'error',
    define: { global: 'globalThis', 'process.env.NODE_ENV': '"production"' },
    external: ['fs', 'net', 'tls', 'os', 'path', 'crypto', 'child_process', 'readline', 'stream', 'zlib',
      'util', 'http', 'https', 'url', 'dns', 'worker_threads']
  });
  console.log('cliente do Telegram empacotado');
} catch (e) { console.log('Telegram NÃO empacotado (o APK sai sem ele):', e.message); }
