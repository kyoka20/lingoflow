import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MandarinTranslation,
  getCachedTranslation,
  translateIndoLocal,
  translateIndoToMandarin,
} from '../utils/indoToMandarin';
import { isHanziChar } from './StrokeAnimator';
import { speakAI, stopSpeaking, subscribeSpeaking } from '../utils/aiVoice';
import { playTap } from '../utils/sfx';
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  SlowSpeakerIcon,
  SpeakerIcon,
} from './Icons';

interface FreestyleComposerProps {
  onPracticeHanzi: (char: string, pinyin: string, meaning: string) => void;
  onTranslationChange?: (result: MandarinTranslation | null) => void;
}

const SAMPLE_PROMPTS = [
  'Halo, apa kabar?',
  'Saya mau makan nasi goreng',
  'Terima kasih banyak',
];

function getHanziSizeClass(text: string): string {
  const len = Array.from(text.trim()).length;
  if (len <= 6) return 'fs-hanzi-xl';
  if (len <= 16) return 'fs-hanzi-lg';
  if (len <= 34) return 'fs-hanzi-md';
  return 'fs-hanzi-sm';
}

export const FreestyleComposer: React.FC<FreestyleComposerProps> = ({
  onPracticeHanzi,
  onTranslationChange,
}) => {
  const [text, setText] = useState<string>('');
  const [translation, setTranslation] = useState<MandarinTranslation | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => textareaRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(t);
      stopSpeaking();
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return subscribeSpeaking(setIsSpeaking);
  }, []);

  // Auto-grow textarea height smoothly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [text]);

  // Debounced live translation with instant cache/local preview
  useEffect(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      setTranslation(null);
      setLoading(false);
      return;
    }

    const cached = getCachedTranslation(trimmed);
    if (cached) {
      setTranslation(cached);
      setLoading(false);
      return;
    }

    // Show instant local fallback while waiting for debounced live translation
    const localPreview = translateIndoLocal(trimmed);
    if (localPreview) {
      setTranslation(localPreview);
    }

    const controller = new AbortController();
    setLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await translateIndoToMandarin(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setTranslation(res);
          setLoading(false);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  useEffect(() => {
    onTranslationChange?.(translation);
  }, [translation, onTranslationChange]);

  const charMap = useMemo(() => {
    const map = new Map<string, { pinyin?: string; meaning?: string }>();
    if (!translation) return map;
    for (const c of translation.chars) {
      map.set(c.char, { pinyin: c.pinyin, meaning: c.meaning });
    }
    return map;
  }, [translation]);

  const handleCopy = async () => {
    if (!translation) return;
    playTap();
    const payload = `${translation.hanzi}\n${translation.pinyin}`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleClear = () => {
    playTap();
    stopSpeaking();
    setText('');
    setTranslation(null);
    textareaRef.current?.focus();
  };

  const hasText = text.trim().length > 0;
  const hanziSizeClass = translation ? getHanziSizeClass(translation.hanzi) : 'fs-hanzi-xl';

  return (
    <section className="freestyle-stage" aria-label="Ketik Freestyle Indonesia ke Mandarin">
      <div className="freestyle-card">
        {/* Top: Live Pinyin + Hanzi Output */}
        <div className={`freestyle-output ${hasText ? 'has-content' : ''}`}>
          <div className="freestyle-output-bar">
            <span className="freestyle-lang-tag">
              <span>中文</span>
              {loading && <span className="freestyle-loading-dot" aria-label="Menerjemahkan…" />}
              {!loading && translation?.engine === 'local' && (
                <span className="freestyle-offline-tag">Lokal</span>
              )}
            </span>

            {translation && (
              <div className="freestyle-actions">
                <button
                  type="button"
                  className={`freestyle-action-btn ${isSpeaking ? 'active' : ''}`}
                  onClick={() => {
                    playTap();
                    speakAI(translation.hanzi, 'zh-CN', 'zh-CN', false);
                  }}
                  aria-label="Dengarkan pelafalan Mandarin"
                  title="Dengarkan"
                >
                  <SpeakerIcon size={16} active={isSpeaking} />
                </button>
                <button
                  type="button"
                  className="freestyle-action-btn"
                  onClick={() => {
                    playTap();
                    speakAI(translation.hanzi, 'zh-CN', 'zh-CN', true);
                  }}
                  aria-label="Dengarkan pelafalan lambat"
                  title="Lambat"
                >
                  <SlowSpeakerIcon size={15} />
                </button>
                <button
                  type="button"
                  className={`freestyle-action-btn ${copied ? 'copied' : ''}`}
                  onClick={handleCopy}
                  aria-label="Salin Hanzi dan Pinyin"
                  title={copied ? 'Tersalin' : 'Salin'}
                >
                  {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                </button>
              </div>
            )}
          </div>

          {translation ? (
            <div className="freestyle-result">
              <div className="freestyle-pinyin">{translation.pinyin}</div>
              <div className={`freestyle-hanzi ${hanziSizeClass}`}>
                {Array.from(translation.hanzi).map((ch, idx) => {
                  if (!isHanziChar(ch)) {
                    return <span key={`${idx}-${ch}`}>{ch}</span>;
                  }
                  const info = charMap.get(ch);
                  const tip = info?.pinyin
                    ? `${ch} (${info.pinyin})${info.meaning ? ` · ${info.meaning}` : ''} — Klik untuk latihan tulis`
                    : `${ch} — Klik untuk latihan tulis`;
                  return (
                    <button
                      key={`${idx}-${ch}`}
                      type="button"
                      className="freestyle-hanzi-char"
                      title={tip}
                      onClick={() => {
                        playTap();
                        onPracticeHanzi(
                          ch,
                          info?.pinyin || '',
                          info?.meaning || translation.source
                        );
                      }}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="freestyle-placeholder">
              <span className="freestyle-placeholder-pinyin">
                {loading ? 'menerjemahkan…' : 'pīnyīn'}
              </span>
              <span className="freestyle-placeholder-hanzi">汉字</span>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="freestyle-divider" />

        {/* Bottom: Minimal Freestyle Indonesian Input */}
        <div className="freestyle-input-wrap">
          <textarea
            ref={textareaRef}
            className="freestyle-textarea"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ketik bebas bahasa Indonesia…"
            aria-label="Ketik bahasa Indonesia"
            autoComplete="off"
            spellCheck={false}
          />
          <div className="freestyle-input-footer">
            <span className="freestyle-hint">
              ID → 中文{translation && translation.chars.length > 0 ? ' · Klik Hanzi untuk latihan tulis' : ''}
            </span>
            {hasText && (
              <button
                type="button"
                className="freestyle-clear-btn"
                onClick={handleClear}
                aria-label="Hapus teks"
                title="Hapus"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {!hasText && (
        <div className="freestyle-samples" aria-label="Contoh cepat">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              className="freestyle-sample-chip"
              onClick={() => {
                playTap();
                setText(sample);
                textareaRef.current?.focus();
              }}
            >
              {sample}
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
