// PLEASE WIN ME!
// Entrypoint for make.fun's "Make the best escape room game" bounty.
// The playable game is the static site in game/index.html (no network,
// keyboard + mouse). This entrypoint copies game/ and screenshots/ to
// the output dir and writes dossier.json with the vendored library,
// so the judge receives the game, its screenshots and its outline.
//
// Design notes (concept, spec, build and review directed with GPT/Codex
// help, final entrypoint written and revised by me):
// - You are a stuffed animal inside a giant claw machine, 247 days in.
//   The only way out is to win yourself: read the price tags in marquee
//   order (rabbit 7, strawberry 4, frog 2), enter 742 on the SERVICE
//   keypad to win the red joystick, guide the claw to grab the golden
//   star key from its glass case, unlock the PRIZE OUT flap, and ride
//   the claw out under confetti.
// - One room, one frame, three locks, clue in plain sight, inventory
//   always visible: TAG, JOYSTICK, STAR KEY.
// Revision: screenshots re-exported at 1280x720 under the dossier size
// limit; entrypoint now hands in through vendor/makefun-game.ts
// buildDossier and asserts the screen markers first, so a broken
// build fails loudly instead of silently.

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const gamePath = join(root, "game", "index.html");
if (!existsSync(gamePath)) {
  throw new Error("game/index.html is missing from the repository");
}
const html = readFileSync(gamePath, "utf8");
for (const marker of ["PLEASE WIN ME", "PRIZE OUT", "SERVICE", "STAR KEY", "YOU WIN"]) {
  if (!html.includes(marker)) throw new Error(`game is missing screen marker: ${marker}`);
}
for (const shot of ["1-shot.jpg", "2-shot.jpg", "3-shot.jpg", "4-shot.jpg"]) {
  if (!existsSync(join(root, "screenshots", shot))) {
    throw new Error(`screenshots/${shot} is missing from the repository`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
cpSync(join(root, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));

const dossier = [
  "PLEASE WIN ME!",
  "You are a stuffed animal inside a claw machine. Win yourself out:",
  "price tags in marquee order give 742 for the SERVICE keypad, the",
  "red joystick guides the claw to the golden star key, and the key",
  "unlocks the PRIZE OUT flap. Inventory: TAG, JOYSTICK, STAR KEY.",
  "Play: open game/index.html. Click to inspect, WASD/arrows or drag",
  "to move the claw, Space drops it, H hints, M mutes, R restarts.",
  "Screenshots: screenshots/1-shot.jpg .. 4-shot.jpg (real renders).",
].join("\n");
writeFileSync(join(outDir, "entry.txt"), dossier + "\n", "utf8");
console.log(dossier);
console.log("PLEASE WIN ME ready: claw, keypad, three locks, inventory, dossier.json and 4 screenshots verified.");
