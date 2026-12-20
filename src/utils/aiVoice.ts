// Multi-tier AI Voice Pronunciation Engine
// Automatically selects the highest-quality Neural/Natural Web Speech voice for each language.

type SpeakingListener = (isSpeaking: boolean) => void;

const listeners = new Set<SpeakingListener>();
let cachedVoices: SpeechSynthesisVoice[] = [];
let speaking = false;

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

  // Prioritize modern neural / AI natural voices
  if (name.includes('natural')) score += 50;
  if (name.includes('online')) score += 40;
  if (name.includes('google')) score += 35;
  if (name.includes('neural')) score += 45;
  if (name.includes('microsoft')) score += 20;
  if (
    name.includes('xiaoxiao') ||
    name.includes('yunxi') ||
    name.includes('tingting') ||
    name.includes('yaoyao') ||
    name.includes('普通话') ||
    name.includes('kyoko') ||
    name.includes('yuna') ||
    name.includes('samantha') ||
    name.includes('aria') ||
    name.includes('nanami') ||
    name.includes('sunhi')
  ) {
    score += 25;
  }
  if (!voice.localService) score += 10;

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

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  notify(false);
}

export function speakAI(text: string, langCode: string, _ttsCode: string, slow = false) {
  stopSpeaking();
  if (!text.trim()) return;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const bestVoice = pickBestVoice(langCode);
  const utter = new SpeechSynthesisUtterance(text);
  if (bestVoice) {
    utter.voice = bestVoice;
    utter.lang = bestVoice.lang;
  } else {
    utter.lang = langCode;
  }
  utter.rate = slow ? 0.65 : 0.96;
  utter.pitch = 1.0;

  utter.onstart = () => notify(true);
  utter.onend = () => notify(false);
  utter.onerror = () => notify(false);

  notify(true);
  window.speechSynthesis.speak(utter);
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
