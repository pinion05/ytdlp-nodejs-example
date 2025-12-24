const { YtDlp } = require('ytdlp-nodejs');
const { pickSubtitle, pickSubtitleEntry } = require('./subtitle/selection');
const { parseCaptionText, parseJson3 } = require('./subtitle/parse');
const { buildPlainTextSingleLine } = require('./subtitle/format');

const RELIABILITY_PROFILES = {
  safe: {
    concurrency: 1,
    minDelayMs: 500,
    maxDelayMs: 1200,
    retries: 4,
    backoffMs: 1000,
  },
  balanced: {
    concurrency: 2,
    minDelayMs: 300,
    maxDelayMs: 700,
    retries: 3,
    backoffMs: 800,
  },
  fast: {
    concurrency: 3,
    minDelayMs: 0,
    maxDelayMs: 200,
    retries: 2,
    backoffMs: 500,
  },
};

const limiterState = {
  active: 0,
  queue: [],
  nextStartAt: 0,
  timer: null,
};

let cachedYtdlp = null;

function getYtdlp() {
  if (!cachedYtdlp) {
    cachedYtdlp = new YtDlp();
  }
  return cachedYtdlp;
}

function extractVideoId(inputUrl) {
  if (!inputUrl) return null;
  try {
    const parsed = new URL(inputUrl);
    const vParam = parsed.searchParams.get('v');
    if (vParam) return vParam;

    const parts = parsed.pathname.split('/').filter(Boolean);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be' && parts[0]) return parts[0];
    if (parts[0] === 'shorts' && parts[1]) return parts[1];
  } catch (err) {
    return null;
  }
  return null;
}

// Normalize playlist/time parameters to a single video URL.
function normalizeVideoUrl(inputUrl) {
  const videoId = extractVideoId(inputUrl);
  if (!videoId) return inputUrl;
  return `https://www.youtube.com/watch?v=${videoId}`;
}

function resolveProfile(options) {
  if (!options || !options.reliability) return RELIABILITY_PROFILES.safe;
  const key = String(options.reliability);
  return RELIABILITY_PROFILES[key] || RELIABILITY_PROFILES.safe;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getJitterDelay(minDelayMs, maxDelayMs) {
  if (maxDelayMs <= minDelayMs) return minDelayMs;
  return Math.floor(minDelayMs + Math.random() * (maxDelayMs - minDelayMs + 1));
}

function getBackoffMs(attempt, profile) {
  const base = profile.backoffMs * Math.pow(2, attempt);
  return base + Math.floor(Math.random() * profile.backoffMs);
}

function isRateLimitError(err) {
  const message = [err && err.message, err && err.stderr, err && err.stdout]
    .filter(Boolean)
    .join(' ');
  if (!message) return false;
  return /(^|\b)429(\b|\D)/.test(message);
}

// Shared limiter for all network calls (yt-dlp + subtitle fetch).
function scheduleNetworkCall(task, profile) {
  return new Promise((resolve, reject) => {
    limiterState.queue.push({ task, profile, resolve, reject });
    processLimiterQueue();
  });
}

function processLimiterQueue() {
  if (limiterState.queue.length === 0) return;
  const next = limiterState.queue[0];
  if (limiterState.active >= next.profile.concurrency) return;

  const now = Date.now();
  if (now < limiterState.nextStartAt) {
    if (!limiterState.timer) {
      limiterState.timer = setTimeout(() => {
        limiterState.timer = null;
        processLimiterQueue();
      }, limiterState.nextStartAt - now);
    }
    return;
  }

  limiterState.queue.shift();
  limiterState.active += 1;
  limiterState.nextStartAt = now + getJitterDelay(next.profile.minDelayMs, next.profile.maxDelayMs);

  Promise.resolve()
    .then(next.task)
    .then(next.resolve, next.reject)
    .finally(() => {
      limiterState.active -= 1;
      processLimiterQueue();
    });

  processLimiterQueue();
}

async function retryOnRateLimit(task, profile) {
  let attempt = 0;
  while (true) {
    try {
      return await task();
    } catch (err) {
      if (!isRateLimitError(err) || attempt >= profile.retries) {
        throw err;
      }
      const delayMs = getBackoffMs(attempt, profile);
      await sleep(delayMs);
      attempt += 1;
    }
  }
}

async function getInfoWithRetry(url, profile) {
  const ytdlp = getYtdlp();
  const ytdlpOptions = { flatPlaylist: true };
  if (profile.ytdlpOptions) {
    Object.assign(ytdlpOptions, profile.ytdlpOptions);
  }
  return retryOnRateLimit(
    () => scheduleNetworkCall(() => ytdlp.getInfoAsync(url, ytdlpOptions), profile),
    profile
  );
}

async function fetchWithRetry(url, profile) {
  let attempt = 0;
  while (true) {
    const res = await scheduleNetworkCall(() => fetch(url), profile);
    if (res.status !== 429) {
      return res;
    }
    if (attempt >= profile.retries) {
      throw new Error(`Failed to download subtitles: ${res.status} ${res.statusText}`);
    }
    const delayMs = getBackoffMs(attempt, profile);
    await sleep(delayMs);
    attempt += 1;
  }
}

async function fetchAndParse(url, language = 'ko', preferAuto = true, options = {}) {
  if (!url) {
    throw new Error('URL is required.');
  }

  const profile = resolveProfile(options);
  const normalizedUrl = normalizeVideoUrl(url);
  const info = await getInfoWithRetry(normalizedUrl, profile);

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

  const res = await fetchWithRetry(entry.url, profile);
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

async function getSubtitleJson(url, language = 'ko', preferAuto = true, options = {}) {
  const { info, picked, entry, subtitles } = await fetchAndParse(
    url,
    language,
    preferAuto,
    options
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

async function getSubtitleText(url, language = 'ko', preferAuto = true, options = {}) {
  const { subtitles } = await fetchAndParse(url, language, preferAuto, options);
  return buildPlainTextSingleLine(subtitles);
}

module.exports = {
  getSubtitleJson,
  getSubtitleText,
};
