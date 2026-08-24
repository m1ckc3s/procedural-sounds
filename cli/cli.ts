#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { parse } from "./args";
import {
  type CommandDescriptor,
  commandHelp,
  findCommand,
  helpJson,
  sourceSummaries,
  topHelp,
} from "./descriptor";
import { adopt, draw, type Modality, type Sound, type Source } from "./draw";
import { type Result, fail, ok, UsageError } from "./result";
import { SoundsError } from "./errors";
import { play } from "./play";
import { render } from "./render";
import { parseSound } from "@/lib/audio/export/snippet";
import { bakeVolume } from "@/lib/audio/loudness";
import { APP_VERSION } from "@/lib/version";

function isMissing(err: unknown, pkg: string): boolean {
  const code = (err as { code?: string } | null)?.code;
  const looksMissing =
    code === "ERR_MODULE_NOT_FOUND" ||
    code === "MODULE_NOT_FOUND" ||
    (err instanceof Error && /Cannot find (module|package)/.test(err.message));
  return looksMissing && reason(err).includes(pkg);
}

function reason(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function usage(message: string, help: string): never {
  process.stderr.write(`${message}\n\n${help}\n`);
  process.exit(2);
}

function emit(env: Result, asJson: boolean, human: () => string): number {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(env)}\n`);
  } else if (env.ok) {
    const text = human();
    if (text) process.stdout.write(`${text}\n`);
  } else {
    process.stderr.write(`${env.error!.message}\n${env.error!.recovery}\n`);
  }
  return env.ok ? 0 : 1;
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}

async function readRecipe(from: string): Promise<Sound> {
  let text: string;
  try {
    text = from === "-" ? await readStdin() : await readFile(from, "utf8");
  } catch (err) {
    throw new SoundsError(
      "unreadable_recipe",
      `cannot read ${from === "-" ? "stdin" : from}: ${reason(err)}`,
      "check the path, or write one with `procedural-sounds notify <source> --print`",
    );
  }
  const parsed = parseSound(text);
  if (!parsed.ok) {
    throw new SoundsError(
      "bad_recipe",
      `${from === "-" ? "stdin" : from} is not a sound recipe: ${parsed.error}`,
      "pass a file written by `procedural-sounds notify <source> --print`",
    );
  }
  const label = from === "-" ? "sound" : (from.split("/").pop() ?? "sound").replace(/\.json$/, "");
  return adopt(parsed.patch, label);
}

async function save(path: string, bytes: Uint8Array): Promise<void> {
  try {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  } catch (err) {
    throw new SoundsError(
      "unwritable_file",
      `cannot write ${path}: ${reason(err)}`,
      "check the path and its permissions",
    );
  }
}

async function runNotify(c: CommandDescriptor, argv: readonly string[]): Promise<number> {
  const relaxed = argv.includes("--list") || argv.includes("--sound");
  const { args, flags } = parse(c, argv, !relaxed);
  const asJson = flags["json"] === true;

  if (flags["list"]) {
    const sources = sourceSummaries();
    return emit(ok({ sources }), asJson, () =>
      sources.map((s) => `  ${s.source.padEnd(14)}${s.use}`).join("\n"),
    );
  }

  const from = flags["sound"];
  const source = args[0];
  if (typeof from !== "string" && source === undefined) {
    usage("notify needs a source, or --sound to replay a saved recipe", commandHelp(c));
  }

  const asked = flags["modality"] as Modality | undefined;
  if (flags["exotic"] === true && asked === "familiar") {
    throw new UsageError("--exotic and --modality familiar ask for different things");
  }
  const modality: Modality = flags["exotic"] ? "exotic" : (asked ?? "familiar");

  const sound =
    typeof from === "string"
      ? await readRecipe(from)
      : await draw(source as Source, { modality });

  const reverse = flags["reverse"] === true;
  const saved = typeof flags["save"] === "string" ? flags["save"] : undefined;
  if (saved) await save(saved, await render(sound, { reverse }));
  if (flags["no-play"] !== true) await play(sound, { reverse });

  // An exported recipe carries its leveled volume BAKED IN, exactly as the product's Copy
  // sound does. Printing the raw patch would replay it at the wrong level forever.
  const recipe = bakeVolume(sound.patch, sound.volume ?? 1);

  // --print goes to stdout alone so `--print > done.json` yields a clean recipe file.
  if (flags["print"] && !asJson) {
    process.stdout.write(`${JSON.stringify(recipe, null, 2)}\n`);
    return 0;
  }

  const data = {
    name: sound.name,
    source: sound.source,
    category: sound.category,
    modality: sound.modality,
    seconds: Number(sound.seconds.toFixed(3)),
    freq: sound.freq,
    ...(saved ? { saved } : {}),
    ...(flags["print"] ? { patch: recipe } : {}),
  };
  return emit(ok(data), asJson, () => {
    const tail = saved ? `  ${saved}` : "";
    return `${sound.name}  ${sound.seconds.toFixed(2)}s  ${sound.freq}${tail}`;
  });
}

async function runTui(c: CommandDescriptor, argv: readonly string[]): Promise<number> {
  parse(c, argv);
  // The renderer behind the TUI binds its native library through Bun's FFI and refuses to
  // initialize anywhere else. notify has no such constraint and runs anywhere Node does.
  if (!("bun" in process.versions)) {
    throw new SoundsError(
      "needs_bun",
      "the tui needs Bun, whose FFI the terminal renderer binds through",
      "run `bun cli/cli.ts tui`, or use `procedural-sounds notify <source>` which runs on Node",
    );
  }
  let app: typeof import("./tui/app");
  try {
    app = await import("./tui/app");
  } catch (err) {
    // Only a missing optional dependency is reported as one; a real fault in the module
    // must not be dressed up as an install problem.
    if (!isMissing(err, "@opentui/core")) throw err;
    throw new SoundsError(
      "missing_renderer",
      "the tui's renderer is not installed",
      "run `npm install` to fetch the optional @opentui/core, or use `procedural-sounds notify`",
    );
  }
  await app.start();
  return 0;
}

async function main(argv: string[]): Promise<number> {
  if (argv[0] === "--version") {
    process.stdout.write(`${APP_VERSION}\n`);
    return 0;
  }
  if (argv.length === 0 || argv[0] === "--help") {
    process.stdout.write(`${topHelp()}\n`);
    return argv.length === 0 ? 2 : 0;
  }
  if (argv[0] === "--help-json") {
    process.stdout.write(`${JSON.stringify(helpJson())}\n`);
    return 0;
  }

  const name = argv[0]!;
  const c = findCommand(name);
  if (!c) usage(`unknown command "${name}"`, topHelp());

  const rest = argv.slice(1);
  if (rest.includes("--help")) {
    process.stdout.write(`${commandHelp(c)}\n`);
    return 0;
  }
  if (rest.includes("--help-json")) {
    process.stdout.write(`${JSON.stringify(c)}\n`);
    return 0;
  }

  try {
    return c.name === "notify" ? await runNotify(c, rest) : await runTui(c, rest);
  } catch (err) {
    if (err instanceof UsageError) usage(err.message, commandHelp(c));
    if (err instanceof SoundsError) {
      return emit(fail(err.code, err.message, err.recovery), rest.includes("--json"), () => "");
    }
    throw err;
  }
}

process.exit(await main(process.argv.slice(2)));
