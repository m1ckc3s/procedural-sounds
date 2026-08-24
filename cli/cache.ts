import { mkdir, readdir, rm, stat, utimes, writeFile } from "node:fs/promises";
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
    if (!(await stat(path)).isFile()) return null;
    // Touch on hit, so eviction sheds what is unused rather than what is merely old.
    const now = new Date();
    await utimes(path, now, now);
    return path;
  } catch {
    return null;
  }
}

// Every draw is a fresh recipe, so without a ceiling this directory only ever grows.
const KEEP = 512;
const SWEEP_AT = 640;

async function prune(): Promise<void> {
  const names = (await readdir(DIR)).filter((n) => n.endsWith(".wav"));
  if (names.length <= SWEEP_AT) return;
  const aged = (
    await Promise.all(
      names.map(async (n) => {
        try {
          return { n, at: (await stat(join(DIR, n))).mtimeMs };
        } catch {
          return null;
        }
      }),
    )
  ).filter((f) => f !== null);
  aged.sort((a, b) => a.at - b.at);
  // Per-entry, so one undeletable file does not abort the sweep.
  await Promise.all(
    aged
      .slice(0, aged.length - KEEP)
      .map((f) => rm(join(DIR, f.n), { force: true, recursive: true }).catch(() => {})),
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
