const LANGUAGE_PREFERENCES = [
  'ko',
  'ko-KR',
  'ko-kr',
  'ko_KR',
  'ko-KO',
];

const EXT_PREFERENCES = ['json3', 'vtt', 'srt'];

function normalizeLang(lang) {
  return String(lang || '')
    .toLowerCase()
    .replace('_', '-')
    .trim();
}

function pickSubtitle(subtitles, autoSubtitles) {
  const manual = findSubtitleByLanguage(subtitles, false);
  if (manual) return manual;
  return findSubtitleByLanguage(autoSubtitles, true);
}

function findSubtitleByLanguage(subtitles, isAuto) {
  if (!subtitles || typeof subtitles !== 'object') return null;
  const entries = Object.entries(subtitles);
  if (entries.length === 0) return null;

  const langMap = new Map();
  for (const [lang, list] of entries) {
    langMap.set(normalizeLang(lang), { lang, list, isAuto });
  }

  for (const candidate of LANGUAGE_PREFERENCES) {
    const key = normalizeLang(candidate);
    if (langMap.has(key)) return langMap.get(key);
  }

  for (const [langKey, value] of langMap.entries()) {
    if (langKey.startsWith('ko')) return value;
  }

  return null;
}

function pickSubtitleEntry(list) {
  if (!Array.isArray(list) || list.length === 0) return null;
  for (const ext of EXT_PREFERENCES) {
    const hit = list.find((item) => item.ext === ext);
    if (hit) return hit;
  }
  return list[0];
}

module.exports = {
  normalizeLang,
  pickSubtitle,
  findSubtitleByLanguage,
  pickSubtitleEntry,
};
