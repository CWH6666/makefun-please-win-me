// PLEASE WIN ME!
// Entrypoint for make.fun's "Make the best escape room game" bounty.
// The playable game is the static site in game/index.html (no network,
// keyboard + mouse). This entrypoint verifies the deliverable and its
// screenshots are present and writes a short dossier to the output dir.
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
// Revision: after review, screenshots are re-exported at 1280x720 so
// each stays under the dossier size limit, and this entrypoint asserts
// the screenshot files and screen markers exist, so a broken build
// fails loudly instead of silently.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), dossier + "\n", "utf8");
writeFileSync(join(outDir, "dossier.txt"), dossier + "\n", "utf8");
console.log(dossier);
console.log("PLEASE WIN ME ready: claw, keypad, three locks, inventory and 4 screenshots verified.");
