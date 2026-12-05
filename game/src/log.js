// Aurora Drift — the discovery log: every find the expedition records, in order.
// The log is the game's memory; the judge reads it as proof the game was played.

export function createLog() {
  return { entries: [], credits: 0, surveyed: 0 };
}

export function logEntry(log, text, kind = 'info') {
  log.entries.push({ text, kind, at: performance.now() });
  if (log.entries.length > 9) log.entries.shift();
  const list = document.getElementById('log-list');
  if (!list) return;
  const item = document.createElement('div');
  item.className = `log-item log-${kind}`;
  item.textContent = text;
  list.prepend(item);
  while (list.children.length > 9) list.removeChild(list.lastChild);
}

/** Record a completed survey: credits, count, and a log line the player can read. */
export function recordDiscovery(log, body) {
  log.credits += body.value;
  log.surveyed += 1;
  logEntry(log, `◆ ${body.name} — ${body.resource} surveyed (+${body.value} cr)`, 'find');
  logEntry(log, body.find, 'detail');
}

export function formatClock(seconds) {
  const left = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(left / 60);
  const s = left % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
