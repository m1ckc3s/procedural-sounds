import { mkdtempSync, mkdirSync } from "node:fs";
import { readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vitest";

const DIR = mkdtempSync(join(tmpdir(), "psound-cache-"));
process.env["PROCEDURAL_SOUNDS_CACHE"] = DIR;

let cache: typeof import("@/cli/cache");
beforeAll(async () => {
  cache = await import("@/cli/cache");
});

const bytes = new Uint8Array([1, 2, 3]);

describe("the wav cache", () => {
  test("a miss is null, and a written recipe is found again", async () => {
    expect(await cache.readCached("nope")).toBeNull();
    await cache.writeCached("one", bytes);
    expect(await cache.readCached("one")).toBe(cache.cachePath("one"));
  });

  test("a directory at the path is not a hit", async () => {
    mkdirSync(cache.cachePath("dir"), { recursive: true });
    expect(await cache.readCached("dir")).toBeNull();
  });

  test("eviction bounds the directory and keeps what was just written", async () => {
    for (let i = 0; i < 600; i++) await writeFile(cache.cachePath(`fill-${i}`), bytes);
    await cache.writeCached("newest", bytes);
    const wavs = (await readdir(DIR)).filter((n) => n.endsWith(".wav"));
    expect(wavs.length).toBeLessThanOrEqual(512);
    expect(await cache.readCached("newest")).not.toBeNull();
  });
});
