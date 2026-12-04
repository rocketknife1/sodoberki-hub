// Criptează CV-ul pentru butonul „CV” din subsol: pe site (și în repo-ul public) ajung doar public/cv/cv-*.bin.
// Folosire:  node scripts/encrypt-cv.mjs <cv.pdf> <cv.webp> <cod> <en|ro>   → public/cv/cv-<limbă>.bin
//   cv.pdf  = fișierul descărcat după cod; cv.webp = imaginea afișată (o pagină, randată la ~300 dpi).
// Nu urca niciodată PDF-ul sau imaginea în clar în repo; codul nu se scrie în niciun fișier.
// Formatul (citit de src/components/CvVault.astro): "SBCV" + sare(16) + iv(12) + AES-GCM(u32 lungime imagine + imagine + pdf),
// cheia = PBKDF2-SHA256(cod, sare, ITER). ITER trebuie să fie același și în CvVault.astro.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { webcrypto as wc } from 'node:crypto';

const ITER = 1_000_000;
const [pdfPath, imgPath, code, lang] = process.argv.slice(2);
if (!pdfPath || !imgPath || !code || !/^[a-z]{2}$/.test(lang ?? '')) {
  console.error('node scripts/encrypt-cv.mjs <cv.pdf> <cv.webp> <cod> <en|ro>');
  process.exit(1);
}
const pdf = readFileSync(pdfPath);
const img = readFileSync(imgPath);
const plain = new Uint8Array(4 + img.length + pdf.length);
new DataView(plain.buffer).setUint32(0, img.length);
plain.set(img, 4);
plain.set(pdf, 4 + img.length);

const salt = wc.getRandomValues(new Uint8Array(16));
const iv = wc.getRandomValues(new Uint8Array(12));
const base = await wc.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
const key = await wc.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const enc = new Uint8Array(await wc.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));

const out = new Uint8Array(4 + 16 + 12 + enc.length);
out.set(new TextEncoder().encode('SBCV'), 0);
out.set(salt, 4);
out.set(iv, 20);
out.set(enc, 32);
mkdirSync('public/cv', { recursive: true });
writeFileSync(`public/cv/cv-${lang}.bin`, out);
console.log(`public/cv/cv-${lang}.bin: ${out.length} octeți (imagine ${img.length}, pdf ${pdf.length})`);
