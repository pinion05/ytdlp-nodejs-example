const DEFAULT_LANGUAGE_PREFERENCES = [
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

function buildLanguagePreferences(language) {
  if (!language) return DEFAULT_LANGUAGE_PREFERENCES;
  const normalized = normalizeLang(language);
  const preferences = [normalized];
  const base = normalized.split('-')[0];
  if (base && base !== normalized) preferences.push(base);
  return preferences;
}

function pickSubtitle(subtitles, autoSubtitles, language, preferAuto) {
  const orderedSources = preferAuto
    ? [
        { subtitles, isAuto: false },
        { subtitles: autoSubtitles, isAuto: true },
      ]
    : [
        { subtitles: autoSubtitles, isAuto: true },
        { subtitles, isAuto: false },
      ];

  for (const source of orderedSources) {
    const found = findSubtitleByLanguage(source.subtitles, source.isAuto, language);
    if (found) return found;
  }

  return null;
}

function findSubtitleByLanguage(subtitles, isAuto, language) {
  if (!subtitles || typeof subtitles !== 'object') return null;
  const entries = Object.entries(subtitles);
  if (entries.length === 0) return null;

  const langMap = new Map();
  for (const [lang, list] of entries) {
    langMap.set(normalizeLang(lang), { lang, list, isAuto });
  }

  const preferences = buildLanguagePreferences(language);
  for (const candidate of preferences) {
    const key = normalizeLang(candidate);
    if (langMap.has(key)) return langMap.get(key);
  }

  if (language) {
    const normalized = normalizeLang(language);
    const base = normalized.split('-')[0];
    if (base) {
      for (const [langKey, value] of langMap.entries()) {
        if (langKey === base || langKey.startsWith(`${base}-`)) return value;
      }
    }
    return null;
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
  buildLanguagePreferences,
  pickSubtitle,
  findSubtitleByLanguage,
  pickSubtitleEntry,
};
