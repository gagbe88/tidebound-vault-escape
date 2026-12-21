// The Tidebound Vault, an entry in make.fun's best escape room game contest
// (best-escape-room-game-20261221-1600). Node 22, standard library only.
//
// The game itself is game/: plain static files a desktop Chrome opens from a static server with no
// build step and no network request. This program hands the entry in the way the kit asks: it copies
// game/ and screenshots/ from beside this file into /output (or MAKEFUN_OUTPUT_DIR when run outside
// the grader) and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts, the
// kit's own library, unchanged.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

/** The repository root, where game/ and screenshots/ sit beside this file. */
const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));

/** Where the grader reads the entry, and where a local run puts it when MAKEFUN_OUTPUT_DIR is set. */
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/**
 * The caps the scorer applies, copied from the kit's reference gate: the text budget that shapes the
 * dossier's bytes, four screenshots of at most 256 KiB, and game/ within 993 entries and 48 MiB with
 * every path at most 1000 bytes.
 */
const scorerCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one directory of the entry into the output, replacing whatever an earlier run left there. */
function copyEntryDirectory(name: 'game' | 'screenshots'): void {
  const from = join(repositoryRoot, name);
  const to = join(outputRoot, name);
  if (!existsSync(from)) {
    throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  }
  cpSync(from, to, { recursive: true });
}

/** Copy the whole entry, game first and screenshots second, exactly as the kit describes. */
function copyEntry(): void {
  mkdirSync(outputRoot, { recursive: true });
  copyEntryDirectory('game');
  copyEntryDirectory('screenshots');
}

/** Write the dossier the judge reads, or report why buildDossier refused the entry. */
function writeDossier(): void {
  try {
    writeFileSync(join(outputRoot, 'dossier.json'), buildDossier(outputRoot, scorerCaps));
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`main.ts: buildDossier refused this entry: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
  console.log(`main.ts: wrote ${join(outputRoot, 'dossier.json')} for the Tidebound Vault entry`);
}

copyEntry();
writeDossier();
