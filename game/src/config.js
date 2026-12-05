// Aurora Drift — configuration: the sector, the ship, the economy of fuel and time.
// Every number that tunes the game lives here so the other modules read, never guess.

export const WORLD = {
  width: 4200,
  height: 3000,
  starCount: 340,
  nebulaCount: 9,
};

export const SHIP = {
  startX: 2000,
  startY: 1680,
  radius: 14,
  thrust: 260,
  maxSpeed: 340,
  drag: 0.55,
  turnRate: 3.4,
  fuelMax: 100,
  thrustDrain: 7,
  idleDrain: 0.35,
  hullMax: 100,
  asteroidDamage: 9,
  invulnerableSeconds: 1.0,
};

export const EXPEDITION = {
  seconds: 360,
  scanRadius: 250,
  scanSeconds: 2.2,
  anomalyScanSeconds: 4.0,
  dockRadius: 170,
  dockRefuel: 26,
  scoopRadius: 300,
  scoopRate: 7,
};

export const COLORS = {
  hud: '#9fd8ff',
  hudDim: '#5d8aa8',
  accent: '#ffb347',
  danger: '#ff5d5d',
  good: '#7dff9e',
  panel: 'rgba(6, 18, 34, 0.78)',
  panelBorder: 'rgba(159, 216, 255, 0.35)',
};

/** A mulberry32 seeded random: the sector is the same every launch, so a run is fair. */
export function makeRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
