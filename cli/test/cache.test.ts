import { existsSync, mkdirSync, mkdtempSync } from "node:fs";
import { mkdir, readdir, rm, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, beforeEach, describe, expect, test } from "vitest";

const DIR = mkdtempSync(join(tmpdir(), "psound-cache-"));
process.env["PROCEDURAL_SOUNDS_CACHE"] = DIR;

let cache: typeof import("@/cli/cache");
beforeAll(async () => {
  cache = await import("@/cli/cache");
});
beforeEach(async () => {
  await rm(DIR, { recursive: true, force: true });
  await mkdir(DIR, { recursive: true });
});

const bytes = new Uint8Array([1, 2, 3]);
const OLD = new Date("2020-01-01");
const OLDEST = new Date("2019-01-01");

async function fill(count: number): Promise<void> {
  for (let i = 0; i < count; i++) {
    const p = cache.cachePath(`fill-${i}`);
    await writeFile(p, bytes);
    await utimes(p, OLD, OLD);
  }
}

const wavs = async () => (await readdir(DIR)).filter((n) => n.endsWith(".wav"));

describe("the wav cache", () => {
  test("a miss is null, and a written recipe is found again", async () => {
    expect(await cache.readCached("nope")).toBeNull();
    await cache.writeCached("one", bytes);
    expect(await cache.readCached("one")).toBe(cache.cachePath("one"));
  });

  test("a directory in the way is not a hit, and is a named failure on write", async () => {
    mkdirSync(cache.cachePath("dir"), { recursive: true });
    expect(await cache.readCached("dir")).toBeNull();
    await expect(cache.writeCached("dir", bytes)).rejects.toMatchObject({
      name: "SoundsError",
      code: "cache_unwritable",
    });
  });

  test("the directory drifts before a sweep is worth its cost", async () => {
    await fill(600);
    await cache.writeCached("drift", bytes);
    expect((await wavs()).length).toBeGreaterThan(512);
  });

  test("crossing the sweep point bounds it, keeping what was just written", async () => {
    await fill(700);
    await cache.writeCached("newest", bytes);
    expect((await wavs()).length).toBe(512);
    expect(await cache.readCached("newest")).not.toBeNull();
  });

  test("a replayed recipe survives a sweep, because reading it counts as use", async () => {
    await writeFile(cache.cachePath("keeper"), bytes);
    await fill(700);
    // Strictly older than every filler, so surviving can only be the touch, never a tie.
    await utimes(cache.cachePath("keeper"), OLDEST, OLDEST);
    expect(await cache.readCached("keeper")).not.toBeNull();
    await cache.writeCached("trigger", bytes);
    expect(await cache.readCached("keeper")).not.toBeNull();
  });

  test("eviction never recurses into a directory", async () => {
    const guard = cache.cachePath("guard");
    mkdirSync(join(guard, "nested"), { recursive: true });
    await writeFile(join(guard, "nested", "data.txt"), bytes);
    await fill(700);
    // Oldest of all, so the sweep certainly targets it.
    await utimes(guard, OLDEST, OLDEST);
    await cache.writeCached("trigger", bytes);
    expect(existsSync(join(guard, "nested", "data.txt"))).toBe(true);
  });
});
