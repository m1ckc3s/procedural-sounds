import {
  AudioBuffer,
  AudioBufferSourceNode,
  AudioContext,
  AudioNode,
  AudioParam,
  BiquadFilterNode,
  ConvolverNode,
  DelayNode,
  GainNode,
  OfflineAudioContext,
  OscillatorNode,
} from "node-web-audio-api";

// The recipe player addresses Web Audio by global name, so supplying those names is the port.
// Never assigned over a real implementation: a runtime that has Web Audio keeps its own.
const g = globalThis as unknown as Record<string, unknown>;

const HOST: Record<string, unknown> = {
  AudioBuffer,
  AudioBufferSourceNode,
  AudioContext,
  AudioNode,
  AudioParam,
  BiquadFilterNode,
  ConvolverNode,
  DelayNode,
  GainNode,
  OfflineAudioContext,
  OscillatorNode,
};

for (const [name, impl] of Object.entries(HOST)) g[name] ??= impl;
