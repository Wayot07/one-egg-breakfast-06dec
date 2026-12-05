// One Egg, One Legendary Breakfast — make.fun entry
// Dish: "Sunrise Nasi Goreng" — one sunny-side-up egg with a glossy golden
// yolk over garlic fried rice with crispy shallots, chilli and spring onion.
// The image was generated fresh in the build session (photorealistic food
// photography) and is shipped in this repo as entry.png.
//
// This program is deterministic: it only copies the bundled entry.png to the
// output directory. No network, no randomness, no environment secrets.
// The grader runs with cwd "/" (read-only), so the destination is an
// absolute path: $MAKEFUN_OUTPUT_DIR, falling back to /output.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const ENTRY_FILE = "entry.png";
// The sealed gate: a whole PNG or JPEG, at most 1 MiB.
const MAX_BYTES = 1_048_576;

// entry.png lives next to this file in the repo.
const source = join(fileURLToPath(new URL(".", import.meta.url)), ENTRY_FILE);

if (!existsSync(source)) {
  throw new Error(`bundled entry image missing: ${source}`);
}

const bytes = readFileSync(source);
const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
const isPng =
  bytes.length >= 8 &&
  bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
if (!isJpeg && !isPng) {
  throw new Error(`bundled entry image is not a PNG or JPEG: ${source}`);
}
if (bytes.length > MAX_BYTES) {
  throw new Error(
    `bundled entry image exceeds the 1 MiB gate: ${bytes.length} bytes`,
  );
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const destination = join(OUTPUT_DIR, ENTRY_FILE);
copyFileSync(source, destination);

// Confirm the copy landed intact before reporting success.
if (statSync(destination).size !== bytes.length) {
  throw new Error(`copy incomplete: ${destination}`);
}
console.log(`wrote ${destination} (${bytes.length} bytes)`);
