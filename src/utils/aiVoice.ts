// Reliable 3-Tier AI Voice Pronunciation Engine
// Tier 1: Youdao Neural DictVoice (audio/mpeg, no ORB block, authentic Mandarin/English/JP/KR)
// Tier 2: Baidu Neural TTS backup (audio/mpeg, no ORB block)
// Tier 3: Browser Web Speech API (with Chromium cancel/resume fix) for offline mode

type SpeakingListener = (isSpeaking: boolean) => void;

const listeners = new Set<SpeakingListener>();
let currentAudio: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let speaking = false;
let playSeq = 0;

function notify(state: boolean) {
  speaking = state;
  listeners.forEach((fn) => fn(state));
}

export function subscribeSpeaking(fn: SpeakingListener): () => void {
  listeners.add(fn);
  fn(speaking);
  return () => listeners.delete(fn);
}

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length > 0) cachedVoices = v;
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

function scoreVoice(voice: SpeechSynthesisVoice, langCode: string): number {
  const targetPrefix = langCode.toLowerCase().split('-')[0];
  const vLang = voice.lang.toLowerCase();
  if (!vLang.startsWith(targetPrefix)) return -1;

  let score = vLang === langCode.toLowerCase() ? 30 : 15;
  const name = voice.name.toLowerCase();
  if (name.includes('natural') || name.includes('neural')) score += 50;
  if (name.includes('online') || name.includes('google')) score += 35;
  if (
    name.includes('xiaoxiao') ||
    name.includes('yunxi') ||
    name.includes('tingting') ||
    name.includes('samantha') ||
    name.includes('aria')
  ) {
    score += 25;
  }
  return score;
}

function pickBestVoice(langCode: string): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v, langCode);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function buildAudioUrls(text: string, langCode: string, slow: boolean): string[] {
  const enc = encodeURIComponent(text);
  const prefix = langCode.toLowerCase().split('-')[0];
  const urls: string[] = [];

  if (prefix === 'zh') {
    urls.push(`https://dict.youdao.com/dictvoice?audio=${enc}&le=zh`);
    urls.push(`https://fanyi.baidu.com/gettts?lan=zh&text=${enc}&spd=${slow ? 3 : 5}&source=web`);
  } else if (prefix === 'en') {
    urls.push(`https://dict.youdao.com/dictvoice?audio=${enc}&type=2`);
    urls.push(`https://fanyi.baidu.com/gettts?lan=en&text=${enc}&spd=${slow ? 2 : 4}&source=web`);
  } else if (prefix === 'ja') {
    urls.push(`https://dict.youdao.com/dictvoice?audio=${enc}&le=jap`);
    urls.push(`https://fanyi.baidu.com/gettts?lan=jp&text=${enc}&spd=${slow ? 3 : 5}&source=web`);
  } else if (prefix === 'ko') {
    urls.push(`https://dict.youdao.com/dictvoice?audio=${enc}&le=ko`);
    urls.push(`https://fanyi.baidu.com/gettts?lan=kor&text=${enc}&spd=${slow ? 3 : 5}&source=web`);
  }
  return urls;
}

export function stopSpeaking() {
  playSeq++;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.src = '';
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
  notify(false);
}

function speakWithWebSpeech(text: string, langCode: string, slow: boolean, seq: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    notify(false);
    return;
  }

  const synth = window.speechSynthesis;
  const needsCancel = synth.speaking || synth.pending;
  if (needsCancel) synth.cancel();

  const run = () => {
    if (seq !== playSeq) return;
    if (synth.paused) synth.resume();

    const utter = new SpeechSynthesisUtterance(text);
    const best = pickBestVoice(langCode);
    if (best) {
      utter.voice = best;
      utter.lang = best.lang;
    } else {
      utter.lang = langCode;
    }
    utter.rate = slow ? 0.65 : 0.95;
    utter.pitch = 1.0;

    utter.onstart = () => {
      if (seq === playSeq) notify(true);
    };
    utter.onend = () => {
      if (seq === playSeq) notify(false);
    };
    utter.onerror = () => {
      if (seq === playSeq) notify(false);
    };

    synth.speak(utter);
  };

  // Chromium bug workaround: delay slightly after cancel()
  if (needsCancel) {
    window.setTimeout(run, 60);
  } else {
    run();
  }
}

function tryPlayAudioUrl(
  urls: string[],
  idx: number,
  text: string,
  langCode: string,
  slow: boolean,
  seq: number
) {
  if (seq !== playSeq) return;
  if (idx >= urls.length) {
    speakWithWebSpeech(text, langCode, slow, seq);
    return;
  }

  const audio = new Audio(urls[idx]);
  audio.preload = 'auto';
  // For Youdao URLs apply playbackRate; Baidu already adjusts speed via spd param
  if (urls[idx].includes('youdao.com')) {
    audio.playbackRate = slow ? 0.68 : 1.0;
  }

  currentAudio = audio;
  let settled = false;

  const fallbackNext = () => {
    if (settled || seq !== playSeq) return;
    settled = true;
    if (currentAudio === audio) currentAudio = null;
    tryPlayAudioUrl(urls, idx + 1, text, langCode, slow, seq);
  };

  audio.onplaying = () => {
    if (seq === playSeq) notify(true);
  };

  audio.onended = () => {
    if (settled) return;
    settled = true;
    if (currentAudio === audio) currentAudio = null;
    if (seq === playSeq) notify(false);
  };

  audio.onerror = fallbackNext;

  const playPromise = audio.play();
  if (playPromise) {
    playPromise.catch((err: unknown) => {
      if (seq !== playSeq) return;
      const name = err instanceof Error ? err.name : '';
      // Autoplay blocked before first user gesture — stay silent cleanly until user taps button
      if (name === 'NotAllowedError') {
        settled = true;
        if (currentAudio === audio) currentAudio = null;
        notify(false);
        return;
      }
      fallbackNext();
    });
  }
}

export function speakAI(text: string, langCode: string, _ttsCode: string, slow = false) {
  stopSpeaking();
  if (!text.trim()) return;

  const seq = playSeq;
  const urls = buildAudioUrls(text, langCode, slow);
  if (urls.length > 0 && navigator.onLine !== false) {
    notify(true);
    tryPlayAudioUrl(urls, 0, text, langCode, slow, seq);
  } else {
    speakWithWebSpeech(text, langCode, slow, seq);
  }
}

// Optional Web Speech Recognition for live pronunciation practice
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function listenPronunciation(
  langCode: string,
  onTranscript: (text: string) => void,
  onEnd: () => void
): () => void {
  const w = window as unknown as Record<string, new () => SpeechRecognitionLike>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    onEnd();
    return () => {};
  }
  const rec = new Ctor();
  rec.lang = langCode;
  rec.interimResults = false;
  rec.maxAlternatives = 3;
  rec.onresult = (e) => {
    const res = e.results?.[0]?.[0]?.transcript || '';
    if (res) onTranscript(res);
  };
  rec.onerror = () => onEnd();
  rec.onend = () => onEnd();
  try {
    rec.start();
  } catch {
    onEnd();
  }
  return () => {
    try {
      rec.stop();
    } catch {
      // ignore
    }
  };
}
