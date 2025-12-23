function toPlainText(value) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\{[^}]*\}/g, '')
    .replace(/\u200b/g, '')
    .replace(/\n\s+/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function buildPlainText(subtitles) {
  if (!Array.isArray(subtitles)) return '';
  return subtitles
    .map((item) => toPlainText(item.text))
    .filter(Boolean)
    .join('\n');
}

function buildPlainTextSingleLine(subtitles) {
  const text = buildPlainText(subtitles);
  return text.replace(/\s*\n\s*/g, ' ').replace(/[ \t]+/g, ' ').trim();
}

module.exports = {
  toPlainText,
  buildPlainText,
  buildPlainTextSingleLine,
};
