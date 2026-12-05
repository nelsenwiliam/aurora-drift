// Aurora Drift — input: keyboard thrust and steering, mouse autopilot and scan.
// The game never needs more than this file knows.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, worldX: 0, worldY: 0, clicked: false, down: false },
    scanHeld: false,
  };

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    input.keys.add(event.key.toLowerCase());
    if (event.key === ' ') input.scanHeld = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
    if (event.key === ' ') input.scanHeld = false;
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.scanHeld = false;
    input.mouse.down = false;
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = event.clientX - rect.left;
    input.mouse.y = event.clientY - rect.top;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    input.mouse.down = true;
    input.mouse.clicked = true;
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });
  return input;
}

export function keyDown(input, ...names) {
  return names.some((n) => input.keys.has(n));
}

/** Was the mouse clicked since the last frame (consumed by the caller)? */
export function takeClick(input) {
  const clicked = input.mouse.clicked;
  input.mouse.clicked = false;
  return clicked;
}
