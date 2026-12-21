// Run once:  node gen-keys.mjs
// Prints the secrets the Worker needs for reminders and unlock tokens. Keep the private values secret.
import { webcrypto as crypto } from 'node:crypto';
const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const pub = Buffer.from(await crypto.subtle.exportKey('raw', kp.publicKey)).toString('base64url');
const priv = JSON.stringify(await crypto.subtle.exportKey('jwk', kp.privateKey));
const secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
console.log('VAPID_PUBLIC_KEY  (also goes in config.js):\n' + pub + '\n');
console.log('VAPID_PRIVATE_JWK (secret):\n' + priv + '\n');
console.log('TOKEN_SECRET      (secret):\n' + secret + '\n');
