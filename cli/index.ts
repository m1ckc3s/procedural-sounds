export type { DrawOptions, Modality, Sound, Source } from "./draw";
export { adopt, draw, freqLabel, isModality, isSource, MODALITIES, pool, SOURCES } from "./draw";
export { SoundsError } from "./errors";
export type { PlayOptions } from "./play";
export { play } from "./play";
export type { RenderOptions } from "./render";
export { measure, render, wavFilename } from "./render";

import { type DrawOptions, draw, type Sound, type Source } from "./draw";
import { type PlayOptions, play } from "./play";

export interface NotifyOptions extends DrawOptions, PlayOptions {}

/** Draw a sound for a source and play it: one press of one button. */
export async function notify(source: Source, opts: NotifyOptions = {}): Promise<Sound> {
  const sound = await draw(source, opts);
  await play(sound, opts);
  return sound;
}
