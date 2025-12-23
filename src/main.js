const { YtDlp } = require('ytdlp-nodejs');
const { pickSubtitle, pickSubtitleEntry } = require('./subtitle/selection');
const { parseCaptionText, parseJson3 } = require('./subtitle/parse');
const { buildPlainTextSingleLine } = require('./subtitle/format');

async function fetchAndParse(url, language = 'ko', preferAuto = true) {
  if (!url) {
    throw new Error('URL is required.');
  }

  const ytdlp = new YtDlp();
  const info = await ytdlp.getInfoAsync(url, { flatPlaylist: true });

  if (info._type !== 'video') {
    throw new Error('Only single video URLs are supported.');
  }

  const picked = pickSubtitle(
    info.subtitles,
    info.automatic_captions,
    language,
    preferAuto
  );
  if (!picked) {
    throw new Error('No matching subtitles or auto-captions found.');
  }

  const entry = pickSubtitleEntry(picked.list);
  if (!entry) {
    throw new Error('No subtitle entries available.');
  }

  const res = await fetch(entry.url);
  if (!res.ok) {
    throw new Error(`Failed to download subtitles: ${res.status} ${res.statusText}`);
  }

  const text = await res.text();
  let subtitles = [];
  if (entry.ext === 'json3') {
    subtitles = parseJson3(text);
  } else if (entry.ext === 'vtt' || entry.ext === 'srt') {
    subtitles = parseCaptionText(text);
  } else {
    throw new Error(`Unsupported subtitle format: ${entry.ext}`);
  }

  return { info, picked, entry, subtitles };
}

async function getSubtitleJson(url, language = 'ko', preferAuto = true) {
  const { info, picked, entry, subtitles } = await fetchAndParse(
    url,
    language,
    preferAuto
  );
  return {
    title: info.title,
    url,
    language: picked.lang,
    auto: picked.isAuto,
    sourceExt: entry.ext,
    extractedAt: new Date().toISOString(),
    subtitles,
  };
}

async function getSubtitleText(url, language = 'ko', preferAuto = true) {
  const { subtitles } = await fetchAndParse(url, language, preferAuto);
  return buildPlainTextSingleLine(subtitles);
}

module.exports = {
  getSubtitleJson,
  getSubtitleText,
};
