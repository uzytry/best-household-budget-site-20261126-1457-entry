// main.ts — program penyerahan DompetKeluarga (Node 22, stdlib saja).
// Menyalin app/ dan screenshots/ dari repo ke /output lalu menulis
// /output/dossier.json dengan library make.fun yang di-vendor.
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Screenshot wajib ada sebelum dossier dibangun: tanpa 3-4 render asli,
// gate screenshots menolak entry. Gagalkan lebih awal dengan pesan jelas
// daripada menyerahkan dossier yang pasti ditolak.
const shotDir = join(here, 'screenshots');
const shotFiles = existsSync(shotDir)
  ? readdirSync(shotDir).filter((name) => !name.startsWith('.'))
  : [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(
    'screenshots/ harus berisi 3 atau 4 gambar, ditemukan ' + shotFiles.length + '.',
  );
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(
  'DompetKeluarga diserahkan: ' + shotFiles.length + ' screenshot, dossier ditulis ke ' + out,
);
