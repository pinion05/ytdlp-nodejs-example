function timeToMs(value) {
  if (!value) return 0;
  const clean = value.replace(',', '.').trim();
  const parts = clean.split(':').map((part) => part.trim());
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  if (parts.length === 3) {
    hours = Number(parts[0]);
    minutes = Number(parts[1]);
    seconds = Number(parts[2]);
  } else if (parts.length === 2) {
    minutes = Number(parts[0]);
    seconds = Number(parts[1]);
  } else if (parts.length === 1) {
    seconds = Number(parts[0]);
  }
  const ms = Math.round(seconds * 1000);
  return hours * 3600000 + minutes * 60000 + ms;
}

function parseCaptionText(text) {
  const lines = String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  const items = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }
    if (line.startsWith('WEBVTT')) {
      i += 1;
      continue;
    }
    if (/^\d+$/.test(line)) {
      i += 1;
      continue;
    }
    if (line.includes('-->')) {
      const [startRaw, endRaw] = line.split('-->').map((part) => part.trim());
      const start = timeToMs(startRaw.split(' ')[0]);
      const end = timeToMs(endRaw.split(' ')[0]);
      i += 1;
      const textLines = [];
      while (i < lines.length && lines[i].trim() !== '') {
        textLines.push(lines[i]);
        i += 1;
      }
      const cueText = textLines.join('\n').trim();
      if (cueText) {
        items.push({ startMs: start, endMs: end, text: cueText });
      }
      continue;
    }
    i += 1;
  }
  return items;
}

function parseJson3(text) {
  const data = JSON.parse(text);
  const items = [];
  const events = Array.isArray(data.events) ? data.events : [];
  for (const event of events) {
    if (!Array.isArray(event.segs)) continue;
    const textParts = event.segs.map((seg) => seg.utf8 || '').join('');
    const cueText = textParts.replace(/\n+/g, '\n').trim();
    if (!cueText) continue;
    const start = Number(event.tStartMs || 0);
    const duration = Number(event.dDurationMs || 0);
    items.push({
      startMs: start,
      endMs: start + duration,
      text: cueText,
    });
  }
  return items;
}

module.exports = {
  timeToMs,
  parseCaptionText,
  parseJson3,
};
