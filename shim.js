import { Buffer } from 'buffer';
globalThis.Buffer = Buffer;
globalThis.global = globalThis;
globalThis.process = globalThis.process || { env: { NODE_ENV: 'production' }, browser: true };
