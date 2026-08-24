import { spawn } from "node:child_process";
import { accessSync, constants, statSync } from "node:fs";
import { delimiter, join } from "node:path";
import { readCached, writeCached } from "./cache";
import type { Sound } from "./draw";
import { SoundsError } from "./errors";
import { type RenderOptions, render } from "./render";

// Playback is a rendered WAV handed to the platform's own player. No realtime graph, no
// native audio binding: the synthesis already happened offline, and a spawn is the whole
// cost. afplay ships with macOS; the others are the usual Linux fallbacks.
const PLAYERS = [
  { cmd: "afplay", args: (f: string) => [f] },
  { cmd: "paplay", args: (f: string) => [f] },
  { cmd: "aplay", args: (f: string) => ["-q", f] },
  { cmd: "ffplay", args: (f: string) => ["-nodisp", "-autoexit", "-loglevel", "quiet", f] },
] as const;

// PATH is scanned rather than shelled out to, so resolving a player costs no process.
function onPath(cmd: string): boolean {
  for (const dir of (process.env["PATH"] ?? "").split(delimiter)) {
    if (!dir) continue;
    const candidate = join(dir, cmd);
    try {
      // statSync first: X_OK is the search bit on a directory, which would match one.
      if (!statSync(candidate).isFile()) continue;
      accessSync(candidate, constants.X_OK);
      return true;
    } catch {}
  }
  return false;
}

let resolved: (typeof PLAYERS)[number] | null | undefined;

function findPlayer(): (typeof PLAYERS)[number] | null {
  if (resolved !== undefined) return resolved;
  resolved = PLAYERS.find((p) => onPath(p.cmd)) ?? null;
  return resolved;
}

// stderr is ignored rather than piped: nothing reads it, and an unread pipe stalls the child.
function run(cmd: string, args: readonly string[]): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, [...args], { stdio: "ignore" });
    proc.on("error", reject);
    proc.on("close", (code, signal) => {
      if (signal) resolve(`killed by ${signal}`);
      else resolve(code === 0 ? null : `exited with code ${code}`);
    });
  });
}

export type PlayOptions = RenderOptions;

/** Render the sound to a cached WAV and play it. Returns the file that was played. */
export async function play(sound: Sound, opts: PlayOptions = {}): Promise<string> {
  // A reversed render is a different sound and must not overwrite the forward one's cache.
  const key = opts.reverse ? `${sound.name}-reverse` : sound.name;
  const hit = await readCached(key);
  const file = hit ?? (await writeCached(key, await render(sound, opts)));

  const player = findPlayer();
  if (!player) {
    throw new SoundsError(
      "no_player",
      "no audio player was found on this system",
      "install one of afplay, paplay, aplay, or ffplay, or use --save to write the WAV",
    );
  }
  const failure = await run(player.cmd, player.args(file)).catch((err: Error) => err.message);
  if (failure !== null) {
    throw new SoundsError(
      "playback_failed",
      `${player.cmd} ${failure}`,
      "check that an audio output device is available, or use --save to write the WAV",
    );
  }
  return file;
}
