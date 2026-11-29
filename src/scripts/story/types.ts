// Types shared by the story engine and its scene sets.

import type { Selection } from 'd3';
import type { Box } from './util';

export type Src = { title: string; url: string; publisher: string };
export interface Step { label: string; date: string; text: string; sources: string[] }
export interface Fact { system: string; text: string; sources: string[] }
export interface Frame {
  scene: string; label?: string; headline: string; text?: string; caption?: string; note?: string;
  sources: string[]; steps?: Step[]; facts?: Fact[];
}

export type G = Selection<SVGGElement, unknown, null, undefined>;
export type Agents = Selection<SVGCircleElement, number, SVGGElement, unknown>;
export type Tr = (sel: any, ms?: number) => any;

/** Where every agent dot sits in one frame, and which layers show. */
export interface State {
  camera: Box;
  agent: (i: number) => { x: number; y: number; r: number; fill: string; opacity: number };
  show: Record<string, number>;
  [extra: string]: unknown;
}

/** What the engine hands a scene set when it builds it. */
export interface SceneCtx {
  svg: Selection<SVGSVGElement, unknown, null, undefined>;
  /** Scene layers go here, under the agents. */
  scene: G;
  /** One-off travelling objects go here, above the agents. Cleared on every frame change. */
  travel: G;
  frames: Frame[];
  portrait: boolean;
  reduce: boolean;
  /** The chart color of the company whose story this is. A scene set may use it for the dots. */
  color: string;
  /** The agent dots. Available once build() returns. */
  agents: () => Agents;
}

/** One stage: the world a story is drawn in. The engine runs the frames. */
export interface SceneSet {
  /** How many agent dots the chart dot splits into. */
  cast: number;
  /** Where the chart dot lands before it splits. */
  center: { x: number; y: number };
  states: Record<string, State>;
  /** Used for quiet, words-only frames. */
  quiet: State;
  /** Layers faded by each state's `show`. */
  layers: Record<string, G>;
  /** Scene-specific parts of a state (layer transforms, a wall that reshapes). */
  apply?: (st: State, tr: Tr) => void;
  /** Clear one-off beat objects before a frame shows. */
  reset: (scene: string) => void;
  /** One-off animations after the camera arrives. `live()` turns false once the frame changes. */
  beat: (f: Frame, live: () => boolean, d: (ms: number) => number) => void;
  /** The frame with play, pause and step controls, if any. */
  stepScene?: string;
  setStep?: (k: number, animate: boolean, steps: Step[]) => void;
}
