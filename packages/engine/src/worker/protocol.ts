/**
 * Messages between the app (main thread) and the engine worker. Results are plain data,
 * so they cross the worker boundary by structured clone.
 */
import type { Ayanamsa } from '../ayanamsa.ts';
import type { LunarEclipse, SolarEclipse } from '../eclipses.ts';
import type { AstroEvent, EventCheck, EventKind } from '../events/events.ts';
import type { Recurrence } from '../events/recurrence.ts';
import type { AtlasCounts, AtlasRange } from '../jyotish/atlas.ts';
import type { Graha, GrahaPosition } from '../grahas.ts';
import type { Houses, Place } from '../houses.ts';
import type { RiseConvention, RiseSet, RisingBody } from '../riseset.ts';
import type { FixedStar, Yogatara } from '../stars.ts';
import type { FileData } from '../swe/swisseph.ts';
import type { Instant } from '../time.ts';
import type { HorizonsReport } from '../verify/horizons.ts';
import type { Settings, TimeInput } from '../engine.ts';
import type { Kundali } from '../jyotish/kundali.ts';
import type { Panchang } from '../jyotish/panchang.ts';
import type { JyotishSettings } from '../jyotish/settings.ts';
import type { Sensitivity } from '../jyotish/sensitivity.ts';

/** Everything the Truth screen shows for one instant, in one round trip. */
export interface Snapshot {
  instant: Instant;
  version: string;
  settings: Settings;
  /** The nine grahas with the node kind from settings. */
  grahas: GrahaPosition[];
  /** Rahu and Ketu with the other node kind, for comparison. */
  otherNodes: GrahaPosition[];
  ayanamsa: Ayanamsa;
  houses: Houses;
  place: Place;
  files: FileData[];
}

export interface Methods {
  snapshot: { params: { time: TimeInput; place: Place; settings: Settings }; result: Snapshot };
  positions: { params: { time: TimeInput; settings: Settings }; result: GrahaPosition[] };
  ayanamsa: { params: { time: TimeInput; mode: number }; result: Ayanamsa };
  houses: { params: { time: TimeInput; place: Place; settings: Settings }; result: Houses };
  riseSet: { params: { time: TimeInput; body: RisingBody; place: Place; convention: RiseConvention }; result: RiseSet };
  solarEclipse: { params: { time: TimeInput; backward?: boolean }; result: SolarEclipse };
  lunarEclipse: { params: { time: TimeInput; backward?: boolean }; result: LunarEclipse };
  fixedStar: { params: { time: TimeInput; star: string; mode: number }; result: FixedStar };
  yogataras: { params: { time: TimeInput; mode: number }; result: Array<Yogatara & { position: FixedStar }> };
  events: { params: { start: TimeInput; end: TimeInput; kinds?: EventKind[]; grahas?: Graha[]; settings: Settings }; result: AstroEvent[] };
  nextEvents: { params: { time: TimeInput; count: number; kinds?: EventKind[]; grahas?: Graha[]; settings: Settings }; result: Array<AstroEvent & { check: EventCheck; unixMs: number }> };
  recurrence: { params: { event: AstroEvent; settings: Settings }; result: Recurrence };
  /** Civil time of instants the engine returned, with leap seconds; the main thread has no swe. */
  unixMs: { params: { jdTT: number[] }; result: number[] };
  /** The Julian days of a civil instant, so the main thread never converts a time itself. */
  instant: { params: { time: TimeInput }; result: Instant };
  /**
   * The places the Atlas samples, given once as pairwise latitude and longitude. Sent
   * separately because half a million of them must not ride along with every batch.
   */
  atlasPlaces: { params: { coordinates: Float64Array }; result: { count: number } };
  /** One batch of the Chance Atlas; the caller batches so it can show progress. */
  atlasBatch: { params: { seed: number; from: number; count: number; range?: AtlasRange; settings: Settings }; result: AtlasCounts };
  horizonsCheck: { params: Record<string, never>; result: HorizonsReport };
  panchang: { params: { time: TimeInput; place: Place; settings: JyotishSettings }; result: Panchang };
  kundali: { params: { time: TimeInput; place: Place; settings: JyotishSettings }; result: Kundali };
  birthPoints: { params: { times: TimeInput[]; place: Place; settings: JyotishSettings }; result: Array<{ instant: Instant; ascendant: number; moon: number }> };
  sensitivity: { params: { time: TimeInput; place: Place; settings: JyotishSettings }; result: Sensitivity };
}

export type Method = keyof Methods;
export type Params<M extends Method> = Methods[M]['params'];
export type Result<M extends Method> = Methods[M]['result'];

export interface Request<M extends Method = Method> {
  id: number;
  method: M;
  params: Params<M>;
}

export type Response =
  | { id: number; ok: true; result: unknown; cached: boolean; ms: number }
  | { id: number; ok: false; error: { name: string; message: string } };
