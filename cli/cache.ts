import { access, mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

// Rendered WAVs keyed by the sound's derived name, which is a hash of the recipe: the same
// recipe is the same file, so replaying a saved sound skips synthesis entirely and costs one
// afplay spawn. Not a correctness path - a miss just renders.
const DIR =
  process.env["PROCEDURAL_SOUNDS_CACHE"] ?? join(homedir(), ".cache", "procedural-sounds");

export function cachePath(name: string): string {
  return join(DIR, `${name}.wav`);
}

export async function readCached(name: string): Promise<string | null> {
  const path = cachePath(name);
  try {
    await access(path);
    return path;
  } catch {
    return null;
  }
}

// Every draw is a fresh recipe, so without a ceiling this directory only ever grows.
const KEEP = 512;

async function prune(): Promise<void> {
  const names = (await readdir(DIR)).filter((n) => n.endsWith(".wav"));
  if (names.length <= KEEP) return;
  const aged = await Promise.all(
    names.map(async (n) => ({ n, at: (await stat(join(DIR, n))).mtimeMs })),
  );
  aged.sort((a, b) => a.at - b.at);
  await Promise.all(
    aged.slice(0, aged.length - KEEP).map((f) => rm(join(DIR, f.n), { force: true })),
  );
}

export async function writeCached(name: string, bytes: Uint8Array): Promise<string> {
  const path = cachePath(name);
  await mkdir(DIR, { recursive: true });
  await writeFile(path, bytes);
  // A cache is not a correctness path; never let its housekeeping break playback.
  await prune().catch(() => {});
  return path;
}
