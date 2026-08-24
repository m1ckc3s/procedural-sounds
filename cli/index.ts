// The terminal surface: the product page's model, headless.
//
// Pick a SOURCE (the seven categories plus the category-less experimental draw), pick a
// MODALITY (familiar or exotic), and press. Every press draws a fresh sound, levels it, and
// names it after its own recipe, exactly as app/page.tsx does. Keeping one means keeping the
// recipe, which is what the product's Copy sound produces and what --print writes here.

export type { DrawOptions, Modality, Sound, Source } from "./draw";
export { adopt, draw, freqLabel, isModality, isSource, MODALITIES, pool, SOURCES } from "./draw";
export { SoundsError } from "./errors";
export type { PlayOptions } from "./play";
export { play } from "./play";
export type { RenderOptions } from "./render";
export { measure, render, wavFilename } from "./render";
export type { Category } from "@/lib/audio/categories";
export { CATEGORIES, CATEGORY_USE_CASES } from "@/lib/audio/categories";
export type { ParsedSound } from "@/lib/audio/export/snippet";
export { PLAYER_JS, parseSound, toSnippet, toSoundJs } from "@/lib/audio/export/snippet";
export type { Patch } from "@/lib/audio/patch";
export { newMemory } from "@/lib/audio/prospect";

import { type DrawOptions, draw, type Sound, type Source } from "./draw";
import { type PlayOptions, play } from "./play";

export interface NotifyOptions extends DrawOptions, PlayOptions {}

/** Draw a sound for a source and play it: one press of one button. */
export async function notify(source: Source, opts: NotifyOptions = {}): Promise<Sound> {
  const sound = await draw(source, opts);
  await play(sound, opts);
  return sound;
}
