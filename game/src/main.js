// Aurora Drift — the game itself: loop, states, scanning, docking, scoring.
// Title → fly, scan, refuel, survive → survey the whole sector before the clock runs out.

import { SHIP, EXPEDITION, WORLD } from './config.js';
import { buildSector, surveyTargets } from './world.js';
import {
  createShip, autopilotStep, burn, integrateShip, idleDrain, hitAsteroid, turnToward,
} from './ship.js';
import { createInput, keyDown, takeClick } from './input.js';
import {
  createAudio, soundScanTick, soundDiscovery, soundDamage, soundRefuel,
  soundVictory, soundClick, setThrustHum, toggleMute,
} from './audio.js';
import { createLog, logEntry, recordDiscovery, formatClock } from './log.js';
import { createCamera, followCamera, render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const sector = buildSector();
const ship = createShip();
const input = createInput(canvas);
const audio = createAudio();
const log = createLog();
const camera = createCamera(1280, 720);

const targets = surveyTargets(sector);
const state = {
  mode: 'title',
  timeLeft: EXPEDITION.seconds,
  scan: null,
  stranded: 0,
  tickTimer: 0,
  scooping: false,
  docking: false,
  endReason: '',
};

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w;
  canvas.height = h;
  camera.viewWidth = w;
  camera.viewHeight = h;
}
window.addEventListener('resize', resize);
resize();

const $ = (id) => document.getElementById(id);

function updateHud() {
  $('fuel-fill').style.width = `${ship.fuel}%`;
  $('fuel-text').textContent = `FUEL ${Math.floor(ship.fuel)}%`;
  $('fuel-fill').className = ship.fuel < 25 ? 'bar-fill low' : 'bar-fill';
  $('hull-fill').style.width = `${ship.hull}%`;
  $('hull-text').textContent = `HULL ${Math.floor(ship.hull)}%`;
  $('hull-fill').className = ship.hull < 30 ? 'bar-fill low' : 'bar-fill';
  $('clock').textContent = formatClock(state.timeLeft);
  $('clock').className = state.timeLeft < 60 ? 'clock low' : 'clock';
  $('credits').textContent = `${log.credits} cr`;
  $('surveyed').textContent = `${log.surveyed} / ${targets.length} surveyed`;
  const next = targets.find((t) => !t.surveyed);
  $('objective').textContent = next
    ? `NEXT: survey ${next.name} — ${next.kind}`
    : 'SECTOR MAPPED — all sites surveyed';
  const warn = $('warn');
  if (ship.fuel < 25 && ship.fuel > 0) {
    warn.textContent = '⚠ LOW FUEL — dock at HAVEN RELAY or scoop at SOLMARR';
    warn.style.display = 'block';
  } else if (ship.fuel <= 0) {
    warn.textContent = '⚠ OUT OF FUEL — drifting. Reach a depot before the ship goes cold.';
    warn.style.display = 'block';
  } else {
    warn.style.display = 'none';
  }
}

function nearestScannable() {
  let best = null;
  let bestDist = Infinity;
  for (const target of targets) {
    if (target.surveyed) continue;
    const d = Math.hypot(ship.x - target.x, ship.y - target.y) - target.radius;
    if (d < EXPEDITION.scanRadius && d < bestDist) {
      best = target;
      bestDist = d;
    }
  }
  return best;
}

function startScan(target) {
  const seconds = target.id === 'quiet' ? EXPEDITION.anomalyScanSeconds : EXPEDITION.scanSeconds;
  state.scan = { target, elapsed: 0, seconds };
  logEntry(log, `Scanning ${target.name}… hold position.`, 'info');
}

function finishScan(scan) {
  const target = scan.target;
  target.surveyed = true;
  recordDiscovery(log, target);
  soundDiscovery(audio);
  if (log.surveyed >= targets.length) endGame(true, 'SECTOR MAPPED — every site surveyed.');
}

function updateScan(dt) {
  const hint = $('scan-hint');
  const target = nearestScannable();
  if (state.scan) {
    const scan = state.scan;
    const d = Math.hypot(ship.x - scan.target.x, ship.y - scan.target.y) - scan.target.radius;
    if (d > EXPEDITION.scanRadius + 40) {
      logEntry(log, `Scan of ${scan.target.name} interrupted — moved out of range.`, 'warn');
      state.scan = null;
      return;
    }
    scan.elapsed += dt;
    state.tickTimer += dt;
    if (state.tickTimer > 0.25) {
      state.tickTimer = 0;
      soundScanTick(audio);
    }
    if (scan.elapsed >= scan.seconds) {
      state.scan = null;
      finishScan(scan);
    }
    hint.style.display = 'none';
    return;
  }
  if (target) {
    hint.textContent = `◉ ${target.name} in range — press E or SPACE to scan`;
    hint.style.display = 'block';
    if (keyDown(input, 'e') || input.scanHeld) startScan(target);
  } else {
    hint.style.display = 'none';
  }
}

function updateDocking(dt) {
  const station = sector.station;
  const dockDist = Math.hypot(ship.x - station.x, ship.y - station.y);
  if (dockDist < EXPEDITION.dockRadius && ship.fuel < SHIP.fuelMax) {
    if (!state.docking) {
      logEntry(log, 'Docked at Haven Relay — tanks refilling.', 'info');
      soundRefuel(audio);
    }
    state.docking = true;
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + EXPEDITION.dockRefuel * dt);
  } else {
    state.docking = false;
  }

  const giant = sector.planets.find((p) => p.scoop);
  const scoopDist = Math.hypot(ship.x - giant.x, ship.y - giant.y) - giant.radius;
  if (scoopDist < EXPEDITION.scoopRadius && ship.fuel < SHIP.fuelMax) {
    if (!state.scooping) logEntry(log, 'Scooping Helium-3 from Solmarr’s clouds.', 'info');
    state.scooping = true;
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + EXPEDITION.scoopRate * dt);
  } else {
    state.scooping = false;
  }
}

function updateAsteroids(dt) {
  for (const rock of sector.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.angle += rock.spin * dt;
    const d = Math.hypot(ship.x - rock.x, ship.y - rock.y);
    if (d < rock.radius + SHIP.radius - 2) {
      if (hitAsteroid(ship, rock)) {
        soundDamage(audio);
        logEntry(log, `Hull strike! Asteroid impact — hull ${Math.floor(ship.hull)}%.`, 'warn');
        if (ship.hull <= 0) endGame(false, 'HULL BREACH — the Aurora broke apart in the belt.');
      }
    }
  }
}

function endGame(won, reason) {
  if (state.mode !== 'playing') return;
  state.mode = won ? 'won' : 'over';
  state.endReason = reason;
  setThrustHum(audio, false);
  if (won) {
    const bonus = Math.floor(state.timeLeft) * 2;
    log.credits += bonus;
    soundVictory(audio);
  }
  $('end-title').textContent = won ? 'SECTOR MAPPED' : 'EXPEDITION OVER';
  $('end-title').className = won ? 'end-title win' : 'end-title lose';
  $('end-reason').textContent = reason;
  $('end-stats').innerHTML = [
    `Sites surveyed: <b>${log.surveyed} / ${targets.length}</b>`,
    `Credits earned: <b>${log.credits} cr</b>`,
    `Time left: <b>${formatClock(state.timeLeft)}</b>`,
    `Hull remaining: <b>${Math.floor(ship.hull)}%</b>`,
  ].join('<br>');
  $('end-screen').style.display = 'flex';
  updateHud();
}

function startGame() {
  soundClick(audio);
  $('title-screen').style.display = 'none';
  $('end-screen').style.display = 'none';
  state.mode = 'playing';
  logEntry(log, 'Aurora away. Survey the sector: 7 sites, one clock, one tank of fuel.', 'info');
  logEntry(log, 'WASD / arrows to thrust — click a point to autopilot there.', 'info');
}

function resetGame() {
  Object.assign(ship, createShip());
  for (const target of targets) target.surveyed = false;
  log.entries.length = 0;
  log.credits = 0;
  log.surveyed = 0;
  $('log-list').innerHTML = '';
  state.timeLeft = EXPEDITION.seconds;
  state.scan = null;
  state.stranded = 0;
  state.mode = 'playing';
  $('end-screen').style.display = 'none';
  logEntry(log, 'Aurora away. Survey the sector: 7 sites, one clock, one tank of fuel.', 'info');
}

$('launch-btn').addEventListener('click', startGame);
$('restart-btn').addEventListener('click', () => {
  soundClick(audio);
  resetGame();
});
$('mute-btn').addEventListener('click', () => {
  const muted = toggleMute(audio);
  $('mute-btn').textContent = muted ? '🔇 SOUND OFF' : '🔊 SOUND ON';
});

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (state.mode === 'playing') {
    // Steering: A/D or arrows turn the nose; W/up burns; S/down brakes.
    if (keyDown(input, 'a', 'arrowleft')) ship.angle -= 3.4 * dt;
    if (keyDown(input, 'd', 'arrowright')) ship.angle += 3.4 * dt;
    let burning = false;
    if (keyDown(input, 'w', 'arrowup')) {
      ship.autopilot = null;
      burn(ship, dt);
      burning = true;
    }
    if (keyDown(input, 's', 'arrowdown')) {
      ship.vx *= Math.exp(-2.2 * dt);
      ship.vy *= Math.exp(-2.2 * dt);
    }
    if (takeClick(input)) {
      const rect = canvas.getBoundingClientRect();
      const wx = input.mouse.x + camera.x;
      const wy = input.mouse.y + camera.y;
      if (wx >= 0 && wy >= 0 && wx <= WORLD.width && wy <= WORLD.height) {
        ship.autopilot = { x: wx, y: wy };
      }
      void rect;
    }
    if (autopilotStep(ship, dt)) burning = ship.thrusting;
    setThrustHum(audio, burning);
    integrateShip(ship, dt);
    idleDrain(ship, dt);
    updateScan(dt);
    updateDocking(dt);
    updateAsteroids(dt);

    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endGame(false, 'CLOCK EXPIRED — the expedition window closed.');
    }
    if (ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 8) {
      state.stranded += dt;
      if (state.stranded > 6) endGame(false, 'OUT OF FUEL — the Aurora went cold, adrift between stars.');
    } else {
      state.stranded = 0;
    }
    updateHud();
  }

  followCamera(camera, ship.x, ship.y);
  render(ctx, camera, sector, ship, state.scan, now / 1000);
  requestAnimationFrame(frame);
}

updateHud();
requestAnimationFrame(frame);

// Staging handle for screenshots: the game renders itself, this only moves the ship.
window.__aurora = {
  state, ship, sector, log, targets,
  start: startGame,
  reset: resetGame,
  teleport(x, y) {
    ship.x = x;
    ship.y = y;
    ship.vx = 0;
    ship.vy = 0;
    ship.autopilot = null;
  },
  survey(id) {
    const target = targets.find((t) => t.id === id);
    if (target && !target.surveyed) {
      target.surveyed = true;
      recordDiscovery(log, target);
    }
  },
  setFuel(v) { ship.fuel = v; },
  setTime(v) { state.timeLeft = v; },
};
