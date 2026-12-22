// Run by GitHub Actions: node scripts/record-peaks.mjs <path to peaks.json>
import { readFile, writeFile } from "node:fs/promises";
import { GAMES } from "../lib/games.js";
import { addReading } from "../lib/peaks.js";

const site = process.env.SITE_URL || "https://rosonline.vercel.app";
const file = process.argv[2];

let store = {};
try {
  store = JSON.parse(await readFile(file, "utf8"));
} catch (error) {
  // Only start fresh when there is no file yet; never wipe a damaged one.
  if (error.code !== "ENOENT") throw error;
}

for (const { id } of GAMES) {
  try {
    const res = await fetch(`${site}/api/online/${id}`, { signal: AbortSignal.timeout(20_000) });
    const r = await res.json();
    const age = Date.now() - Date.parse(r.capturedAt);
    if (r.status !== "ok" || !Number.isSafeInteger(r.count) || !(age < 3_600_000)) {
      console.log(`${id}: skipped (${r.code ?? r.status})`);
      continue;
    }
    store = addReading(store, id, r);
    console.log(`${id}: ${r.count}`);
  } catch (error) {
    console.log(`${id}: failed (${error.message})`);
  }
}

await writeFile(file, `${JSON.stringify(store, null, 2)}\n`);
