// Ember Ledger hand-in: copy game/ and screenshots/ from this repository to
// the output directory and write dossier.json with the kit's buildDossier.
// Paths are absolute: MAKEFUN_BOT_DIR names the repository wherever the
// grader mounts it, MAKEFUN_OUTPUT_DIR stands in for /output outside it.
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const botDir = resolve(
  process.env.MAKEFUN_BOT_DIR || dirname(fileURLToPath(import.meta.url)),
);
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

const gameSrc = join(botDir, "game");
const shotsSrc = join(botDir, "screenshots");
if (!existsSync(join(gameSrc, "index.html"))) {
  throw new Error(`Ember Ledger: no game/index.html under MAKEFUN_BOT_DIR=${botDir}`);
}
if (!existsSync(shotsSrc)) {
  throw new Error(`Ember Ledger: no screenshots/ under MAKEFUN_BOT_DIR=${botDir}`);
}

mkdirSync(outDir, { recursive: true });
cpSync(gameSrc, join(outDir, "game"), { recursive: true });
cpSync(shotsSrc, join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(
  `Ember Ledger: game + screenshots copied to ${outDir}, dossier.json ${dossier.length} bytes. Burn a card. Collect the interest.`,
);
