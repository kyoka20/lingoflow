import React, { useEffect, useState } from 'react';
import {
  FEATURED_INSIGHT_CHARS,
  HANZI_INSIGHTS,
  getHanziInsight,
} from '../data/hanziInsights';
import { CloseIcon, HistoryIcon, SpeakerIcon } from './Icons';
import { speakAI } from '../utils/aiVoice';
import { playTap } from '../utils/sfx';

const HISTORY_KEY = 'lingoflow_hanzi_history_v1';

function loadHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
    }
  } catch {
    // ignore
  }
  return ['家', '大', '人'];
}

function saveHistory(list: string[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 14)));
  } catch {
    // ignore
  }
}

interface HanziInsightModalProps {
  open: boolean;
  initialChars: string[];
  fallbackPinyin?: string;
  fallbackMeaning?: string;
  onClose: () => void;
}

export const HanziInsightModal: React.FC<HanziInsightModalProps> = ({
  open,
  initialChars,
  fallbackPinyin,
  fallbackMeaning,
  onClose,
}) => {
  const [activeChar, setActiveChar] = useState<string>(initialChars[0] || '家');
  const [history, setHistory] = useState<string[]>(loadHistory);
  const [showHistoryTab, setShowHistoryTab] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;
    const first = initialChars[0] || '家';
    setActiveChar(first);
    setShowHistoryTab(false);
    setHistory((prev) => {
      const next = [first, ...prev.filter((c) => c !== first)].slice(0, 14);
      saveHistory(next);
      return next;
    });
  }, [open, initialChars]);

  if (!open) return null;

  const isInitial = initialChars.includes(activeChar);
  const insight = getHanziInsight(
    activeChar,
    isInitial ? fallbackPinyin : undefined,
    isInitial ? fallbackMeaning : undefined
  );

  const openChar = (ch: string) => {
    playTap();
    setActiveChar(ch);
    setShowHistoryTab(false);
    speakAI(ch, 'zh-CN', 'zh-CN', false);
    setHistory((prev) => {
      const next = [ch, ...prev.filter((c) => c !== ch)].slice(0, 14);
      saveHistory(next);
      return next;
    });
  };

  return (
    <div className="insight-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Bedah Makna Hanzi">
      <div className="insight-modal" onClick={(e) => e.stopPropagation()}>
        <div className="insight-top">
          <div className="insight-tabs">
            {initialChars.map((ch) => (
              <button
                key={ch}
                type="button"
                className={`insight-char-tab ${!showHistoryTab && activeChar === ch ? 'active' : ''}`}
                onClick={() => openChar(ch)}
              >
                {ch}
              </button>
            ))}
            <button
              type="button"
              className={`insight-hist-btn ${showHistoryTab ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setShowHistoryTab((v) => !v);
              }}
              aria-label="History Hanzi"
            >
              <HistoryIcon size={14} />
              <span>History</span>
            </button>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup">
            <CloseIcon size={18} />
          </button>
        </div>

        {showHistoryTab ? (
          <div className="insight-history-body">
            <div className="insight-section-label">Terakhir Dilihat</div>
            <div className="insight-chip-grid">
              {history.map((ch) => {
                const info = HANZI_INSIGHTS[ch];
                return (
                  <button
                    key={ch}
                    type="button"
                    className={`similar-chip ${activeChar === ch ? 'active' : ''}`}
                    onClick={() => openChar(ch)}
                  >
                    <span className="sim-glyph">{ch}</span>
                    <span className="sim-meta">
                      <strong>{info?.pinyin || ''}</strong>
                      <span>{info?.meaning || 'Lihat makna'}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="insight-section-label">Contoh Populer</div>
            <div className="insight-chip-grid">
              {FEATURED_INSIGHT_CHARS.filter((c) => !history.includes(c)).map((ch) => {
                const info = HANZI_INSIGHTS[ch];
                return (
                  <button
                    key={ch}
                    type="button"
                    className="similar-chip"
                    onClick={() => openChar(ch)}
                  >
                    <span className="sim-glyph">{ch}</span>
                    <span className="sim-meta">
                      <strong>{info.pinyin}</strong>
                      <span>{info.meaning}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="insight-body">
            {/* Hero character + pronunciation */}
            <div className="insight-hero">
              <div className="insight-glyph">{insight.char}</div>
              <div className="insight-hero-info">
                <div className="insight-pinyin">{insight.pinyin}</div>
                <div className="insight-meaning">{insight.meaning}</div>
              </div>
              <button
                type="button"
                className="audio-btn primary"
                onClick={() => speakAI(insight.char, 'zh-CN', 'zh-CN', false)}
                aria-label="Putar suara"
              >
                <SpeakerIcon size={17} />
              </button>
            </div>

            {/* Component Formula */}
            <div className="insight-formula">
              {insight.parts.map((p, idx) => (
                <React.Fragment key={`${p.glyph}-${idx}`}>
                  {idx > 0 && <span className="formula-plus">+</span>}
                  <div className="formula-part">
                    <span className="formula-glyph">{p.glyph}</span>
                    <span className="formula-label">{p.label}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* Concise Meaning Logic */}
            <div className="insight-logic">{insight.logic}</div>

            {/* Similar / Look-Alike Hanzi */}
            {insight.similar.length > 0 && (
              <div className="insight-similar">
                <div className="insight-section-label">Mirip & Pembedanya</div>
                <div className="insight-chip-grid">
                  {insight.similar.map((sim) => (
                    <button
                      key={sim.char}
                      type="button"
                      className="similar-chip"
                      onClick={() => openChar(sim.char)}
                    >
                      <span className="sim-glyph">{sim.char}</span>
                      <span className="sim-meta">
                        <strong>
                          {sim.pinyin} · {sim.meaning}
                        </strong>
                        <span>{sim.diff}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
