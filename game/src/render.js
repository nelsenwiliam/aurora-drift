// Aurora Drift — rendering: the whole sector drawn on one canvas.
// Planets, stars and surfaces are drawn in code, so the game needs no image files.

import { WORLD } from './config.js';

export function createCamera(viewWidth, viewHeight) {
  return { x: 0, y: 0, viewWidth, viewHeight };
}

export function followCamera(camera, x, y) {
  camera.x = Math.max(0, Math.min(WORLD.width - camera.viewWidth, x - camera.viewWidth / 2));
  camera.y = Math.max(0, Math.min(WORLD.height - camera.viewHeight, y - camera.viewHeight / 2));
}

function drawStars(ctx, camera, sector, time) {
  for (const star of sector.stars) {
    const sx = star.x - camera.x;
    const sy = star.y - camera.y;
    if (sx < -4 || sx > camera.viewWidth + 4 || sy < -4 || sy > camera.viewHeight + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + star.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = star.warm ? '#ffe9c4' : '#cfe6ff';
    ctx.fillRect(sx, sy, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawNebulas(ctx, camera, sector) {
  for (const neb of sector.nebulas) {
    const sx = neb.x - camera.x;
    const sy = neb.y - camera.y;
    if (sx < -neb.radius || sx > camera.viewWidth + neb.radius || sy < -neb.radius || sy > camera.viewHeight + neb.radius) continue;
    const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, neb.radius);
    grad.addColorStop(0, neb.color + '55');
    grad.addColorStop(1, neb.color + '00');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, neb.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlanet(ctx, camera, planet, time) {
  const sx = planet.x - camera.x;
  const sy = planet.y - camera.y;
  const r = planet.radius;
  if (sx < -r - 260 || sx > camera.viewWidth + r + 260 || sy < -r - 260 || sy > camera.viewHeight + r + 260) return;

  // Halo so the planet reads as a place even from far away.
  const halo = ctx.createRadialGradient(sx, sy, r * 0.8, sx, sy, r * 1.9);
  halo.addColorStop(0, planet.color + '2e');
  halo.addColorStop(1, planet.color + '00');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sx, sy, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  if (planet.ringed) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(255, 233, 176, 0.55)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 233, 176, 0.28)';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.95, r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const body = ctx.createRadialGradient(sx - r * 0.35, sy - r * 0.4, r * 0.1, sx, sy, r);
  body.addColorStop(0, planet.accent);
  body.addColorStop(0.45, planet.color);
  body.addColorStop(1, planet.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();

  if (planet.bands) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = planet.dark;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(sx, sy + i * r * 0.42, r * 1.05, r * 0.16, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = planet.accent;
    ctx.beginPath();
    ctx.ellipse(sx - r * 0.3, sy - r * 0.45, r * 0.5, r * 0.18, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Surveyed planets wear a small beacon ring.
  if (planet.surveyed) {
    ctx.strokeStyle = '#7dff9e';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(sx, sy, r + 14 + Math.sin(time * 2) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Name label under the planet.
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(207, 230, 255, 0.92)';
  ctx.fillText(planet.name, sx, sy + r + 22);
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(159, 216, 255, 0.6)';
  ctx.fillText(planet.kind, sx, sy + r + 38);
}

function drawStation(ctx, camera, station, time) {
  const sx = station.x - camera.x;
  const sy = station.y - camera.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.sin(time * 0.4) * 0.08);
  ctx.strokeStyle = '#9fd8ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, station.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(159, 216, 255, 0.16)';
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9fd8ff';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * station.radius, Math.sin(a) * station.radius);
    ctx.lineTo(Math.cos(a) * (station.radius + 16), Math.sin(a) * (station.radius + 16));
    ctx.stroke();
  }
  ctx.restore();
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(207, 230, 255, 0.92)';
  ctx.fillText(station.name, sx, sy + station.radius + 22);
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(159, 216, 255, 0.6)';
  ctx.fillText('Fuel depot — dock to refuel', sx, sy + station.radius + 38);
}

function drawAnomaly(ctx, camera, anomaly, time) {
  const sx = anomaly.x - camera.x;
  const sy = anomaly.y - camera.y;
  const pulse = 1 + Math.sin(time * 2.4) * 0.12;
  const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, anomaly.radius * 2.4 * pulse);
  grad.addColorStop(0, 'rgba(196, 141, 255, 0.5)');
  grad.addColorStop(0.5, 'rgba(125, 60, 220, 0.16)');
  grad.addColorStop(1, 'rgba(125, 60, 220, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(sx, sy, anomaly.radius * 2.4 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c48dff';
  ctx.lineWidth = 2;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(time * 0.5);
  for (let i = 0; i < 3; i++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.ellipse(0, 0, anomaly.radius * 0.9, anomaly.radius * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#efe4ff';
  ctx.beginPath();
  ctx.arc(sx, sy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(239, 228, 255, 0.95)';
  ctx.fillText(anomaly.name, sx, sy + anomaly.radius + 24);
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(196, 141, 255, 0.75)';
  ctx.fillText(anomaly.kind, sx, sy + anomaly.radius + 40);
}

function drawAsteroids(ctx, camera, sector, time) {
  for (const rock of sector.asteroids) {
    const sx = rock.x - camera.x;
    const sy = rock.y - camera.y;
    if (sx < -60 || sx > camera.viewWidth + 60 || sy < -60 || sy > camera.viewHeight + 60) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rock.angle + time * rock.spin * 0.2);
    ctx.fillStyle = `rgba(148, 138, 130, ${0.55 + rock.shade * 0.3})`;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rr = rock.radius * (0.78 + ((i * 37) % 10) / 38);
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 52, 46, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function drawShip(ctx, camera, ship, time) {
  // Engine trail.
  for (const p of ship.trail) {
    const sx = p.x - camera.x;
    const sy = p.y - camera.y;
    ctx.globalAlpha = Math.max(0, p.life) * 0.5;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5 * p.life + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const sx = ship.x - camera.x;
  const sy = ship.y - camera.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle + Math.PI / 2);

  // Engine flame while burning.
  if (ship.thrusting) {
    const flame = 16 + Math.sin(time * 42) * 6 + Math.random() * 5;
    const grad = ctx.createLinearGradient(0, 12, 0, 12 + flame);
    grad.addColorStop(0, '#ffe9b0');
    grad.addColorStop(0.5, '#ff9d3c');
    grad.addColorStop(1, 'rgba(255, 93, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flame);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
  }

  // The Aurora: a swept survey hull with a gold spine, blinking when hurt.
  const blink = ship.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.globalAlpha = blink ? 0.35 : 1;
  ctx.fillStyle = '#dfe9f5';
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(13, 12);
  ctx.lineTo(6, 8);
  ctx.lineTo(0, 12);
  ctx.lineTo(-6, 8);
  ctx.lineTo(-13, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(-2, -14, 4, 20);
  ctx.fillStyle = '#59c2ff';
  ctx.beginPath();
  ctx.arc(0, -6, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawScanRing(ctx, camera, ship, scan) {
  if (!scan) return;
  const sx = scan.target.x - camera.x;
  const sy = scan.target.y - camera.y;
  const progress = scan.elapsed / scan.seconds;
  ctx.strokeStyle = 'rgba(125, 255, 158, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx, sy, scan.target.radius + 26, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(125, 255, 158, 0.25)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx, sy, scan.target.radius + 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dff9e';
  ctx.fillText(`SCANNING ${scan.target.name} — ${Math.floor(progress * 100)}%`, sx, sy - scan.target.radius - 34);
  const dx = ship.x - scan.target.x;
  const dy = ship.y - scan.target.y;
  ctx.strokeStyle = 'rgba(125, 255, 158, 0.5)';
  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.moveTo(ship.x - camera.x, ship.y - camera.y);
  ctx.lineTo(sx, sy);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawAutopilot(ctx, camera, ship) {
  if (!ship.autopilot) return;
  ctx.strokeStyle = 'rgba(159, 216, 255, 0.55)';
  ctx.setLineDash([4, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ship.x - camera.x, ship.y - camera.y);
  ctx.lineTo(ship.autopilot.x - camera.x, ship.autopilot.y - camera.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(159, 216, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(ship.autopilot.x - camera.x, ship.autopilot.y - camera.y, 10, 0, Math.PI * 2);
  ctx.stroke();
}

/** The sector minimap in the corner: planets, station, anomaly, rocks and the ship. */
export function drawMinimap(ctx, sector, ship, width, height) {
  const mw = 218;
  const mh = 156;
  const mx = width - mw - 16;
  const my = 16;
  const kx = mw / WORLD.width;
  const ky = mh / WORLD.height;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 18, 34, 0.72)';
  ctx.strokeStyle = 'rgba(159, 216, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(159, 216, 255, 0.7)';
  ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SECTOR MAP', mx + 8, my + 14);
  for (const planet of sector.planets) {
    ctx.fillStyle = planet.surveyed ? '#7dff9e' : planet.color;
    ctx.beginPath();
    ctx.arc(mx + planet.x * kx, my + planet.y * ky, planet.surveyed ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(mx + sector.station.x * kx - 3, my + sector.station.y * ky - 3, 6, 6);
  ctx.fillStyle = '#c48dff';
  ctx.beginPath();
  ctx.arc(mx + sector.anomaly.x * kx, my + sector.anomaly.y * ky, 4, 0, Math.PI * 2);
  ctx.fill();
  for (const rock of sector.asteroids) {
    ctx.fillStyle = 'rgba(160, 150, 140, 0.5)';
    ctx.fillRect(mx + rock.x * kx - 1, my + rock.y * ky - 1, 2, 2);
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mx + ship.x * kx, my + ship.y * ky, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.arc(mx + ship.x * kx, my + ship.y * ky, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function render(ctx, camera, sector, ship, scan, time) {
  ctx.fillStyle = '#040914';
  ctx.fillRect(0, 0, camera.viewWidth, camera.viewHeight);
  drawNebulas(ctx, camera, sector);
  drawStars(ctx, camera, sector, time);
  for (const planet of sector.planets) drawPlanet(ctx, camera, planet, time);
  drawStation(ctx, camera, sector.station, time);
  drawAnomaly(ctx, camera, sector.anomaly, time);
  drawAsteroids(ctx, camera, sector, time);
  drawAutopilot(ctx, camera, ship);
  drawShip(ctx, camera, ship, time);
  drawScanRing(ctx, camera, ship, scan);
  drawMinimap(ctx, sector, ship, camera.viewWidth, camera.viewHeight);
}
