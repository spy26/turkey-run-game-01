// FARMYARD DASH — entrypoint (Node 22, standard library only).
// Resolves the repo root from its own location, copies game/ and
// screenshots/ into MAKEFUN_OUTPUT_DIR (default /output), then writes
// dossier.json via the kit's buildDossier. Deterministic: no timestamps,
// no randomness — two runs produce byte-identical output.
// The output directory is only ever created, never deleted.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

mkdirSync(outDir, { recursive: true });

for (const dir of ['game', 'screenshots']) {
  const src = join(repoRoot, dir);
  if (!existsSync(src)) throw new Error('missing directory: ' + src);
  cpSync(src, join(outDir, dir), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('wrote dossier.json (' + dossier.length + ' bytes) to ' + outDir);
