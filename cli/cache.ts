import { access, mkdir, writeFile } from "node:fs/promises";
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

export async function writeCached(name: string, bytes: Uint8Array): Promise<string> {
  const path = cachePath(name);
  await mkdir(DIR, { recursive: true });
  await writeFile(path, bytes);
  return path;
}
