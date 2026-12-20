import audioCues from './audio_cues.json';

export const FPS = 30;
export const DURATION: number = audioCues.duration;

export type V3 = [number, number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
export const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const tri = (t: number, a: number, b: number, c: number) =>
  t < a || t > c ? 0 : t < b ? (t - a) / Math.max(1e-4, b - a) : (c - t) / Math.max(1e-4, c - b);

export type Cam = { p: V3; l: V3; fov?: number };

// Shot boundaries aligned to audio_cues.json
const C = audioCues.cues;
export const SHOTS = [
  { id: 0, s: 0, e: C['02_prob'][0] },        // Hook: Henri on dark Paris rooftop
  { id: 1, s: C['02_prob'][0], e: C['03_moreau'][0] }, // Bombers following moonlit Seine
  { id: 2, s: C['03_moreau'][0], e: C['04_river'][0] }, // War room: Moreau slams table
  { id: 3, s: C['04_river'][0], e: C['05_henri'][0] },  // Glowing Seine map + Henri raises hand
  { id: 4, s: C['05_henri'][0], e: C['07_build1'][0] }, // Henri pitches vs Moreau deadpan
  { id: 5, s: C['07_build1'][0], e: C['08_build2'][0] }, // Forest construction: wooden Eiffel + painted streets
  { id: 6, s: C['08_build2'][0], e: C['09_plane'][0] },  // Glowing canvas factories + wooden train + steam
  { id: 7, s: C['09_plane'][0], e: C['10_klaus'][0] },   // Bomber flying over glowing decoy
  { id: 8, s: C['10_klaus'][0], e: C['11_bomb'][0] },    // Cockpit: Klaus squinting at lit-up Fake Paris
  { id: 9, s: C['11_bomb'][0], e: C['12_end'][0] },      // Bombs smashing wooden Fake Paris
  { id: 10, s: C['12_end'][0], e: DURATION + 1 },       // Whip-pan to Real Paris rooftop: mug clink
];

export function shotNo(t: number): number {
  for (let i = 0; i < SHOTS.length; i++) {
    if (t < SHOTS[i].e) return i;
  }
  return SHOTS.length - 1;
}

export function shotStart(t: number): number {
  return SHOTS[shotNo(t)].s;
}

export function camAt(t: number): Cam {
  const n = shotNo(t);
  const sh = SHOTS[n];
  const u = clamp((t - sh.s) / Math.max(0.1, sh.e - sh.s));
  const su = smooth(u);

  switch (n) {
    case 0: // Hook: push in & orbit around Henri on dark Paris rooftop
      return {
        p: lerpV([1.8, 2.2, 5.2], [-0.4, 1.85, 3.2], su),
        l: lerpV([0, 1.3, -2.0], [0, 1.35, -0.5], su),
        fov: 40,
      };
    case 1: // Track bomber flying along moonlit Seine toward Paris
      return {
        p: lerpV([1.5, 4.8, -6.5], [-1.2, 3.4, -14.0], su),
        l: lerpV([0, 1.5, -16.0], [0, 1.2, -24.0], su),
        fov: 42,
      };
    case 2: // War room: Moreau slams table
      return {
        p: lerpV([28.6, 2.1, 3.6], [30.2, 1.85, 2.9], su),
        l: lerpV([30.0, 1.35, 0.0], [29.8, 1.45, 0.0], su),
        fov: 38,
      };
    case 3: // War room: tilt down to glowing Seine map, then pan to Henri
      return {
        p: lerpV([30.0, 2.8, 2.6], [31.6, 1.9, 3.1], su),
        l: lerpV([30.0, 0.9, 0.1], [31.1, 1.4, 0.2], su),
        fov: 40,
      };
    case 4: // Henri pitches -> cut/pan to Moreau deadpan
      return u < 0.52
        ? {
            p: lerpV([31.4, 1.85, 3.1], [31.1, 1.8, 2.7], smooth(u / 0.52)),
            l: [31.0, 1.42, 0.2],
            fov: 38,
          }
        : {
            p: lerpV([29.6, 1.8, 2.8], [29.3, 1.75, 2.5], smooth((u - 0.52) / 0.48)),
            l: [29.3, 1.45, 0.0],
            fov: 36,
          };
    case 5: // Forest construction: lateral tracking shot following Henri & crew
      return {
        p: lerpV([60.5, 2.3, 5.4], [66.8, 2.4, 5.0], su),
        l: lerpV([62.0, 1.5, -1.5], [66.0, 2.2, -4.5], su),
        fov: 42,
      };
    case 6: // Track wooden train & glowing canvas factory roofs
      return {
        p: lerpV([68.5, 2.2, 3.8], [63.2, 3.6, 6.2], su),
        l: lerpV([66.0, 1.1, -0.5], [65.0, 1.8, -3.5], su),
        fov: 42,
      };
    case 7: // Bomber flying over glowing Fake Paris at night
      return {
        p: lerpV([102.0, 19.8, 5.5], [106.5, 19.2, 3.8], su),
        l: lerpV([105.0, 17.5, -2.0], [105.0, 16.0, -4.0], su),
        fov: 44,
      };
    case 8: // Cockpit: over-the-shoulder of Klaus squinting down at Fake Paris
      return {
        p: lerpV([105.6, 18.8, 1.9], [105.2, 18.6, 1.55], su),
        l: lerpV([105.0, 18.2, -1.2], [105.0, 17.4, -3.5], su),
        fov: 40,
      };
    case 9: // Bombs smashing wooden Fake Paris into splinters
      return {
        p: lerpV([65.0, 6.8, 9.5], [66.5, 2.8, 6.5], su),
        l: lerpV([65.0, 2.0, -3.0], [65.0, 1.6, -2.0], su),
        fov: 44,
      };
    case 10: // Whip-pan to Real Paris rooftop: Henri & Moreau clink mugs
    default: {
      const whip = smooth(clamp((t - sh.s) / 0.35));
      return {
        p: lerpV([28.0, 2.8, 5.5], [0.4, 1.75, 3.3], whip),
        l: lerpV([14.0, 1.8, 0.0], [0.0, 1.38, 0.0], whip),
        fov: 38,
      };
    }
  }
}
