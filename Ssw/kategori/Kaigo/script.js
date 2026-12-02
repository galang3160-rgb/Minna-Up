/**
 * NAKAMA GAKKOU — RUANG BELAJAR KOSAKATA KAIGO (BIRU & PINK)
 * - Path JSON: Jenis/Kaigo Biru/Kaigo1.json & Jenis/Kaigo Pink/Kaigo1.json
 * - Jumlah bab dideteksi otomatis sesuai file JSON yang tersedia di masing-masing folder.
 * - Switcher Kaigo di Headbar: Bentuk square dengan status dot, warna default putih,
 *   dropdown vertikal berisi dot + teks ("Kaigo Biru" / "Kaigo Pink"), warna teks menyesuaikan latar.
 * - Kontrol atas flashcard: Kanji, Furigana, Acak, ID-JP, dan Size (−/+).
 */

document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };

  function debounce(fn, wait = 120) {
    let t = null;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  const KANJI_REGEX = /[\u4e00-\u9faf\u3400-\u4dbf々]/;

  // ---------- DURASI LOADING SCREEN (MS) ----------
  const LOADER_ENTRY_DURATION = 900;
  const LOADER_NAV_DURATION   = 450;

  // ---------- LOADING SCREEN RINGAN & ANTI STUCK (BFCACHE) ----------
  const entryLoader = $('entryLoader');
  const loaderText = $('loaderText');
  let isNavigatingOut = false;
  let navOutTimer = null;

  function showLoader(label = 'Menyiapkan Materi') {
    if (!entryLoader) return;
    if (loaderText) loaderText.textContent = label;
    entryLoader.style.display = 'grid';
    entryLoader.classList.remove('is-done');
  }

  function hideLoader(immediate = false) {
    if (!entryLoader) return;
    entryLoader.classList.add('is-done');
    if (immediate) {
      entryLoader.style.display = 'none';
    } else {
      setTimeout(() => {
        if (entryLoader.classList.contains('is-done')) {
          entryLoader.style.display = 'none';
        }
      }, 240);
    }
  }

  function restoreFromCache() {
    clearTimeout(navOutTimer);
    isNavigatingOut = false;
    hideLoader(true);
  }

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) restoreFromCache();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isNavigatingOut) {
      restoreFromCache();
    }
  });

  function navigateWithLoader(targetUrl, useHistoryBack = false, label = 'Kembali') {
    if (isNavigatingOut) return;
    isNavigatingOut = true;
    clearTimeout(navOutTimer);
    stopSpeech();

    showLoader(label);

    navOutTimer = setTimeout(() => {
      if (useHistoryBack && window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = targetUrl;
      }
      setTimeout(restoreFromCache, 800);
    }, LOADER_NAV_DURATION);
  }

  // ---------- TEMA SIANG / MALAM ----------
  const htmlEl = document.documentElement;
  const themeToggleBtn = $('themeToggleBtn');
  const savedTheme = localStorage.getItem('nakama_theme');

  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    htmlEl.setAttribute('data-theme', 'dark');
  } else {
    htmlEl.setAttribute('data-theme', 'light');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      htmlEl.setAttribute('data-theme', nextTheme);
      localStorage.setItem('nakama_theme', nextTheme);
      playTone('pop');
    });
  }

  // ---------- CUSTOM UKURAN TEKS FLASHCARD (- / +) ----------
  const FC_SCALE_KEY = 'nakama:fc_scale';
  const FC_MIN_SCALE = 0.65;
  const FC_MAX_SCALE = 1.35;
  const FC_STEP_SCALE = 0.1;

  let fcScale = parseFloat(localStorage.getItem(FC_SCALE_KEY)) || 1.0;
  fcScale = Math.max(FC_MIN_SCALE, Math.min(FC_MAX_SCALE, fcScale));

  const btnCardZoomOut = $('btnCardZoomOut');
  const btnCardZoomIn = $('btnCardZoomIn');

  function applyFlashcardScale() {
    document.documentElement.style.setProperty('--fc-scale', fcScale.toFixed(2));
    try { localStorage.setItem(FC_SCALE_KEY, fcScale.toFixed(2)); } catch (e) {}
    if (btnCardZoomOut) btnCardZoomOut.disabled = fcScale <= FC_MIN_SCALE + 0.01;
    if (btnCardZoomIn) btnCardZoomIn.disabled = fcScale >= FC_MAX_SCALE - 0.01;
  }

  btnCardZoomOut?.addEventListener('click', () => {
    if (fcScale > FC_MIN_SCALE) {
      fcScale = Math.max(FC_MIN_SCALE, +(fcScale - FC_STEP_SCALE).toFixed(2));
      applyFlashcardScale();
      playTone('pop');
    }
  });

  btnCardZoomIn?.addEventListener('click', () => {
    if (fcScale < FC_MAX_SCALE) {
      fcScale = Math.min(FC_MAX_SCALE, +(fcScale + FC_STEP_SCALE).toFixed(2));
      applyFlashcardScale();
      playTone('pop');
    }
  });

  applyFlashcardScale();

  // =====================================================================
  //  KONFIGURASI PATH JSON & JENIS KAIGO (BIRU / PINK)
  // =====================================================================
  const DATA_BASE_PATH = 'Jenis';
  const MAX_CHAPTER_SCAN = 100;
  const KAIGO_CONFIG = {
    biru: {
      label: 'Kaigo Biru',
      folder: 'Kaigo Biru',
      filePrefix: 'Kaigo',
      totalChapters: 0,
      scanned: false
    },
    pink: {
      label: 'Kaigo Pink',
      folder: 'Kaigo Pink',
      filePrefix: 'Kaigo',
      totalChapters: 0,
      scanned: false
    }
  };

  const DATA_PATH = (jenis, n) => {
    const cfg = KAIGO_CONFIG[jenis] || KAIGO_CONFIG.biru;
    return `${DATA_BASE_PATH}/${encodeURIComponent(cfg.folder)}/${cfg.filePrefix}${n}.json`;
  };

  async function fileExists(url) {
    try {
      let res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
      if (res.status === 405) {
        res = await fetch(url, { method: 'GET', cache: 'no-cache' });
      }
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  async function ensureChaptersDetected(jenis) {
    const cfg = KAIGO_CONFIG[jenis] || KAIGO_CONFIG.biru;
    if (cfg.scanned) return cfg.totalChapters;

    let count = 0;
    const batchSize = 5;

    for (let start = 1; start <= MAX_CHAPTER_SCAN; start += batchSize) {
      const nums = [];
      for (let n = start; n < start + batchSize && n <= MAX_CHAPTER_SCAN; n++) {
        nums.push(n);
      }
      const results = await Promise.all(nums.map(n => fileExists(DATA_PATH(jenis, n))));
      const firstMissing = results.indexOf(false);
      if (firstMissing !== -1) {
        count = start + firstMissing - 1;
        break;
      }
      count = start + nums.length - 1;
    }

    cfg.totalChapters = Math.max(1, count);
    cfg.scanned = true;
    return cfg.totalChapters;
  }

  const SAVE_JENIS_KEY = 'nakama:kaigo_jenis';
  const SAVE_BAB_KEY   = 'nakama:kaigo_bab';
  const HAFALAN_KEY    = 'nakama:kaigo_hafalan_v1';

  // ---------- STATE UTAMA ----------
  let currentJenis = 'biru'; // 'biru' | 'pink'
  let hasPickedKaigoColor = false; // Awalnya tombol Kaigo berwarna putih
  let currentBab = 1;
  let rawChapterVocab = [];
  let selectedIds = new Set();
  let activeVocab = [];
  let mode = 'carousel';
  let audioOn = true;
  let vocabZoomRem = 3.6;

  // State Flashcard
  let isWajibOnly = false;
  let isKanjiVisible = true;
  let isFuriVisible = true;
  let isReversedCard = false;

  // State Kuis (Pilihan Ganda & Mengetik)
  let mcTarget = 'arti';        // 'arti' | 'kanji' | 'furigana'
  let isQuizFuriVisible = true;

  let quizPool = [], qi = 0, qScore = 0, answered = false, runId = 0, loadId = 0;

  const getJenisCfg = (jenis = currentJenis) => KAIGO_CONFIG[jenis] || KAIGO_CONFIG.biru;

  // ---------- COMPACT TOPBAR SAAT SCROLL LIST ----------
  const fixedTopbar = $('fixedTopbar');
  const checklistGridEl = $('checklistGrid');
  if (fixedTopbar && checklistGridEl) {
    let listTicking = false;
    checklistGridEl.addEventListener('scroll', () => {
      if (!listTicking) {
        listTicking = true;
        requestAnimationFrame(() => {
          fixedTopbar.classList.toggle('is-compact', checklistGridEl.scrollTop > 16);
          listTicking = false;
        });
      }
    }, { passive: true });
  }

  // ---------- PENYIMPANAN STATUS HAFALAN (TERPISAH PER JENIS & BAB) ----------
  let hafalanStore = {};
  try {
    hafalanStore = JSON.parse(localStorage.getItem(HAFALAN_KEY) || '{}') || {};
  } catch (e) {
    hafalanStore = {};
  }

  function saveHafalanStore() {
    try {
      localStorage.setItem(HAFALAN_KEY, JSON.stringify(hafalanStore));
    } catch (e) {}
  }

  function getItemKey(item) {
    return `${item.kanji}|${item.furigana}`;
  }

  function getBabStore(babNum = currentBab, jenis = currentJenis) {
    const storeKey = `${jenis}:${babNum}`;
    if (!hafalanStore[storeKey]) hafalanStore[storeKey] = {};
    return hafalanStore[storeKey];
  }

  function getItemHafalan(item) {
    return getBabStore()[getItemKey(item)] || null;
  }

  function isItemMastered(item) {
    const rec = getItemHafalan(item);
    return !!(rec && rec.status === 'sudah');
  }

  function updateHafalanSummary() {
    const summaryEl = $('hafalanSummary');
    if (!summaryEl) return;
    const pool = isWajibOnly ? rawChapterVocab.filter(v => v.wajib) : rawChapterVocab;
    const total = pool.length;
    const masteredCount = pool.filter(isItemMastered).length;
    summaryEl.textContent = isWajibOnly
      ? `Wajib Hafal: ${masteredCount} / ${total}`
      : `Hafal: ${masteredCount} / ${total}`;
  }

  // =====================================================================
  //  AUDIO ENGINE v2.2 — KUALITAS TINGGI UNTUK IPAD, TABLET & KOMPUTER
  // =====================================================================
  let actx = null;
  const isAppleDevice = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);
  const isAppleTouch = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const TTS_CONFIG = (() => {
    const meta = document.querySelector('meta[name="nakama-tts-endpoint"]');
    const user = window.NAKAMA_TTS_CONFIG || {};
    return {
      endpoint: String(user.endpoint || (meta && meta.content) || '').trim(),
      voiceId: user.voiceId || '',
      style: user.style || 'cute',
      timeoutMs: user.timeoutMs || 6000,
      cacheMax: user.cacheMax || 100,
      failCooldownMs: user.failCooldownMs || 60000
    };
  })();

  let jpVoice = null;
  let jpVoiceInfo = { tier: 'none', femaleHint: 'unknown', name: '' };
  let voiceRetryTimers = [];

  const FEMALE_HINT = /(female|woman|girl|kyoko|o-?ren|haruka|ayumi|sayaka|nanami|aoi|mayu|shiori|mizuki|ichika|momo|sakura|yui|hina|ja-jp-x-(htm|jab|jaf)|google (日本語|japanese))/;
  const MALE_HINT = /(\bmale\b|\bman\b|keita|otoya|ichiro|daichi|naoki|hattori|takumi|kenji|ryo\b|ja-jp-x-(jac|jad|jae))/;
  const QUALITY_ULTRA = /(neural|natural|premium|enhanced|wavenet|studio|siri)/;
  const QUALITY_HIGH = /(online|network|high[\s-]?quality)/;
  const QUALITY_LOW = /(compact|espeak|novelty|robot)/;

  const normLang = l => String(l || '').toLowerCase().replace('_', '-');

  function scoreVoice(v) {
    const name = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
    const lang = normLang(v.lang);
    let s = 0;

    if (lang === 'ja-jp') s += 60;
    else if (lang.startsWith('ja')) s += 45;
    else return -Infinity;

    const looksFemale = FEMALE_HINT.test(name);
    const looksMale = MALE_HINT.test(name);
    if (looksMale && !looksFemale) s -= 220;
    else if (looksFemale) s += 100;

    if (QUALITY_ULTRA.test(name)) s += 95;
    else if (QUALITY_HIGH.test(name)) s += 65;
    if (QUALITY_LOW.test(name)) s -= 70;

    if (!v.localService) s += 30;
    if (/nanami/.test(name) && /online|natural/.test(name)) s += 45;
    if (/kyoko/.test(name) && /premium|enhanced/.test(name)) s += 45;
    if (/google/.test(name)) s += 25;
    if (v.default) s += 4;

    return s;
  }

  function tierOf(v) {
    const name = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
    if (QUALITY_ULTRA.test(name)) return 'ultra';
    if (QUALITY_HIGH.test(name) || !v.localService) return 'high';
    return 'basic';
  }

  function selectBestJapaneseVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const jaVoices = voices.filter(v => scoreVoice(v) > -Infinity);

    if (!jaVoices.length) {
      jpVoice = null;
      jpVoiceInfo = { tier: 'none', femaleHint: 'unknown', name: '' };
      return null;
    }

    jaVoices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
    jpVoice = jaVoices[0];

    const n = `${jpVoice.name} ${jpVoice.voiceURI}`.toLowerCase();
    jpVoiceInfo = {
      tier: tierOf(jpVoice),
      femaleHint: MALE_HINT.test(n) && !FEMALE_HINT.test(n) ? 'male' : (FEMALE_HINT.test(n) ? 'female' : 'unknown'),
      name: jpVoice.name
    };
    return jpVoice;
  }

  function initVoices() {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    selectBestJapaneseVoice();

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', selectBestJapaneseVoice);
    } else {
      synth.onvoiceschanged = selectBestJapaneseVoice;
    }

    voiceRetryTimers.forEach(clearTimeout);
    voiceRetryTimers = [200, 600, 1400, 2800].map(ms =>
      setTimeout(() => { if (!jpVoice) selectBestJapaneseVoice(); }, ms)
    );
  }
  initVoices();

  window.addEventListener('pointerdown', () => {
    if (!jpVoice) selectBestJapaneseVoice();
  }, { once: true, passive: true });

  function getVoiceProfile() {
    if (jpVoiceInfo.femaleHint === 'male') {
      return { rate: 0.92, pitch: 1.22, volume: 1.0 };
    }
    if (jpVoiceInfo.tier === 'ultra') {
      return { rate: 0.94, pitch: 1.02, volume: 1.0 };
    }
    if (jpVoiceInfo.tier === 'high' || isAppleDevice) {
      return { rate: 0.91, pitch: 1.05, volume: 1.0 };
    }
    return { rate: 0.9, pitch: 1.08, volume: 1.0 };
  }

  function prepareSpeechText(text) {
    let t = String(text == null ? '' : text)
      .replace(/[（(][^）)]*[）)]/g, ' ')
      .replace(/[〜～~]/g, '')
      .replace(/[\/／]/g, '、')
      .replace(/\s+/g, ' ')
      .trim();
    if (!t) return '';
    if (!/[。！？!?、.]$/.test(t)) t += '。';
    return t;
  }

  let speakToken = 0;
  let currentUtterance = null;
  let audioEl = null;
  let remoteAbort = null;
  let remoteFailUntil = 0;
  let lastSpoken = { text: '', at: 0 };
  const remoteCache = new Map();

  function stopPlayback() {
    if (remoteAbort) { try { remoteAbort.abort(); } catch (e) {} remoteAbort = null; }
    if (audioEl) { try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) {} }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    currentUtterance = null;
  }

  function stopSpeech() {
    speakToken++;
    stopPlayback();
  }

  function remoteAvailable() {
    return !!TTS_CONFIG.endpoint && Date.now() >= remoteFailUntil && typeof fetch === 'function';
  }

  function cacheRemote(key, url) {
    remoteCache.set(key, url);
    while (remoteCache.size > TTS_CONFIG.cacheMax) {
      const oldestKey = remoteCache.keys().next().value;
      const oldUrl = remoteCache.get(oldestKey);
      remoteCache.delete(oldestKey);
      if (typeof oldUrl === 'string' && oldUrl.startsWith('blob:')) URL.revokeObjectURL(oldUrl);
    }
  }

  async function fetchRemoteAudioUrl(text, signal) {
    if (remoteCache.has(text)) return remoteCache.get(text);

    const res = await fetch(TTS_CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        lang: 'ja-JP',
        gender: 'female',
        style: TTS_CONFIG.style,
        voiceId: TTS_CONFIG.voiceId
      }),
      credentials: 'same-origin',
      signal
    });
    if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    let url;

    if (ct.includes('application/json')) {
      const j = await res.json();
      if (j.audioUrl) {
        url = j.audioUrl;
      } else if (j.audioBase64) {
        const bin = atob(j.audioBase64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        url = URL.createObjectURL(new Blob([bytes], { type: j.mimeType || 'audio/mpeg' }));
      } else {
        throw new Error('Balasan TTS tidak berisi audio');
      }
    } else if (ct.startsWith('audio/') || ct.includes('octet-stream')) {
      const blob = await res.blob();
      if (!blob.size) throw new Error('Audio TTS kosong');
      url = URL.createObjectURL(blob);
    } else {
      throw new Error('Tipe balasan TTS tidak dikenali');
    }

    cacheRemote(text, url);
    return url;
  }

  async function speakWithRemote(text, token) {
    const ctrl = new AbortController();
    remoteAbort = ctrl;
    const timer = setTimeout(() => ctrl.abort(), TTS_CONFIG.timeoutMs);

    let url;
    try {
      url = await fetchRemoteAudioUrl(text, ctrl.signal);
    } finally {
      clearTimeout(timer);
      if (remoteAbort === ctrl) remoteAbort = null;
    }

    if (token !== speakToken || !audioOn) return;

    if (!audioEl) audioEl = new Audio();
    audioEl.src = url;
    audioEl.volume = 1.0;
    await audioEl.play();
  }

  function speakWithBrowser(text, token) {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (!jpVoice) selectBestJapaneseVoice();

    const wasSpeaking = synth.speaking || synth.pending;
    if (wasSpeaking) {
      try { synth.cancel(); } catch (e) {}
    }

    const doSpeak = () => {
      if (token !== speakToken || !audioOn) return;

      const ut = new SpeechSynthesisUtterance(text);
      const profile = getVoiceProfile();
      ut.lang = jpVoice && jpVoice.lang ? jpVoice.lang.replace('_', '-') : 'ja-JP';
      if (jpVoice) ut.voice = jpVoice;
      ut.rate = profile.rate;
      ut.pitch = profile.pitch;
      ut.volume = profile.volume;

      const clear = () => { if (currentUtterance === ut) currentUtterance = null; };
      ut.onend = clear;
      ut.onerror = clear;

      currentUtterance = ut;
      try { if (synth.paused) synth.resume(); } catch (e) {}
      synth.speak(ut);
    };

    if (isAppleTouch || !wasSpeaking) {
      doSpeak();
    } else {
      setTimeout(doSpeak, 40);
    }
  }

  function speakJapanese(text) {
    if (!audioOn || !text) return;

    const spoken = prepareSpeechText(text);
    if (!spoken) return;

    const t = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (spoken === lastSpoken.text && t - lastSpoken.at < 250) return;
    lastSpoken = { text: spoken, at: t };

    if (remoteAbort) { try { remoteAbort.abort(); } catch (e) {} remoteAbort = null; }
    if (audioEl) { try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) {} }

    const token = ++speakToken;

    if (remoteAvailable()) {
      if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      speakWithRemote(spoken, token).catch(() => {
        if (token !== speakToken) return;
        remoteFailUntil = Date.now() + TTS_CONFIG.failCooldownMs;
        speakWithBrowser(spoken, token);
      });
    } else {
      speakWithBrowser(spoken, token);
    }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeech(); });
  window.addEventListener('pagehide', stopSpeech);

  window.NakamaVoice = {
    info: () => ({
      voice: jpVoiceInfo.name || '(tidak ada voice Jepang terdeteksi)',
      tier: jpVoiceInfo.tier,
      genderHint: jpVoiceInfo.femaleHint,
      externalTTS: !!TTS_CONFIG.endpoint,
      externalAvailable: remoteAvailable()
    }),
    list: () => (window.speechSynthesis ? window.speechSynthesis.getVoices() : [])
      .filter(v => scoreVoice(v) > -Infinity)
      .map(v => ({ name: v.name, lang: v.lang, local: v.localService, score: scoreVoice(v) })),
    stop: stopSpeech
  };

  // ---------- EFEK SUARA UI ----------
  const TONES = {
    pop: ['sine', 560, 290, 0.08, 0.09],
    correct: ['sine', 580, 1160, 0.16, 0.14],
    wrong: ['sawtooth', 280, 150, 0.16, 0.1],
    flip: ['sine', 420, 240, 0.07, 0.08],
    win: ['triangle', 523, 1046, 0.3, 0.14]
  };

  function playTone(type) {
    if (!audioOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const [wave, f1, f2, dur, vol] = TONES[type];
      const now = actx.currentTime;
      const osc = actx.createOscillator();
      const gain = actx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(f2, now + dur * 0.6);

      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch (e) {}
  }

  // ---------- NOTIFIKASI STATUS DATA ----------
  let noticeTimer = null;
  function showNotice(msg, autoHide = 0) {
    const n = $('dataNotice');
    if (!n) return;
    clearTimeout(noticeTimer);
    n.textContent = msg;
    n.hidden = false;
    if (autoHide) noticeTimer = setTimeout(() => { n.hidden = true; }, autoHide);
  }
  const hideNotice = () => {
    clearTimeout(noticeTimer);
    if ($('dataNotice')) $('dataNotice').hidden = true;
  };

  // ---------- SWITCHER KAIGO DI HEADBAR (SQUARE + DOT + DROPDOWN VERTIKAL) ----------
  const kaigoSwitcher = $('kaigoSwitcher');
  const kaigoTriggerBtn = $('kaigoTriggerBtn');
  const kaigoDropdown = $('kaigoDropdown');
  const kaigoColorOpts = Array.from(document.querySelectorAll('.kaigo-color-opt'));

  function initKaigoSwitcherMarkup() {
    if (kaigoTriggerBtn) {
      kaigoTriggerBtn.innerHTML = `
        <span class="kaigo-status-dot" aria-hidden="true"></span>
        <span class="kaigo-trigger-label">Kaigo</span>
      `;
    }

    kaigoColorOpts.forEach(opt => {
      const jenis = opt.dataset.kaigoJenis;
      const cfg = KAIGO_CONFIG[jenis];
      const label = cfg ? cfg.label : (jenis === 'pink' ? 'Kaigo Pink' : 'Kaigo Biru');
      opt.innerHTML = `
        <span class="kaigo-opt-left">
          <span class="kaigo-opt-dot" aria-hidden="true"></span>
          <span class="kaigo-opt-label">${esc(label)}</span>
        </span>
        <span class="kaigo-opt-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </span>
      `;
    });
  }
  initKaigoSwitcherMarkup();

  function openKaigoDropdown() {
    if (!kaigoDropdown || !kaigoTriggerBtn) return;
    kaigoDropdown.hidden = false;
    kaigoTriggerBtn.setAttribute('aria-expanded', 'true');
  }

  function closeKaigoDropdown() {
    if (!kaigoDropdown || !kaigoTriggerBtn) return;
    kaigoDropdown.hidden = true;
    kaigoTriggerBtn.setAttribute('aria-expanded', 'false');
  }

  function updateKaigoJenisUI() {
    const cfg = getJenisCfg();

    if (kaigoTriggerBtn) {
      kaigoTriggerBtn.classList.remove('is-orange', 'is-default', 'is-biru', 'is-pink');
      if (!hasPickedKaigoColor) {
        kaigoTriggerBtn.classList.add('is-default');
        kaigoTriggerBtn.title = 'Pilih Jenis Kaigo (Biru / Pink)';
      } else {
        kaigoTriggerBtn.classList.add(currentJenis === 'pink' ? 'is-pink' : 'is-biru');
        kaigoTriggerBtn.title = `Aktif: ${cfg.label} (Klik untuk ganti)`;
      }
    }

    kaigoColorOpts.forEach(opt => {
      const selected = hasPickedKaigoColor && opt.dataset.kaigoJenis === currentJenis;
      opt.classList.toggle('is-selected', selected);
      opt.setAttribute('aria-checked', selected ? 'true' : 'false');
    });

    if ($('modalTitle')) {
      $('modalTitle').textContent = `Pilih Bab — ${cfg.label}`;
    }
  }

  kaigoTriggerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    playTone('pop');
    if (kaigoDropdown?.hidden) openKaigoDropdown();
    else closeKaigoDropdown();
  });

  kaigoColorOpts.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextJenis = opt.dataset.kaigoJenis;
      if (!KAIGO_CONFIG[nextJenis]) return;

      hasPickedKaigoColor = true;
      playTone('pop');
      closeKaigoDropdown();

      if (nextJenis === currentJenis) {
        updateKaigoJenisUI();
        return;
      }

      changeChapter(currentBab, nextJenis);
    });
  });

  document.addEventListener('click', (e) => {
    if (kaigoSwitcher && !kaigoSwitcher.contains(e.target)) {
      closeKaigoDropdown();
    }
  });

  // ---------- MODAL LEVEL BAB ----------
  const modalGrid = $('modalChapterGrid');
  const chapterModal = $('chapterModal');
  const openModalBtn = $('openChapterModal');
  const closeModalBtn = $('closeChapterModal');
  let gridButtons = [];

  function renderModalChapters() {
    if (!modalGrid) return;
    const cfg = getJenisCfg();
    modalGrid.innerHTML = '';
    gridButtons = [];

    const modalFrag = document.createDocumentFragment();
    for (let i = 0; i < cfg.totalChapters; i++) {
      const babNum = i + 1;
      const padded = babNum < 10 ? `0${babNum}` : `${babNum}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-card-btn';
      btn.dataset.bab = babNum;
      btn.innerHTML = `
        <span class="cat-jp-box">${padded}</span>
        <span class="cat-text-wrap">
          <span class="cat-title">Kaigo ${babNum}</span>
          <span class="cat-sub">${esc(cfg.label)}</span>
        </span>
      `;

      btn.addEventListener('click', () => {
        playTone('pop');
        changeChapter(babNum, currentJenis);
        closeModal();
      });

      modalFrag.appendChild(btn);
      gridButtons.push(btn);
    }
    modalGrid.appendChild(modalFrag);
    updateChapterUI();
  }

  function openModal() {
    closeKaigoDropdown();
    if (chapterModal) chapterModal.classList.add('open');
  }
  function closeModal() {
    if (chapterModal) chapterModal.classList.remove('open');
  }

  if (openModalBtn) openModalBtn.addEventListener('click', openModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (chapterModal) {
    chapterModal.addEventListener('click', e => {
      if (e.target === chapterModal) closeModal();
    });
  }

  function updateChapterUI() {
    const cfg = getJenisCfg();
    const padded = currentBab < 10 ? `0${currentBab}` : `${currentBab}`;
    if (openModalBtn) {
      openModalBtn.title = `Pilih Level Bab (${cfg.label} · Bab ${padded})`;
      openModalBtn.setAttribute('aria-label', `Pilih Level Bab: ${cfg.label} Bab ${padded}`);
    }
    gridButtons.forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.bab, 10) === currentBab);
    });
  }

  // ---------- KONTROL KARTU FLASHCARD: KANJI, FURIGANA, ACAK, ID-JP ----------
  function updateCardVisibilityUI() {
    const container = $('carouselContainer');
    if (container) {
      container.classList.toggle('kanji-off', !isKanjiVisible);
      container.classList.toggle('furi-off', !isFuriVisible);
    }

    if ($('toggleKanjiLabel')) $('toggleKanjiLabel').textContent = isKanjiVisible ? 'Kanji: ON' : 'Kanji: OFF';
    if ($('kanjiStatusDot')) $('kanjiStatusDot').classList.toggle('is-off', !isKanjiVisible);
    if ($('toggleKanjiBtn')) {
      $('toggleKanjiBtn').classList.toggle('bg-matcha', isKanjiVisible);
      $('toggleKanjiBtn').classList.toggle('bg-surface', !isKanjiVisible);
    }

    if ($('toggleFuriLabel')) $('toggleFuriLabel').textContent = isFuriVisible ? 'Furigana: ON' : 'Furigana: OFF';
    if ($('furiStatusDot')) $('furiStatusDot').classList.toggle('is-off', !isFuriVisible);
    if ($('toggleFuriBtn')) {
      $('toggleFuriBtn').classList.toggle('bg-sky', isFuriVisible);
      $('toggleFuriBtn').classList.toggle('bg-surface', !isFuriVisible);
    }
  }

  function toggleKanjiVisibility() {
    isKanjiVisible = !isKanjiVisible;
    if (!isKanjiVisible && !isFuriVisible) isFuriVisible = true;
    updateCardVisibilityUI();
    playTone('pop');
  }

  function toggleFuriVisibility() {
    isFuriVisible = !isFuriVisible;
    if (!isFuriVisible && !isKanjiVisible) isKanjiVisible = true;
    updateCardVisibilityUI();
    playTone('pop');
  }

  function toggleCardDirection() {
    isReversedCard = !isReversedCard;
    if ($('swapDirectionLabel')) {
      $('swapDirectionLabel').textContent = isReversedCard ? 'JP ➔ ID' : 'ID ➔ JP';
    }
    Carousel.render();
    playTone('flip');
  }

  function handleShuffleCards() {
    if (activeVocab.length <= 1) return;
    activeVocab = shuffle(activeVocab);
    Carousel.index = 0;
    Carousel.render();
    playTone('pop');
  }

  $('toggleKanjiBtn')?.addEventListener('click', toggleKanjiVisibility);
  $('toggleFuriBtn')?.addEventListener('click', toggleFuriVisibility);
  $('swapDirectionBtn')?.addEventListener('click', toggleCardDirection);
  $('shuffleBtn')?.addEventListener('click', handleShuffleCards);

  // ---------- KONTROL FURIGANA SOAL KUIS (PILIHAN GANDA & MENGETIK) ----------
  function updateQuizFuriUI() {
    const labelText = isQuizFuriVisible ? 'Furigana: ON' : 'Furigana: OFF';

    const mcBtn = $('btnMcToggleFuri');
    if (mcBtn) {
      mcBtn.hidden = (mcTarget === 'furigana');
      mcBtn.classList.toggle('bg-sky', isQuizFuriVisible);
      mcBtn.classList.toggle('bg-surface', !isQuizFuriVisible);
    }
    if ($('mcFuriDot')) $('mcFuriDot').classList.toggle('is-off', !isQuizFuriVisible);
    if ($('mcFuriLabel')) $('mcFuriLabel').textContent = labelText;

    const typingBtn = $('btnTypingToggleFuri');
    if (typingBtn) {
      typingBtn.classList.toggle('bg-sky', isQuizFuriVisible);
      typingBtn.classList.toggle('bg-surface', !isQuizFuriVisible);
    }
    if ($('typingFuriDot')) $('typingFuriDot').classList.toggle('is-off', !isQuizFuriVisible);
    if ($('typingFuriLabel')) $('typingFuriLabel').textContent = labelText;
  }

  function toggleQuizFuri() {
    isQuizFuriVisible = !isQuizFuriVisible;
    updateQuizFuriUI();
    playTone('pop');

    if (quizPool[qi]) {
      if (mode === 'mc') {
        renderMcPrompt(quizPool[qi]);
      } else if (mode === 'typing') {
        renderTypingPrompt(quizPool[qi]);
      }
    }
  }

  $('btnMcToggleFuri')?.addEventListener('click', toggleQuizFuri);
  $('btnTypingToggleFuri')?.addEventListener('click', toggleQuizFuri);
  updateQuizFuriUI();

  // ---------- PILIHAN TARGET JAWABAN PILIHAN GANDA (ARTI / KANJI / FURIGANA) ----------
  const mcTargetButtons = Array.from(document.querySelectorAll('#mcTargetSelector .seg-btn'));

  function setMcTarget(target) {
    if (!['arti', 'kanji', 'furigana'].includes(target)) return;
    if (mcTarget === target) return;
    mcTarget = target;

    mcTargetButtons.forEach(btn => {
      const active = btn.dataset.mcTarget === target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    updateQuizFuriUI();
    playTone('pop');
    if (mode === 'mc') startQuiz('mc');
  }

  mcTargetButtons.forEach(btn => {
    btn.addEventListener('click', () => setMcTarget(btn.dataset.mcTarget));
  });

  // ---------- PEMBANGUNAN ANTREAN AWAL (TANPA DUPLIKASI) ----------
  function buildQueueFromSelection(list) {
    const seen = new Set();
    const fresh = [];
    const again = [];

    list.forEach(item => {
      if (seen.has(item.id)) return;
      seen.add(item.id);
      const rec = getItemHafalan(item);
      if (rec && rec.status === 'belum') {
        again.push({ item, order: rec.updatedAt || 0 });
      } else {
        fresh.push(item);
      }
    });

    again.sort((a, b) => a.order - b.order);
    return [...fresh, ...again.map(x => x.item)];
  }

  // ---------- PENCARIAN (DEBOUNCED) & CHECKLIST ----------
  const searchInput = $('searchInput');
  const btnClearSearch = $('btnClearSearch');

  function syncActiveVocab(preserveIndex = 0) {
    const query = (searchInput?.value || '').trim().toLowerCase();
    if (btnClearSearch) btnClearSearch.hidden = !query;

    const filtered = rawChapterVocab.filter(item => {
      if (!selectedIds.has(item.id)) return false;
      if (isWajibOnly && !item.wajib) return false;
      if (!query) return true;
      const arti = (item.arti || '').toLowerCase();
      const furi = (item.furigana || '').toLowerCase();
      const kanji = (item.kanji || '').toLowerCase();
      return arti.includes(query) || furi.includes(query) || kanji.includes(query);
    });

    activeVocab = buildQueueFromSelection(filtered);

    if ($('selectedCountBadge')) {
      $('selectedCountBadge').textContent = `${selectedIds.size} / ${rawChapterVocab.length} Terpilih`;
    }
    updateHafalanSummary();

    if (mode === 'carousel') {
      Carousel.index = activeVocab.length ? Math.max(0, Math.min(preserveIndex, activeVocab.length - 1)) : 0;
      Carousel.render();
    } else if (mode === 'list') {
      renderChecklist();
    } else if (mode === 'mc' || mode === 'typing') {
      startQuiz(mode);
    }

    if (query && activeVocab.length === 0) {
      showNotice(`Tidak ditemukan "${query}" pada ${getJenisCfg().label} Bab ${currentBab}.`);
    } else {
      hideNotice();
    }
  }

  searchInput?.addEventListener('input', debounce(() => syncActiveVocab(0), 120));
  btnClearSearch?.addEventListener('click', () => {
    searchInput.value = '';
    syncActiveVocab(0);
    searchInput.focus();
  });

  function renderChecklist() {
    const grid = $('checklistGrid');
    if (!grid) return;

    const query = (searchInput?.value || '').trim().toLowerCase();
    const listToShow = !query
      ? rawChapterVocab
      : rawChapterVocab.filter(item =>
          item.arti.toLowerCase().includes(query) ||
          item.furigana.toLowerCase().includes(query) ||
          item.kanji.toLowerCase().includes(query)
        );

    const frag = document.createDocumentFragment();
    listToShow.forEach(item => {
      const isChecked = selectedIds.has(item.id);
      const mastered = isItemMastered(item);
      const tile = document.createElement('div');
      tile.className = `check-tile ${isChecked ? 'is-checked' : ''}`;

      const mainJp = item.hasKanji ? item.kanji : item.furigana;
      const subJp = item.hasKanji ? item.furigana : '';

      const wajibBadgeHtml = item.wajib
        ? `<span class="tile-type-badge is-wajib">★ Wajib</span>`
        : '';

      const statusBadgeHtml = mastered
        ? `<span class="tile-type-badge is-mastered">Hafal</span>`
        : `<span class="tile-type-badge ${item.hasKanji ? 'is-kanji' : 'is-kana'}">${item.hasKanji ? 'Kanji' : 'Kana'}</span>`;

      tile.innerHTML = `
        <div class="anim-check-box">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="tile-info">
          <div class="tile-jp">
            <span class="tile-kanji furigana-font">${esc(mainJp)}</span>
            ${subJp ? `<span class="tile-furi furigana-font">${esc(subJp)}</span>` : ''}
          </div>
          <span class="tile-arti">${esc(item.arti)}</span>
        </div>
        <div class="tile-badges">
          ${wajibBadgeHtml}
          ${statusBadgeHtml}
        </div>
      `;

      tile.addEventListener('click', () => {
        const store = getBabStore();
        const key = getItemKey(item);

        if (selectedIds.has(item.id)) {
          selectedIds.delete(item.id);
          tile.classList.remove('is-checked');
        } else {
          selectedIds.add(item.id);
          tile.classList.add('is-checked');
          if (store[key] && store[key].status === 'sudah') {
            delete store[key];
            saveHafalanStore();
            updateHafalanSummary();
          }
        }
        playTone('pop');
        if ($('selectedCountBadge')) {
          $('selectedCountBadge').textContent = `${selectedIds.size} / ${rawChapterVocab.length} Terpilih`;
        }
        const q = (searchInput?.value || '').trim().toLowerCase();
        activeVocab = buildQueueFromSelection(
          rawChapterVocab.filter(v =>
            selectedIds.has(v.id) &&
            (!isWajibOnly || v.wajib) &&
            (!q || v.arti.toLowerCase().includes(q) || v.furigana.toLowerCase().includes(q) || v.kanji.toLowerCase().includes(q))
          )
        );
      });

      frag.appendChild(tile);
    });

    grid.innerHTML = '';
    grid.appendChild(frag);
  }

  $('selectAllBtn')?.addEventListener('click', () => {
    const store = getBabStore();
    rawChapterVocab.forEach(v => {
      selectedIds.add(v.id);
      const k = getItemKey(v);
      if (store[k] && store[k].status === 'sudah') delete store[k];
    });
    saveHafalanStore();
    isWajibOnly = false;
    playTone('pop');
    syncActiveVocab(0);
  });

  $('selectWajibOnlyBtn')?.addEventListener('click', () => {
    const wajibItems = rawChapterVocab.filter(v => v.wajib);
    if (!wajibItems.length) {
      showNotice(`${getJenisCfg().label} Bab ${currentBab} belum memiliki kosakata wajib.`, 3000);
      playTone('wrong');
      return;
    }
    const store = getBabStore();
    wajibItems.forEach(v => {
      const k = getItemKey(v);
      if (store[k] && store[k].status === 'sudah') delete store[k];
    });
    saveHafalanStore();
    selectedIds = new Set(wajibItems.map(v => v.id));
    isWajibOnly = true;
    playTone('pop');
    syncActiveVocab(0);
  });

  $('selectKanjiOnlyBtn')?.addEventListener('click', () => {
    const kanjiItems = rawChapterVocab.filter(v => v.hasKanji);
    if (!kanjiItems.length) {
      showNotice(`${getJenisCfg().label} Bab ${currentBab} tidak memiliki kosakata ber-Kanji.`, 3000);
      return;
    }
    isWajibOnly = false;
    selectedIds = new Set(kanjiItems.map(v => v.id));
    playTone('pop');
    syncActiveVocab(0);
  });

  $('selectKanaOnlyBtn')?.addEventListener('click', () => {
    const kanaItems = rawChapterVocab.filter(v => !v.hasKanji);
    if (!kanaItems.length) {
      showNotice(`Semua kosakata di ${getJenisCfg().label} Bab ${currentBab} mengandung Kanji.`, 3000);
      return;
    }
    isWajibOnly = false;
    selectedIds = new Set(kanaItems.map(v => v.id));
    playTone('pop');
    syncActiveVocab(0);
  });

  $('deselectAllBtn')?.addEventListener('click', () => {
    isWajibOnly = false;
    selectedIds.clear();
    playTone('pop');
    syncActiveVocab(0);
  });

  // ---------- AKSI STATUS HAFALAN (LANGSUNG & BERSIH) ----------
  const btnStatusBelum = $('btnStatusBelum');
  const btnStatusSudah = $('btnStatusSudah');

  function updateStatusButtonsState() {
    const hasCard = activeVocab.length > 0;
    if (btnStatusBelum) btnStatusBelum.disabled = !hasCard;
    if (btnStatusSudah) btnStatusSudah.disabled = !hasCard;
  }

  function markCurrentSudah() {
    if (!activeVocab.length) return;
    const item = activeVocab[Carousel.index];
    if (!item) return;

    const store = getBabStore();
    store[getItemKey(item)] = {
      status: 'sudah',
      updatedAt: Date.now()
    };
    saveHafalanStore();

    selectedIds.delete(item.id);
    playTone('correct');

    activeVocab.splice(Carousel.index, 1);
    Carousel.index = activeVocab.length ? Math.min(Carousel.index, activeVocab.length - 1) : 0;

    if ($('selectedCountBadge')) {
      $('selectedCountBadge').textContent = `${selectedIds.size} / ${rawChapterVocab.length} Terpilih`;
    }
    updateHafalanSummary();
    Carousel.render();
  }

  function markCurrentBelum() {
    if (!activeVocab.length) return;
    const item = activeVocab[Carousel.index];
    if (!item) return;

    const store = getBabStore();
    store[getItemKey(item)] = {
      status: 'belum',
      updatedAt: Date.now()
    };
    saveHafalanStore();

    selectedIds.add(item.id);
    playTone('pop');

    if (activeVocab.length > 1) {
      const [moved] = activeVocab.splice(Carousel.index, 1);
      activeVocab.push(moved);
      if (Carousel.index >= activeVocab.length) Carousel.index = 0;
    }
    Carousel.render();
  }

  btnStatusSudah?.addEventListener('click', markCurrentSudah);
  btnStatusBelum?.addEventListener('click', markCurrentBelum);

  // ---------- FLASHCARD ENGINE ----------
  function buildJapaneseContentHTML(v) {
    if (v.hasKanji) {
      return `
        <span class="c-kanji furigana-font">${esc(v.kanji)}</span>
        <span class="c-furigana-pill furigana-font">${esc(v.furigana)}</span>
      `;
    }
    return `<span class="c-kana-only furigana-font">${esc(v.furigana)}</span>`;
  }

  let wasSwiping = false;

  const Carousel = {
    index: 0,
    activeCardEl: null,

    render() {
      const container = $('carouselContainer');
      if (!container) return;
      const n = activeVocab.length;
      if ($('carouselCounter')) {
        $('carouselCounter').textContent = n ? `${Math.min(this.index + 1, n)} / ${n}` : '0 / 0';
      }
      updateCardVisibilityUI();
      updateStatusButtonsState();

      container.innerHTML = '';

      if (!n) {
        const pool = isWajibOnly ? rawChapterVocab.filter(v => v.wajib) : rawChapterVocab;
        const allDone = pool.length > 0 && pool.every(isItemMastered);
        const card = document.createElement('div');
        card.className = 'chapter-flashcard';
        card.innerHTML = `
          <div class="carousel-card-inner">
            <div class="carousel-face front">
              <div class="face-top-bar"><span class="c-tag">${allDone ? 'Selesai' : 'Info'}</span></div>
              <div class="face-center-content"><span class="c-arti">${allDone ? (isWajibOnly ? 'Semua Kata Wajib Hafal!' : 'Semua Sudah Hafal!') : 'Tidak Ada Kata Aktif'}</span></div>
              <div class="face-bottom-hint">${allDone ? 'Buka "Pilih Kata" untuk mengulang materi lagi' : 'Pilih kata di menu "Pilih Kata" atau matikan filter'}</div>
            </div>
          </div>`;
        container.appendChild(card);
        this.activeCardEl = card;
        return;
      }

      this.index = Math.max(0, Math.min(this.index, n - 1));
      const v = activeVocab[this.index];

      const rec = getItemHafalan(v);
      const wajibBadge = v.wajib ? `<span class="wajib-badge">★ Wajib</span>` : '';
      const srBadge = (rec && rec.status === 'belum')
        ? `<span class="sr-badge">Perlu Diulang</span>`
        : '';

      const frontTag = isReversedCard ? 'Bahasa Jepang' : 'Bahasa Indonesia';
      const backTag = isReversedCard ? 'Bahasa Indonesia' : 'Bahasa Jepang';

      const frontContent = isReversedCard
        ? buildJapaneseContentHTML(v)
        : `<span class="c-arti">${esc(v.arti)}</span>`;

      const backContent = isReversedCard
        ? `<span class="c-arti">${esc(v.arti)}</span>`
        : buildJapaneseContentHTML(v);

      const frontHint = isReversedCard
        ? 'Ketuk kartu untuk melihat arti &rarr;'
        : 'Ketuk kartu untuk melihat bahasa Jepang &rarr;';

      const card = document.createElement('div');
      card.className = `chapter-flashcard ${v.hasKanji ? 'has-kanji' : 'kana-only-card'}`;

      card.innerHTML = `
        <div class="carousel-card-inner">
          <div class="carousel-face front">
            <div class="face-top-bar">
              <div class="face-tags-left">
                <span class="c-tag">${frontTag}</span>
                ${wajibBadge}
                ${srBadge}
              </div>
              <button type="button" class="btn-card-speak" data-speak="${esc(v.furigana)}" title="Dengarkan Bahasa Jepang" aria-label="Dengarkan Bahasa Jepang">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                </svg>
              </button>
            </div>
            <div class="face-center-content">
              ${frontContent}
            </div>
            <div class="face-bottom-hint">${frontHint}</div>
          </div>

          <div class="carousel-face back">
            <div class="face-top-bar">
              <div class="face-tags-left">
                <span class="c-tag">${backTag}</span>
                ${wajibBadge}
                ${srBadge}
              </div>
              <button type="button" class="btn-card-speak" data-speak="${esc(v.furigana)}" title="Dengarkan Pengucapan" aria-label="Dengarkan Pengucapan">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                </svg>
              </button>
            </div>
            <div class="face-center-content">
              ${backContent}
            </div>
            <div class="face-bottom-hint">Ketuk untuk membalik kartu</div>
          </div>
        </div>
      `;

      card.querySelectorAll('.btn-card-speak').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          speakJapanese(btn.dataset.speak);
        });
      });

      card.addEventListener('click', () => {
        if (wasSwiping) return;
        const willFlipToBack = !card.classList.contains('is-flipped');
        card.classList.add('is-flipping');
        card.classList.toggle('is-flipped');
        playTone('flip');
        if (willFlipToBack) speakJapanese(v.furigana);
        setTimeout(() => card.classList.remove('is-flipping'), 420);
      });

      container.appendChild(card);
      this.activeCardEl = card;
    },

    flipCurrent() {
      if (!activeVocab.length || !this.activeCardEl) return;
      this.activeCardEl.click();
    },

    go(dir) {
      if (activeVocab.length <= 1) return;
      this.index = (this.index + dir + activeVocab.length) % activeVocab.length;
      playTone('pop');
      this.render();
    }
  };

  // ---------- SWIPE DETECTOR DI HP & IPAD ----------
  let touchStartX = 0;
  let touchStartY = 0;
  const carouselEl = $('carouselContainer');

  if (carouselEl) {
    carouselEl.addEventListener('touchstart', e => {
      if (e.touches.length !== 1 || activeVocab.length <= 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      wasSwiping = false;
    }, { passive: true });

    carouselEl.addEventListener('touchend', e => {
      if (activeVocab.length <= 1 || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;

      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        wasSwiping = true;
        setTimeout(() => { wasSwiping = false; }, 80);
        if (dx < 0) Carousel.go(1);
        else Carousel.go(-1);
      }
    }, { passive: true });
  }

  // ---------- ZOOM UKURAN TEKS KUIS ----------
  function updateVocabFontSize() {
    document.documentElement.style.setProperty('--vocab-font-size', `${vocabZoomRem}rem`);
  }
  $('btnZoomIn')?.addEventListener('click', () => {
    if (vocabZoomRem < 5.0) { vocabZoomRem = +(vocabZoomRem + 0.3).toFixed(1); updateVocabFontSize(); }
  });
  $('btnZoomOut')?.addEventListener('click', () => {
    if (vocabZoomRem > 2.0) { vocabZoomRem = +(vocabZoomRem - 0.3).toFixed(1); updateVocabFontSize(); }
  });

  $('btnMcSpeak')?.addEventListener('click', () => { if (quizPool[qi]) speakJapanese(quizPool[qi].furigana); });
  $('btnTypingSpeak')?.addEventListener('click', () => { if (quizPool[qi]) speakJapanese(quizPool[qi].furigana); });

  // ---------- NAVIGASI MODE PEMBELAJARAN + TOOLTIP TOUCHSCREEN & MOUSE ----------
  const dockItems = Array.from(document.querySelectorAll('.dock-item'));
  const bottomNav = $('bottomCapsuleNav');
  const mainStage = $('mainStage');
  let dockTipTimer = null;

  function clearDockTips() {
    clearTimeout(dockTipTimer);
    dockItems.forEach(item => item.classList.remove('show-tip'));
  }

  function showDockTip(el, autoHideMs = 0) {
    clearDockTips();
    if (!el) return;
    el.classList.add('show-tip');
    if (autoHideMs > 0) {
      dockTipTimer = setTimeout(() => {
        el.classList.remove('show-tip');
      }, autoHideMs);
    }
  }

  function setMode(newMode) {
    mode = newMode;
    runId++;
    fixedTopbar?.classList.remove('is-compact');
    if (mainStage) mainStage.scrollTop = 0;

    dockItems.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === newMode);
    });

    if ($('mode-carousel')) $('mode-carousel').hidden = (newMode !== 'carousel');
    if ($('mode-list')) $('mode-list').hidden = (newMode !== 'list');
    if ($('mode-result')) $('mode-result').hidden = true;
    if ($('quiz-global-header')) $('quiz-global-header').hidden = (newMode !== 'mc' && newMode !== 'typing');

    if ($('mode-mc')) $('mode-mc').hidden = (newMode !== 'mc');
    if ($('mode-typing')) $('mode-typing').hidden = (newMode !== 'typing');

    if (newMode === 'carousel') {
      Carousel.render();
    } else if (newMode === 'list') {
      renderChecklist();
    } else {
      startQuiz(newMode);
    }
  }

  dockItems.forEach(btn => {
    btn.addEventListener('touchstart', () => {
      showDockTip(btn, 0);
    }, { passive: true });

    btn.addEventListener('touchend', () => {
      showDockTip(btn, 950);
    }, { passive: true });

    btn.addEventListener('touchcancel', clearDockTips, { passive: true });

    btn.addEventListener('click', () => {
      playTone('pop');
      setMode(btn.dataset.mode);
    });
  });

  if (bottomNav) {
    bottomNav.addEventListener('touchmove', (e) => {
      if (!e.touches.length) return;
      const touch = e.touches[0];
      const hoveredEl = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.dock-item');
      if (hoveredEl) showDockTip(hoveredEl, 0);
      else clearDockTips();
    }, { passive: true });
  }

  $('btnBack')?.addEventListener('click', () => {
    if (mode !== 'carousel') {
      setMode('carousel');
    } else {
      playTone('pop');
      navigateWithLoader('../index.html', true, 'Kembali');
    }
  });

  document.querySelector('.logo')?.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    playTone('pop');
    navigateWithLoader(this.getAttribute('href'), false, 'Kembali');
  });

  $('btnAudioToggle')?.addEventListener('click', function () {
    audioOn = !audioOn;
    if (!audioOn) stopSpeech();
    const unmuted = this.querySelector('.icon-unmuted');
    const muted = this.querySelector('.icon-muted');
    if (unmuted) unmuted.style.display = audioOn ? 'block' : 'none';
    if (muted) muted.style.display = audioOn ? 'none' : 'block';
  });

  // ---------- SISTEM KUIS (PROGRES VISUAL + MODE ARTI / KANJI / FURIGANA + OFF FURIGANA) ----------
  function setQuizProgress(completedCount = qi) {
    const fill = $('quizProgressFill');
    if (!fill) return;
    const pct = quizPool.length ? Math.min(100, (completedCount / quizPool.length) * 100) : 0;
    fill.style.width = `${pct}%`;
  }

  function renderMcPrompt(q) {
    const mainEl = $('mcQuestionText');
    const subEl = $('mcQuestionSub');
    if (!mainEl) return;

    if (mcTarget === 'arti') {
      if (q.hasKanji) {
        mainEl.textContent = q.kanji;
        if (subEl) {
          subEl.textContent = isQuizFuriVisible ? q.furigana : '';
          subEl.hidden = !isQuizFuriVisible;
        }
      } else {
        mainEl.textContent = q.furigana;
        if (subEl) {
          subEl.textContent = '';
          subEl.hidden = true;
        }
      }
    } else if (mcTarget === 'kanji') {
      mainEl.textContent = q.arti;
      if (subEl) {
        const showHint = isQuizFuriVisible && q.hasKanji;
        subEl.textContent = showHint ? q.furigana : '';
        subEl.hidden = !showHint;
      }
    } else {
      mainEl.textContent = q.hasKanji ? q.kanji : q.arti;
      if (subEl) {
        subEl.textContent = '';
        subEl.hidden = true;
      }
    }
  }

  function renderTypingPrompt(q) {
    const mainEl = $('typingQuestionText');
    const subEl = $('typingQuestionSub');
    if (!mainEl) return;

    if (q.hasKanji) {
      mainEl.textContent = q.kanji;
      if (subEl) {
        subEl.textContent = isQuizFuriVisible ? q.furigana : '';
        subEl.hidden = !isQuizFuriVisible;
      }
    } else {
      mainEl.textContent = q.furigana;
      if (subEl) {
        subEl.textContent = '';
        subEl.hidden = true;
      }
    }
  }

  function getMcOptionLabel(item) {
    if (mcTarget === 'kanji') return item.kanji;
    if (mcTarget === 'furigana') return item.furigana;
    return item.arti;
  }

  function startQuiz(type) {
    if (activeVocab.length < 4) {
      showNotice('Minimal 4 kosakata terpilih diperlukan untuk latihan kuis.', 4000);
      setMode('carousel');
      return;
    }

    quizPool = shuffle(activeVocab);
    qi = 0;
    qScore = 0;
    answered = false;

    updateQuizFuriUI();
    setQuizProgress(0);

    if (type === 'mc') runMC();
    else if (type === 'typing') runTyping();
  }

  function showResult(score, total) {
    runId++;
    setQuizProgress(total);
    if ($('mode-mc')) $('mode-mc').hidden = true;
    if ($('mode-typing')) $('mode-typing').hidden = true;
    if ($('mode-result')) $('mode-result').hidden = false;

    if ($('resultScore')) $('resultScore').textContent = `Skor: ${score} / ${total}`;
    const pct = total ? Math.round((score / total) * 100) : 0;
    if ($('resultRing')) $('resultRing').style.setProperty('--pct', pct);
    if ($('resultPct')) $('resultPct').textContent = pct + '%';

    playTone('win');
  }

  function runMC() {
    if (qi >= quizPool.length) {
      return showResult(qScore, quizPool.length);
    }

    setQuizProgress(qi);
    answered = false;
    const q = quizPool[qi];
    renderMcPrompt(q);

    if ($('mcFeedback')) {
      $('mcFeedback').textContent = '';
      $('mcFeedback').className = 'feedback-text';
    }
    if ($('btnMcNext')) $('btnMcNext').disabled = true;

    const correctLabel = getMcOptionLabel(q);
    const seenLabels = new Set([correctLabel]);
    const wrongs = [];

    for (const candidate of shuffle(rawChapterVocab)) {
      if (wrongs.length >= 3) break;
      if (candidate.id === q.id) continue;
      const label = getMcOptionLabel(candidate);
      if (!label || seenLabels.has(label)) continue;
      seenLabels.add(label);
      wrongs.push(candidate);
    }

    const optionsBox = $('mcOptions');
    if (!optionsBox) return;
    optionsBox.innerHTML = '';

    const isJapaneseOption = mcTarget === 'kanji' || mcTarget === 'furigana';
    const frag = document.createDocumentFragment();

    shuffle([q, ...wrongs]).forEach((item, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-mc-option${isJapaneseOption ? ' furigana-font' : ''}`;
      btn.dataset.key = ['A', 'B', 'C', 'D'][i];
      btn.dataset.id = item.id;
      btn.textContent = getMcOptionLabel(item);

      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;

        optionsBox.querySelectorAll('.btn-mc-option').forEach(b => {
          b.disabled = true;
          if (b.dataset.id === String(q.id)) b.classList.add('correct');
        });

        if (item.id === q.id) {
          qScore++;
          if ($('mcFeedback')) {
            $('mcFeedback').textContent = `✓ Benar! (${q.furigana} = ${q.arti})`;
            $('mcFeedback').classList.add('correct');
          }
          playTone('correct');
          speakJapanese(q.furigana);
        } else {
          btn.classList.add('wrong');
          if ($('mcFeedback')) {
            $('mcFeedback').textContent = `✕ Jawaban: ${correctLabel}`;
            $('mcFeedback').classList.add('wrong');
          }
          playTone('wrong');
        }

        setQuizProgress(qi + 1);
        if ($('btnMcNext')) {
          $('btnMcNext').disabled = false;
          $('btnMcNext').focus();
        }
      });

      frag.appendChild(btn);
    });
    optionsBox.appendChild(frag);
  }

  $('btnMcNext')?.addEventListener('click', () => {
    qi++;
    runMC();
  });

  const normalize = s => s.toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();

  function runTyping() {
    if (qi >= quizPool.length) {
      return showResult(qScore, quizPool.length);
    }

    setQuizProgress(qi);
    answered = false;
    const q = quizPool[qi];
    renderTypingPrompt(q);

    if ($('typingFeedback')) {
      $('typingFeedback').textContent = '';
      $('typingFeedback').className = 'feedback-text';
    }

    const input = $('typingInput');
    if (!input) return;
    input.value = '';
    input.className = 'input-typing-field';
    input.disabled = false;

    if ($('btnTypingCheck')) $('btnTypingCheck').disabled = false;
    if ($('btnTypingNext')) $('btnTypingNext').disabled = true;

    setTimeout(() => input.focus(), 60);
  }

  function checkTyping() {
    if (answered) return;
    const input = $('typingInput');
    if (!input) return;
    const answer = normalize(input.value);
    if (!answer) return;

    answered = true;
    input.disabled = true;
    if ($('btnTypingCheck')) $('btnTypingCheck').disabled = true;

    const q = quizPool[qi];
    const accepted = [
      normalize(q.arti),
      normalize(q.furigana),
      ...q.arti.split(/[\/,]/).map(normalize),
      ...q.furigana.split(/[\/,]/).map(normalize)
    ].filter(Boolean);

    if (accepted.includes(answer)) {
      qScore++;
      input.classList.add('correct');
      if ($('typingFeedback')) {
        $('typingFeedback').textContent = `✓ Benar! (${q.furigana} — ${q.arti})`;
        $('typingFeedback').classList.add('correct');
      }
      playTone('correct');
      speakJapanese(q.furigana);
    } else {
      input.classList.add('wrong');
      if ($('typingFeedback')) {
        $('typingFeedback').textContent = `Jawaban: ${q.arti} (${q.furigana})`;
        $('typingFeedback').classList.add('wrong');
      }
      playTone('wrong');
    }

    setQuizProgress(qi + 1);
    if ($('btnTypingNext')) {
      $('btnTypingNext').disabled = false;
      $('btnTypingNext').focus();
    }
  }

  $('btnTypingCheck')?.addEventListener('click', checkTyping);
  $('typingInput')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') checkTyping();
  });
  $('btnTypingNext')?.addEventListener('click', () => {
    qi++;
    runTyping();
  });

  $('btnRetryQuiz')?.addEventListener('click', () => setMode(mode));
  $('btnResultCards')?.addEventListener('click', () => setMode('carousel'));

  // Pintasan Keyboard Desktop / iPad Keyboard
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeKaigoDropdown();
      closeModal();
      return;
    }
    if (chapterModal && chapterModal.classList.contains('open')) return;
    if (e.target.matches('input, textarea, select') || e.target.isContentEditable) return;

    if (e.code === 'KeyJ' && mode === 'carousel') {
      e.preventDefault();
      toggleKanjiVisibility();
    } else if (e.code === 'KeyF') {
      e.preventDefault();
      if (mode === 'carousel') toggleFuriVisibility();
      else if (mode === 'mc' || mode === 'typing') toggleQuizFuri();
    } else if (mode === 'carousel') {
      if (e.code === 'KeyB') {
        e.preventDefault();
        markCurrentBelum();
      } else if (e.code === 'KeyK') {
        e.preventDefault();
        markCurrentSudah();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        Carousel.go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        Carousel.go(-1);
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleShuffleCards();
      } else if (e.key === ' ') {
        e.preventDefault();
        Carousel.flipCurrent();
      }
    } else if (mode === 'mc' && /^[1-4]$/.test(e.key)) {
      const opts = document.querySelectorAll('#mcOptions .btn-mc-option');
      const b = opts[+e.key - 1];
      if (b && !b.disabled) b.click();
    }
  });

  // ---------- PEMUATAN DATA JSON KAIGO ----------
  function parseBracketedJapanese(str) {
    const match = str.match(/^(.+?)[（(\[](.+?)[）)\]]$/);
    if (match) {
      return { kanji: match[1].trim(), furigana: match[2].trim() };
    }
    return null;
  }

  function normalizeData(raw) {
    const list = Array.isArray(raw) ? raw : Object.values(raw || {}).find(Array.isArray);
    if (!list) throw new Error('Format JSON harus berupa array kosakata');
    const pick = (o, keys) => {
      for (const k of keys) {
        if (o[k] != null && String(o[k]).trim() !== '') return String(o[k]).trim();
      }
      return '';
    };

    return list
      .filter(o => o && typeof o === 'object')
      .map(o => {
        let rawKanji = pick(o, ['kanji', 'tulisan', 'jp_kanji']);
        let rawFuri = pick(o, ['furigana', 'hiragana', 'kana', 'bacaan', 'cara_baca', 'jepang', 'kata', 'word']);
        const arti = pick(o, ['arti', 'indonesia', 'meaning', 'terjemahan']);

        if (!rawKanji && rawFuri) {
          const parsed = parseBracketedJapanese(rawFuri);
          if (parsed) {
            rawKanji = parsed.kanji;
            rawFuri = parsed.furigana;
          } else if (KANJI_REGEX.test(rawFuri)) {
            rawKanji = rawFuri;
          }
        }

        const furigana = rawFuri || rawKanji;
        const kanji = rawKanji || furigana;
        const hasKanji = KANJI_REGEX.test(kanji);
        const wajib = o.wajib === true || o.wajib === 1 || String(o.wajib || '').toLowerCase() === 'true';

        return { kanji, furigana, arti, hasKanji, wajib };
      })
      .filter(v => v.furigana && v.arti)
      .map((v, idx) => ({ ...v, id: idx }));
  }

  const EMERGENCY_DATA = [
    { kanji: '介護', furigana: 'かいご', arti: 'Perawatan Lansia (Kaigo)', wajib: true },
    { kanji: '利用者', furigana: 'りようしゃ', arti: 'Pengguna Layanan / Lansia', wajib: true },
    { kanji: '車椅子', furigana: 'くるまいす', arti: 'Kursi Roda', wajib: true },
    { kanji: '食事介助', furigana: 'しょくじかいじょ', arti: 'Bantuan Makan', wajib: true },
    { kanji: '入浴', furigana: 'にゅうよく', arti: 'Mandi / Berendam', wajib: false },
    { kanji: '移乗', furigana: 'いじょう', arti: 'Memindahkan Posisi', wajib: false }
  ].map((v, idx) => ({
    ...v,
    hasKanji: KANJI_REGEX.test(v.kanji),
    id: idx
  }));

  async function changeChapter(babNum, jenis = currentJenis) {
    const nextJenis = KAIGO_CONFIG[jenis] ? jenis : 'biru';
    const jenisChanged = nextJenis !== currentJenis;
    currentJenis = nextJenis;

    const currentLoad = ++loadId;
    const cfg = getJenisCfg(currentJenis);

    // Deteksi jumlah file JSON yang benar-benar ada di folder jenis ini
    await ensureChaptersDetected(currentJenis);
    if (currentLoad !== loadId) return;

    const parsedBab = parseInt(babNum, 10);
    currentBab = (parsedBab >= 1 && parsedBab <= cfg.totalChapters) ? parsedBab : 1;

    updateKaigoJenisUI();
    if (jenisChanged || gridButtons.length !== cfg.totalChapters) {
      renderModalChapters();
    } else {
      updateChapterUI();
    }

    const fileUrl = DATA_PATH(currentJenis, currentBab);
    let failMsg = '';

    try {
      const res = await fetch(fileUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`File ${fileUrl} belum tersedia`);
      const data = normalizeData(await res.json());
      if (currentLoad !== loadId) return;
      rawChapterVocab = data;
    } catch (e) {
      if (currentLoad !== loadId) return;
      rawChapterVocab = EMERGENCY_DATA;
      failMsg = `${cfg.label} Bab ${currentBab} (${cfg.filePrefix}${currentBab}.json) belum ditemukan, menampilkan kosakata contoh.`;
    }

    if (failMsg) showNotice(failMsg, 3500);
    else hideNotice();

    if (isWajibOnly && !rawChapterVocab.some(v => v.wajib)) {
      isWajibOnly = false;
    }

    try {
      localStorage.setItem(SAVE_JENIS_KEY, currentJenis);
      localStorage.setItem(SAVE_BAB_KEY, currentBab);
      const url = new URL(location.href);
      url.searchParams.set('jenis', currentJenis);
      url.searchParams.set('bab', currentBab);
      history.replaceState(null, '', url);
    } catch (e) {}

    selectedIds = new Set(
      rawChapterVocab
        .filter(v => !isItemMastered(v))
        .map(v => v.id)
    );
    syncActiveVocab(0);
  }

  const validJenis = v => {
    const s = String(v || '').toLowerCase().trim();
    return KAIGO_CONFIG[s] ? s : null;
  };

  const params = new URLSearchParams(location.search);
  let savedJenis = null;
  let savedBab = null;
  try {
    savedJenis = localStorage.getItem(SAVE_JENIS_KEY);
    savedBab = localStorage.getItem(SAVE_BAB_KEY);
  } catch (e) {}

  const initialJenis = validJenis(params.get('jenis')) || validJenis(savedJenis) || 'biru';
  const initialBab = parseInt(params.get('bab') || savedBab || '1', 10) || 1;

  if (loaderText) {
    loaderText.textContent = `Menyiapkan ${getJenisCfg(initialJenis).label}`;
  }

  const minDelay = new Promise(resolve => setTimeout(resolve, LOADER_ENTRY_DURATION));
  Promise.all([changeChapter(initialBab, initialJenis), minDelay]).then(() => {
    hideLoader(false);
  });
});