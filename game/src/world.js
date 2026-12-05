// Aurora Drift — the sector: planets, the relay station, the anomaly and the rocks
// between them. One seeded layout, hand-placed so every route is a real decision.

import { WORLD, makeRandom } from './config.js';

/** A place worth flying to: what the scan finds there, and what it is worth. */
export function buildSector() {
  const random = makeRandom(20261204);
  const stars = [];
  for (let i = 0; i < WORLD.starCount; i++) {
    stars.push({
      x: random() * WORLD.width,
      y: random() * WORLD.height,
      size: 0.6 + random() * 1.9,
      twinkle: random() * Math.PI * 2,
      warm: random() > 0.72,
    });
  }
  const nebulas = [];
  const nebulaPalette = ['#2a1a5e', '#0d3b4d', '#4d1a2e', '#123a2a', '#3d2a10'];
  for (let i = 0; i < WORLD.nebulaCount; i++) {
    nebulas.push({
      x: random() * WORLD.width,
      y: random() * WORLD.height,
      radius: 420 + random() * 520,
      color: nebulaPalette[i % nebulaPalette.length],
    });
  }

  const planets = [
    {
      id: 'virelia', name: 'VIRELIA', kind: 'Terraced jungle world',
      x: 700, y: 620, radius: 92, color: '#2fae7d', dark: '#14583e', accent: '#8fe3b0',
      resource: 'Glowkelp', resourceKind: 'Bio-sample', value: 140,
      find: 'Glowkelp forests pulse under the canopy — a bio-sample worth a fortune back home.',
      bands: true,
    },
    {
      id: 'kargath', name: 'KARGATH', kind: 'Crystal desert',
      x: 1520, y: 470, radius: 112, color: '#e08a3c', dark: '#7a3d12', accent: '#ffd28a',
      resource: 'Xenocrystal', resourceKind: 'Mineral', value: 180,
      find: 'Xenocrystal veins hum in the dunes. The scanner sings — a rich mineral strike.',
      bands: false,
    },
    {
      id: 'nyx', name: 'NYX-9', kind: 'Frozen derelict field',
      x: 2620, y: 700, radius: 82, color: '#7fb8e8', dark: '#2c4d75', accent: '#d8ecff',
      resource: 'Derelict core', resourceKind: 'Data core', value: 220,
      find: 'A derelict surveyor, dead a century. Its data core still holds a star chart of the far rim.',
      bands: false,
    },
    {
      id: 'solmarr', name: 'SOLMARR', kind: 'Ringed gas giant',
      x: 3450, y: 1180, radius: 172, color: '#d8a05e', dark: '#8a5a28', accent: '#ffe9b0',
      resource: 'Helium-3', resourceKind: 'Fuel gas', value: 160,
      find: 'Helium-3 thick in the upper clouds. Scoop here and the tanks drink for free.',
      bands: true, ringed: true, scoop: true,
    },
    {
      id: 'emberhold', name: 'EMBERHOLD', kind: 'Volcanic forge world',
      x: 880, y: 2250, radius: 102, color: '#d84a35', dark: '#6e1a10', accent: '#ffb08a',
      resource: 'Forge relic', resourceKind: 'Relic', value: 260,
      find: 'A forge relic half-buried in cooling lava — somebody built here long before us.',
      bands: false,
    },
    {
      id: 'thale', name: 'THALE', kind: 'Shallow ocean world',
      x: 2450, y: 2450, radius: 96, color: '#7d6fd8', dark: '#3a2d7a', accent: '#c9bfff',
      resource: 'Reef ruins', resourceKind: 'Relic', value: 240,
      find: 'Ruined reef-cities under a violet sea. The architecture matches nothing in the archive.',
      bands: true,
    },
  ];

  const station = {
    id: 'haven', name: 'HAVEN RELAY', kind: 'Fuel depot',
    x: 2000, y: 1500, radius: 46,
    find: 'Haven Relay tops the tanks up. Dock close and the pumps do the rest.',
  };

  const anomaly = {
    id: 'quiet', name: 'THE QUIET SIGNAL', kind: 'Anomaly — origin unknown',
    x: 3680, y: 2620, radius: 60,
    resource: 'Dark matter', resourceKind: 'Anomaly', value: 600,
    find: 'The Quiet Signal resolves into a dark-matter lattice — the find of the expedition.',
  };

  // Two asteroid belts guard the middle lanes; flying through them costs hull.
  const asteroids = [];
  const beltCenters = [
    { x: 1350, y: 1400, count: 26, spread: 420 },
    { x: 2900, y: 1750, count: 30, spread: 460 },
  ];
  for (const belt of beltCenters) {
    for (let i = 0; i < belt.count; i++) {
      const angle = random() * Math.PI * 2;
      const dist = random() * belt.spread;
      asteroids.push({
        x: belt.x + Math.cos(angle) * dist,
        y: belt.y + Math.sin(angle) * dist * 0.7,
        radius: 12 + random() * 22,
        spin: (random() - 0.5) * 1.4,
        angle: random() * Math.PI * 2,
        vx: (random() - 0.5) * 14,
        vy: (random() - 0.5) * 14,
        shade: 0.5 + random() * 0.5,
      });
    }
  }

  return { stars, nebulas, planets, station, anomaly, asteroids };
}

/** Every scannable body in the sector, station included, in survey order. */
export function surveyTargets(sector) {
  return [...sector.planets, sector.anomaly];
}
