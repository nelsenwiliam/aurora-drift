// Aurora Drift — the ship: thrust, drift, fuel, hull and the autopilot.
// Physics is simple Newtonian thrust with drag, so flying feels like drifting, not sliding on rails.

import { SHIP, WORLD } from './config.js';

export function createShip() {
  return {
    x: SHIP.startX,
    y: SHIP.startY,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP.fuelMax,
    hull: SHIP.hullMax,
    thrusting: false,
    invulnerable: 0,
    autopilot: null,
    trail: [],
  };
}

/** Steer toward a point and burn until close; returns true while the autopilot is working. */
export function autopilotStep(ship, dt) {
  if (!ship.autopilot) return false;
  const dx = ship.autopilot.x - ship.x;
  const dy = ship.autopilot.y - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 26) {
    ship.autopilot = null;
    return false;
  }
  const want = Math.atan2(dy, dx);
  ship.angle = turnToward(ship.angle, want, SHIP.turnRate * dt);
  const aligned = Math.abs(angleDifference(want, ship.angle)) < 0.5;
  if (aligned && ship.fuel > 0) burn(ship, dt, 0.8);
  return true;
}

export function angleDifference(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function turnToward(angle, target, maxStep) {
  const d = angleDifference(target, angle);
  if (Math.abs(d) <= maxStep) return target;
  return angle + Math.sign(d) * maxStep;
}

/** One burn: accelerate along the nose, spend fuel, leave a trail point. */
export function burn(ship, dt, power = 1) {
  if (ship.fuel <= 0) return;
  ship.vx += Math.cos(ship.angle) * SHIP.thrust * power * dt;
  ship.vy += Math.sin(ship.angle) * SHIP.thrust * power * dt;
  ship.fuel = Math.max(0, ship.fuel - SHIP.thrustDrain * power * dt);
  ship.thrusting = true;
}

/** Integrate motion, drag, world bounds and the engine trail. */
export function integrateShip(ship, dt) {
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const margin = 60;
  if (ship.x < margin) { ship.x = margin; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > WORLD.width - margin) { ship.x = WORLD.width - margin; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < margin) { ship.y = margin; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > WORLD.height - margin) { ship.y = WORLD.height - margin; ship.vy = -Math.abs(ship.vy) * 0.4; }
  ship.trail.push({ x: ship.x, y: ship.y, life: 1 });
  if (ship.trail.length > 42) ship.trail.shift();
  for (const p of ship.trail) p.life -= dt * 1.6;
  ship.trail = ship.trail.filter((p) => p.life > 0);
  if (ship.invulnerable > 0) ship.invulnerable -= dt;
  ship.thrusting = false;
}

/** Idle fuel burn: the reactor always drinks a little. */
export function idleDrain(ship, dt) {
  ship.fuel = Math.max(0, ship.fuel - SHIP.idleDrain * dt);
}

/** An asteroid hit: hull damage, a shove away, and a second of grace. */
export function hitAsteroid(ship, rock) {
  if (ship.invulnerable > 0) return false;
  ship.hull = Math.max(0, ship.hull - SHIP.asteroidDamage);
  const dx = ship.x - rock.x;
  const dy = ship.y - rock.y;
  const d = Math.hypot(dx, dy) || 1;
  ship.vx += (dx / d) * 190;
  ship.vy += (dy / d) * 190;
  ship.invulnerable = SHIP.invulnerableSeconds;
  return true;
}
