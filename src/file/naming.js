function formatTimestamp(date) {
  const pad = (value) => String(value).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mi = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${yyyy}${mm}${dd}_${hh}${mi}${ss}`;
}

function sanitizeTitle(title) {
  const base = String(title || 'video')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'video';
  return base.length > 120 ? base.slice(0, 120) : base;
}

module.exports = {
  formatTimestamp,
  sanitizeTitle,
};
