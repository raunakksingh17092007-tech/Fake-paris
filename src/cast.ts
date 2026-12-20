import { CharSpec } from './draw';
import { SHOTS, shotNo, V3, tri } from './cues';
import audioCues from './audio_cues.json';

export interface CastActor {
  id: string;
  spec: CharSpec;
  base: V3;
  dim?: number;
  roll?: number;
  pivot?: number;
}

const C = audioCues.cues;
const talking = (t: number, key: keyof typeof C) => t >= C[key][0] && t <= C[key][1];

export function buildCast(t: number): CastActor[] {
  const n = shotNo(t);
  const actors: CastActor[] = [];

  // Shot 0: Henri on Darkened Real Paris Rooftop
  if (n === 0) {
    const bounce = Math.abs(Math.sin(t * 7)) * 0.06;
    const walk = Math.sin(t * 5) * 0.25;
    actors.push({
      id: 'henri_hook',
      base: [0, bounce, 0],
      spec: {
        coat: '#C9B99A',
        trousers: '#4A4338',
        accent: '#7A6A53',
        hat: 'beanie',
        hatCol: '#242936',
        eyes: 'dot',
        brow: 0.4,
        mouth: 'grin',
        propR: 'scroll',
        armL: -0.3 + Math.sin(t * 6) * 0.25,
        armR: 0.6 + Math.cos(t * 6) * 0.25,
        legL: walk,
        legR: -walk,
        blush: true,
      },
    });
  }

  // Shots 2, 3, 4: War Room (Moreau + Henri)
  if (n >= 2 && n <= 4) {
    const moreauMad = talking(t, '03_moreau');
    const moreauDeadpan = talking(t, '06_moreau2');
    const henriTalk = talking(t, '05_henri');
    const slam = tri(t, C['03_moreau'][0], C['03_moreau'][0] + 0.15, C['03_moreau'][0] + 0.45);

    actors.push({
      id: 'moreau_war',
      base: [29.2, slam * 0.08, 0.0],
      spec: {
        coat: '#253552',
        trousers: '#1A2438',
        accent: '#D4AF37',
        outfit: 'uniform',
        hat: 'peaked',
        hatCol: '#1E2D4A',
        eyes: moreauMad ? 'ring' : 'half',
        brow: moreauMad ? -0.9 : -0.3,
        mouth: moreauMad ? (Math.sin(t * 24) > 0 ? 'open' : 'o') : moreauDeadpan ? 'squiggle' : 'line',
        mustache: true,
        sweat: moreauMad,
        armL: moreauMad ? -0.9 - slam * 0.6 : -0.2,
        armR: moreauMad ? -0.8 - slam * 0.6 : 0.2,
        legL: 0,
        legR: 0,
      },
    });

    actors.push({
      id: 'henri_war',
      base: [31.0, henriTalk ? Math.abs(Math.sin(t * 9)) * 0.07 : 0, 0.2],
      spec: {
        coat: '#C9B99A',
        trousers: '#4A4338',
        accent: '#7A6A53',
        hat: 'beanie',
        hatCol: '#242936',
        eyes: henriTalk ? 'sparkle' : 'dot',
        brow: henriTalk ? 0.8 : 0.2,
        mouth: henriTalk ? (Math.sin(t * 22) > 0 ? 'open' : 'grin') : 'smile',
        propR: 'scroll',
        armL: henriTalk ? 0.8 : -0.1,
        armR: henriTalk ? -0.6 + Math.sin(t * 10) * 0.3 : 0.3,
        legL: 0,
        legR: 0,
      },
    });
  }

  // Shots 5, 6: Secret Forest Construction Site (Henri + 2 Workers)
  if (n === 5 || n === 6) {
    const walkX = 61.5 + ((t - SHOTS[5].s) / 15) * 4.5;
    const walk = Math.sin(t * 8) * 0.45;
    actors.push({
      id: 'henri_build',
      base: [Math.min(66.5, walkX), Math.abs(Math.sin(t * 8)) * 0.05, 0.5],
      spec: {
        coat: '#C9B99A',
        trousers: '#4A4338',
        accent: '#7A6A53',
        hat: 'beanie',
        hatCol: '#242936',
        eyes: 'dot',
        brow: 0.4,
        mouth: 'grin',
        propR: 'pointer',
        armL: -0.4,
        armR: 0.5 + Math.sin(t * 8) * 0.3,
        legL: walk,
        legR: -walk,
      },
    });

    actors.push({
      id: 'worker_1',
      base: [63.5, 0, -1.6],
      spec: {
        coat: '#4F6D8A',
        trousers: '#2F3A47',
        accent: '#D49B38',
        outfit: 'overalls',
        hat: 'cap',
        hatCol: '#D49B38',
        eyes: 'dot',
        brow: -0.2,
        mouth: 'teeth',
        propR: 'pencil',
        armL: 0.4,
        armR: -0.8 + Math.sin(t * 18) * 0.5,
        legL: 0,
        legR: 0,
      },
    });

    actors.push({
      id: 'worker_2',
      base: [67.2, 0, -1.2],
      spec: {
        coat: '#8B5A3C',
        trousers: '#2F3A47',
        accent: '#5B6770',
        outfit: 'overalls',
        hat: 'adrian',
        hatCol: '#5B6770',
        eyes: 'half',
        brow: 0.3,
        mouth: 'smirk',
        propR: 'bucket',
        armL: -0.3,
        armR: 0.4 + Math.cos(t * 12) * 0.2,
        legL: 0,
        legR: 0,
      },
    });
  }

  // Shot 8: German Bomber Cockpit (Klaus squinting)
  if (n === 8) {
    const klausTalk = talking(t, '10_klaus');
    actors.push({
      id: 'klaus_pilot',
      base: [105.0, 17.55, 0.2],
      spec: {
        coat: '#5E422C',
        trousers: '#2D241E',
        accent: '#8C6B4A',
        hat: 'visor',
        hatCol: '#3A281A',
        eyes: 'half',
        brow: -0.5,
        mouth: klausTalk ? (Math.sin(t * 22) > 0 ? 'o' : 'squiggle') : 'line',
        sweat: true,
        armL: -0.4,
        armR: 0.35,
        legL: 0,
        legR: 0,
      },
    });
  }

  // Shot 10: Real Paris Rooftop Finale (Henri + Moreau clinking mugs)
  if (n === 10) {
    const moreauEnd = talking(t, '12_end');
    actors.push({
      id: 'henri_end',
      base: [-0.75, 0, 0],
      spec: {
        coat: '#C9B99A',
        trousers: '#4A4338',
        accent: '#7A6A53',
        hat: 'beanie',
        hatCol: '#242936',
        eyes: 'arc',
        brow: 0.6,
        mouth: 'grin',
        propR: 'mug',
        armL: -0.2,
        armR: 0.85,
        legL: 0,
        legR: 0,
        blush: true,
      },
    });

    actors.push({
      id: 'moreau_end',
      base: [0.75, 0, 0],
      spec: {
        coat: '#253552',
        trousers: '#1A2438',
        accent: '#D4AF37',
        outfit: 'uniform',
        hat: 'peaked',
        hatCol: '#1E2D4A',
        eyes: 'half',
        brow: 0.2,
        mouth: moreauEnd ? (Math.sin(t * 18) > 0 ? 'open' : 'smirk') : 'smirk',
        mustache: true,
        propL: 'mug',
        armL: -0.85,
        armR: 0.2,
        legL: 0,
        legR: 0,
      },
    });
  }

  return actors;
}
