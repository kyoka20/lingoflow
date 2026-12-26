import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Course, Question, Stroke } from '../types';
import { GLYPH_READINGS } from '../data/curriculum';
import { HANZI_DICT } from '../data/hanziDict';
import { HANZI_INSIGHTS } from '../data/hanziInsights';
import { WritingCanvas, WritingGridMode } from './WritingCanvas';
import { StrokeAnimator, isHanziChar } from './StrokeAnimator';
import { HanziInsightModal } from './HanziInsightModal';
import { LightbulbIcon, MicIcon, PlayStrokeIcon, SlowSpeakerIcon, SpeakerIcon } from './Icons';
import {
  isSpeechRecognitionSupported,
  listenPronunciation,
  speakAI,
  stopSpeaking,
  subscribeSpeaking,
} from '../utils/aiVoice';
import { evaluateWriting } from '../utils/strokeEvaluator';
import { playCorrect, playTap, playWrong } from '../utils/sfx';

interface LessonStageProps {
  course: Course;
  question: Question;
  onResult: (passed: boolean, score: number) => void;
  onNext: () => void;
}

const GRID_MODE_KEY = 'lingoflow_grid_mode';

function loadGridMode(): WritingGridMode {
  try {
    const raw = Number(localStorage.getItem(GRID_MODE_KEY));
    if (raw === 1 || raw === 6 || raw === 9) return raw;
  } catch {
    // ignore
  }
  return 6; // Default 6x Tianzige muscle-memory drill (2 rows x 3 cols)
}

type TargetSizeClass = 'target-xl' | 'target-lg' | 'target-md' | 'target-sm';

function getTargetSizeClass(text: string): TargetSizeClass {
  const trimmed = text.trim();
  const len = Array.from(trimmed).length;
  const hasSpaces = /\s/.test(trimmed);
  if (!hasSpaces && len <= 2) return 'target-xl';
  if (len <= 10) return 'target-lg';
  if (len <= 28) return 'target-md';
  return 'target-sm';
}

function getHanziShortMeta(ch: string): { pinyin: string; meaning: string } | null {
  const insight = HANZI_INSIGHTS[ch];
  if (insight) {
    return { pinyin: insight.pinyin, meaning: insight.meaning.split('/')[0].trim() };
  }
  const dict = HANZI_DICT[ch];
  if (dict) {
    return { pinyin: dict.pinyin.split('/')[0].trim(), meaning: dict.meaning.split('/')[0].trim() };
  }
  const reading = GLYPH_READINGS[ch];
  if (reading) {
    return { pinyin: reading, meaning: '' };
  }
  return null;
}

function getReadingForText(text: string): string | undefined {
  if (GLYPH_READINGS[text]) return GLYPH_READINGS[text];
  const chars = Array.from(text).filter((c) => isHanziChar(c));
  if (chars.length === 0 || chars.length !== Array.from(text.trim()).length) return undefined;
  const parts: string[] = [];
  for (const ch of chars) {
    const meta = getHanziShortMeta(ch);
    if (!meta?.pinyin) return undefined;
    parts.push(meta.pinyin);
  }
  return parts.join(' ');
}

function getTaskLabel(courseId: string, question: Question): string {
  if (question.type === 'writing') return 'Latihan Menulis';
  if (question.type === 'listening') return 'Listening · Dengarkan & Pilih';
  if (question.type === 'builder') return 'Susun Kalimat';
  if (/_{2,}/.test(question.target)) {
    return courseId === 'en' ? 'Grammar · Lengkapi Kalimat' : 'Lengkapi Kalimat';
  }
  if (courseId === 'en' && Array.from(question.target.trim()).length > 24) {
    return 'Grammar · Pilih Jawaban';
  }
  return 'Pilihan Ganda';
}

export const LessonStage: React.FC<LessonStageProps> = ({
  course,
  question,
  onResult,
  onNext,
}) => {
  const [gridMode, setGridMode] = useState<WritingGridMode>(loadGridMode);
  const [cells, setCells] = useState<Stroke[][]>(() => Array.from({ length: loadGridMode() }, () => []));
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtIndices, setBuiltIndices] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState<number>(0); // 0..3 progressive hint
  const [animateStroke, setAnimateStroke] = useState<boolean>(false);
  const [insightOpen, setInsightOpen] = useState<boolean>(false);
  const [insightDeepDefault, setInsightDeepDefault] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListeningMic, setIsListeningMic] = useState<boolean>(false);
  const [micMatch, setMicMatch] = useState<'idle' | 'ok' | 'miss'>('idle');
  const stopMicRef = useRef<(() => void) | null>(null);

  const speechText = question.speechText || question.target;
  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const maxHint = question.type === 'writing' ? 2 : 3;

  useEffect(() => {
    return subscribeSpeaking(setIsSpeaking);
  }, []);

  // Reset local state on question change
  useEffect(() => {
    setCells(Array.from({ length: gridMode }, () => []));
    setSelectedOption(null);
    setBuiltIndices([]);
    setStatus('idle');
    setScore(null);
    setHintLevel(0);
    setInsightOpen(false);
    setMicMatch('idle');
    setIsListeningMic(false);
    stopMicRef.current?.();
    stopMicRef.current = null;

    if (question.type === 'listening' || question.type === 'writing') {
      const timer = window.setTimeout(() => {
        speakAI(speechText, course.langCode, course.ttsCode, false);
      }, 180);
      return () => {
        window.clearTimeout(timer);
        stopSpeaking();
      };
    }
    return () => {
      stopSpeaking();
    };
  }, [question.id, question.type, speechText, course.langCode, course.ttsCode]);

  // Deterministic 50/50 eliminated options for Hint Level 3
  const eliminatedOptions = useMemo<Set<string>>(() => {
    if (hintLevel < 3 || !question.options || !question.answer) return new Set();
    const wrongs = question.options.filter((o) => o !== question.answer);
    return new Set(wrongs.slice(0, Math.min(2, Math.max(0, wrongs.length - 1))));
  }, [hintLevel, question.options, question.answer]);

  // Next expected tile index for builder Hint Level 3
  const nextBuilderHintIdx = useMemo<number | null>(() => {
    if (hintLevel < 3 || question.type !== 'builder' || !question.tiles || !question.answer) {
      return null;
    }
    const targetParts =
      course.id === 'en' ? question.answer.split(' ') : null;
    if (targetParts) {
      const nextWord = targetParts[builtIndices.length];
      if (!nextWord) return null;
      const idx = question.tiles.findIndex(
        (t, i) => t === nextWord && !builtIndices.includes(i)
      );
      return idx >= 0 ? idx : null;
    }
    // For CJK tiles: match prefix of remaining answer
    const currentStr = builtIndices.map((i) => question.tiles![i]).join('');
    if (!question.answer.startsWith(currentStr)) return null;
    const rem = question.answer.slice(currentStr.length);
    const idx = question.tiles.findIndex(
      (t, i) => !builtIndices.includes(i) && rem.startsWith(t)
    );
    return idx >= 0 ? idx : null;
  }, [hintLevel, question.type, question.tiles, question.answer, builtIndices, course.id]);

  const handleSpeak = (slow = false) => {
    speakAI(speechText, course.langCode, course.ttsCode, slow);
  };

  const handleHintClick = () => {
    playTap();
    const next = Math.min(maxHint, hintLevel + 1);
    setHintLevel(next);
    if (next === 1) {
      // Reinforce audio slowly when user asks for first hint
      speakAI(speechText, course.langCode, course.ttsCode, true);
    }
  };

  const handleMicToggle = () => {
    if (isListeningMic) {
      stopMicRef.current?.();
      stopMicRef.current = null;
      setIsListeningMic(false);
      return;
    }
    stopSpeaking();
    setMicMatch('idle');
    setIsListeningMic(true);
    stopMicRef.current = listenPronunciation(
      course.langCode,
      (transcript) => {
        const norm = (s: string) => s.toLowerCase().replace(/[\s.,!?]/g, '');
        const matched =
          norm(transcript).includes(norm(question.target)) ||
          norm(question.target).includes(norm(transcript));
        setMicMatch(matched ? 'ok' : 'miss');
        if (matched) playCorrect();
      },
      () => {
        setIsListeningMic(false);
      }
    );
  };

  const builtAnswer = useMemo(() => {
    if (!question.tiles) return '';
    const joined = builtIndices.map((idx) => question.tiles![idx]);
    return joined.join(course.id === 'en' ? ' ' : '');
  }, [builtIndices, question.tiles, course.id]);

  const handleChangeGridMode = (nextMode: WritingGridMode) => {
    setGridMode(nextMode);
    try {
      localStorage.setItem(GRID_MODE_KEY, String(nextMode));
    } catch {
      // ignore
    }
    setCells((prev) =>
      Array.from({ length: nextMode }, (_, i) => prev[i] || [])
    );
  };

  const canCheck = useMemo(() => {
    if (status !== 'idle') return false;
    if (question.type === 'writing') return cells.some((c) => c.length > 0);
    if (question.type === 'choice' || question.type === 'listening') return selectedOption !== null;
    if (question.type === 'builder') return builtIndices.length > 0;
    return false;
  }, [status, question.type, cells, selectedOption, builtIndices.length]);

  const handleCheck = () => {
    if (!canCheck) return;

    if (question.type === 'writing') {
      const filledCells = cells.filter((c) => c.length > 0);
      const evals = filledCells.map((st) => evaluateWriting(st, question.target, course.fontFamily));
      const avgScore = Math.round(evals.reduce((acc, e) => acc + e.score, 0) / Math.max(1, evals.length));
      // Small encouragement bonus when user drills multiple boxes for muscle memory
      const drillBonus = Math.min(8, Math.max(0, filledCells.length - 1) * 2);
      const finalScore = Math.min(100, avgScore + drillBonus);
      const passed = finalScore >= 62;

      setScore(finalScore);
      setStatus(passed ? 'correct' : 'wrong');
      if (passed) {
        playCorrect();
        speakAI(speechText, course.langCode, course.ttsCode, false);
      } else {
        playWrong();
      }
      onResult(passed, finalScore);
      return;
    }

    let passed = false;
    if (question.type === 'choice' || question.type === 'listening') {
      passed = selectedOption === question.answer;
    } else if (question.type === 'builder') {
      passed = builtAnswer.trim().toLowerCase() === (question.answer || '').trim().toLowerCase();
    }

    setStatus(passed ? 'correct' : 'wrong');
    setScore(passed ? 100 : 0);
    if (passed) {
      playCorrect();
      speakAI(speechText, course.langCode, course.ttsCode, false);
    } else {
      playWrong();
    }
    onResult(passed, passed ? 100 : 0);
  };

  const handleRetryWriting = () => {
    playTap();
    setCells(Array.from({ length: gridMode }, () => []));
    setStatus('idle');
    setScore(null);
  };

  const toggleTile = (idx: number) => {
    if (status !== 'idle') return;
    playTap();
    if (builtIndices.includes(idx)) {
      setBuiltIndices((prev) => prev.filter((i) => i !== idx));
    } else {
      setBuiltIndices((prev) => [...prev, idx]);
    }
  };

  const isWriting = question.type === 'writing';
  const hanziChars = useMemo(
    () => Array.from(question.target).filter((c) => isHanziChar(c)),
    [question.target]
  );
  const hasHanzi = course.id === 'zh' && hanziChars.length > 0;
  const canAnimateStroke = isWriting && hanziChars.length > 0;
  const targetSizeClass = getTargetSizeClass(question.target);
  const taskLabel = getTaskLabel(course.id, question);
  const hasLongOptions = Boolean(
    question.options?.some((o) => Array.from(o.trim()).length > 18)
  );
  const blankParts = useMemo(
    () => question.target.split(/(_{2,})/),
    [question.target]
  );
  const blankCount = blankParts.filter((p) => /^_{2,}$/.test(p)).length;

  const renderTargetContent = () => {
    if (blankCount === 0) return question.target;
    return blankParts.map((part, idx) => {
      if (/^_{2,}$/.test(part)) {
        const showAnswerInBlank = status !== 'idle' && blankCount === 1 && question.answer;
        return (
          <span
            key={`blank-${idx}`}
            className={`blank-chip ${status === 'correct' ? 'filled-ok' : status === 'wrong' ? 'filled-err' : ''}`}
            aria-label={showAnswerInBlank ? question.answer : 'bagian kosong'}
          >
            {showAnswerInBlank ? question.answer : '\u00A0'}
          </span>
        );
      }
      return <React.Fragment key={`txt-${idx}`}>{part}</React.Fragment>;
    });
  };

  const renderHanziBreakdown = (compact = false) => {
    if (!hasHanzi || hanziChars.length < 2) return null;
    const uniqueChars = Array.from(new Set(hanziChars)).slice(0, 6);
    const items = uniqueChars
      .map((ch) => ({ ch, meta: getHanziShortMeta(ch) }))
      .filter((item): item is { ch: string; meta: { pinyin: string; meaning: string } } => Boolean(item.meta));
    if (items.length < 2) return null;

    return (
      <div className={`hanzi-breakdown-strip ${compact ? 'is-compact' : ''}`} aria-label="Bedah per huruf Hanzi">
        {items.map(({ ch, meta }) => (
          <button
            key={ch}
            type="button"
            className="hanzi-chip-pill"
            onClick={() => openHanziInsight(false)}
            title={`Lihat detail ${ch}`}
          >
            <span className="hanzi-chip-char" style={{ fontFamily: course.fontFamily }}>
              {ch}
            </span>
            <span className="hanzi-chip-meta">
              <span className="hanzi-chip-py">{meta.pinyin}</span>
              {meta.meaning && <span className="hanzi-chip-mean">{meta.meaning}</span>}
            </span>
          </button>
        ))}
      </div>
    );
  };

  const renderExplanationCard = () => {
    if (status === 'idle') return null;
    const showRevealHeader = !isWriting && Boolean(question.reading || question.tone || question.type === 'listening');
    const breakdown = !isWriting ? renderHanziBreakdown(true) : null;
    if (!question.mnemonic && !showRevealHeader && !breakdown) return null;

    return (
      <div
        className={`explanation-card ${status === 'correct' ? 'is-ok' : 'is-err'}`}
        role="note"
      >
        <div className="explanation-label">
          {status === 'correct' ? 'Catatan & Pola' : 'Penjelasan'}
        </div>
        {showRevealHeader && (
          <div className="explanation-reveal">
            {hasHanzi ? (
              <button
                type="button"
                className="explanation-target clickable-hanzi"
                style={{ fontFamily: course.fontFamily }}
                onClick={() => openHanziInsight(false)}
                title="Bedah Hanzi"
              >
                {question.target}
              </button>
            ) : (
              <span className="explanation-target" style={{ fontFamily: course.fontFamily }}>
                {question.target}
              </span>
            )}
            {question.reading && <span className="explanation-pinyin">{question.reading}</span>}
            {question.tone && <span className="explanation-tone">{question.tone}</span>}
            {question.type === 'listening' && question.meaning && (
              <span className="explanation-meaning">· {question.meaning}</span>
            )}
          </div>
        )}
        {question.mnemonic && <div className="explanation-text">{question.mnemonic}</div>}
        {breakdown}
      </div>
    );
  };

  const openHanziInsight = (withDeep = false) => {
    if (!hasHanzi) return;
    playTap();
    setInsightDeepDefault(withDeep);
    setInsightOpen(true);
  };

  const renderHintButton = () => (
    <button
      type="button"
      className={`audio-btn hint-btn ${hintLevel > 0 ? 'lit' : ''}`}
      onClick={handleHintClick}
      disabled={hintLevel >= maxHint || status !== 'idle'}
      aria-label="Hint"
      title="Hint"
    >
      <LightbulbIcon size={16} lit={hintLevel > 0} />
      <span className="hint-dots" aria-hidden="true">
        {Array.from({ length: maxHint }).map((_, i) => (
          <span key={i} className={`hint-dot ${i < hintLevel ? 'on' : ''}`} />
        ))}
      </span>
    </button>
  );

  const renderHintTray = () => {
    if (hintLevel === 0) return null;
    return (
      <div className="hint-tray" role="status">
        {/* Level 1: Spill Pinyin / Fonetik + Tone */}
        {hintLevel >= 1 && (question.reading || question.tone) && (
          <div className="hint-pill pinyin">
            {question.reading && <span className="hint-pinyin">{question.reading}</span>}
            {question.tone && <span className="hint-tone">{question.tone}</span>}
          </div>
        )}
        {/* Level 2: Spill Arti + Visual Mnemonic */}
        {hintLevel >= 2 && (question.mnemonic || question.meaning) && (
          <div className="hint-pill memory">
            {question.type === 'listening' && (
              <strong className="hint-meaning">{question.meaning} · </strong>
            )}
            <span>{question.mnemonic || question.meaning}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`lesson-stage ${isWriting ? 'is-split' : 'is-single'}`}>
      {isWriting ? (
        <div className="split-grid">
          {/* LEFT on Desktop (portrait panel) / TOP on Mobile (landscape bar) */}
          <section className="study-card">
            <div className="study-main">
              {animateStroke && canAnimateStroke ? (
                <div className="study-anim-row">
                  {hanziChars.map((ch, idx) => (
                    <StrokeAnimator
                      key={`${question.id}-${ch}-${idx}`}
                      char={ch}
                      size={hanziChars.length > 1 ? 82 : 116}
                      variant="card"
                    />
                  ))}
                </div>
              ) : hasHanzi ? (
                <button
                  type="button"
                  className={`study-glyph ${targetSizeClass} clickable-hanzi`}
                  style={{ fontFamily: course.fontFamily }}
                  dir={course.rtl ? 'rtl' : 'ltr'}
                  onClick={() => openHanziInsight(false)}
                  title="Makna & Hanzi mirip"
                >
                  {question.target}
                </button>
              ) : (
                <div
                  className={`study-glyph ${targetSizeClass}`}
                  style={{ fontFamily: course.fontFamily }}
                  dir={course.rtl ? 'rtl' : 'ltr'}
                >
                  {question.target}
                </div>
              )}
              <div className="study-meta">
                {question.reading && <div className="study-reading">{question.reading}</div>}
                <div className="study-meaning">{question.meaning}</div>
                {question.strokes && (
                  <div className="stroke-badge">
                    {question.strokes} goresan{question.tone ? ` · ${question.tone}` : ''}
                  </div>
                )}
              </div>
            </div>

            {renderHanziBreakdown(true)}

            {status === 'idle' && hintLevel >= 1 && question.mnemonic && (
              <div className="hint-tray compact">
                <div className="hint-pill memory">{question.mnemonic}</div>
              </div>
            )}

            {renderExplanationCard()}

            <div className="audio-bar">
              <button
                type="button"
                className={`audio-btn primary ${isSpeaking ? 'speaking' : ''}`}
                onClick={() => handleSpeak(false)}
                aria-label="Putar suara AI"
              >
                <SpeakerIcon size={18} active={isSpeaking} />
                <span>AI</span>
              </button>
              <button
                type="button"
                className="audio-btn"
                onClick={() => handleSpeak(true)}
                aria-label="Suara lambat"
                title="0.65x"
              >
                <SlowSpeakerIcon size={17} />
                <span>0.65x</span>
              </button>
              {canAnimateStroke && (
                <button
                  type="button"
                  className={`audio-btn stroke-switch-btn ${animateStroke ? 'active' : ''}`}
                  onClick={() => {
                    playTap();
                    setAnimateStroke((v) => !v);
                  }}
                  aria-label="Animasi urutan goresan"
                  aria-pressed={animateStroke}
                  title="Urutan goresan"
                >
                  <PlayStrokeIcon size={16} />
                  <span>Step</span>
                </button>
              )}
              {question.mnemonic && renderHintButton()}
              {micSupported && (
                <button
                  type="button"
                  className={`audio-btn ${isListeningMic ? 'recording' : ''} ${micMatch === 'ok' ? 'mic-ok' : ''}`}
                  onClick={handleMicToggle}
                  aria-label="Latih ucapan"
                >
                  <MicIcon size={17} />
                </button>
              )}
            </div>
          </section>

          {/* RIGHT on Desktop / BOTTOM on Mobile */}
          <section className="canvas-panel">
            <WritingCanvas
              target={question.target}
              fontFamily={course.fontFamily}
              cells={cells}
              gridMode={gridMode}
              onChangeGridMode={handleChangeGridMode}
              onChangeCells={setCells}
              disabled={status !== 'idle'}
              status={status}
            />
          </section>
        </div>
      ) : (
        <div className="single-card">
          <div className="single-card-inner">
            <div className="task-chip">{taskLabel}</div>

            {question.type === 'listening' ? (
              <div className="listen-hero">
                <button
                  type="button"
                  className={`big-speaker-btn ${isSpeaking ? 'speaking' : ''}`}
                  onClick={() => handleSpeak(false)}
                  aria-label="Putar suara AI"
                >
                  <SpeakerIcon size={34} active={isSpeaking} />
                </button>

                <div className="audio-bar compact">
                  <button
                    type="button"
                    className="audio-btn"
                    onClick={() => handleSpeak(true)}
                    aria-label="Suara lambat"
                  >
                    <SlowSpeakerIcon size={16} />
                    <span>0.65x</span>
                  </button>
                  {renderHintButton()}
                </div>

                {renderHintTray()}
              </div>
            ) : (
              <div className="prompt-hero">
                {question.type === 'choice' ? (
                  <>
                    {hasHanzi ? (
                      <button
                        type="button"
                        className={`prompt-glyph ${targetSizeClass} clickable-hanzi`}
                        style={{ fontFamily: course.fontFamily }}
                        dir={course.rtl ? 'rtl' : 'ltr'}
                        onClick={() => openHanziInsight(false)}
                        title="Makna & Hanzi mirip"
                      >
                        {renderTargetContent()}
                      </button>
                    ) : (
                      <div
                        className={`prompt-glyph ${targetSizeClass} ${blankCount > 0 ? 'has-blank' : ''}`}
                        style={{ fontFamily: course.fontFamily }}
                        dir={course.rtl ? 'rtl' : 'ltr'}
                      >
                        {renderTargetContent()}
                      </div>
                    )}
                    <div className="prompt-sub-row">
                      {question.meaning && (
                        <span className="prompt-meaning">{question.meaning}</span>
                      )}
                      <button
                        type="button"
                        className={`mini-audio-btn ${isSpeaking ? 'speaking' : ''}`}
                        onClick={() => handleSpeak(false)}
                        aria-label="Putar suara"
                      >
                        <SpeakerIcon size={16} active={isSpeaking} />
                      </button>
                      {renderHintButton()}
                    </div>
                    {status === 'idle' && renderHintTray()}
                  </>
                ) : (
                  <>
                    <div className="prompt-meaning-lg">{question.meaning}</div>
                    {question.reading && <div className="study-reading">{question.reading}</div>}
                    <div className="audio-bar compact">
                      <button
                        type="button"
                        className={`audio-btn primary ${isSpeaking ? 'speaking' : ''}`}
                        onClick={() => handleSpeak(false)}
                      >
                        <SpeakerIcon size={17} active={isSpeaking} />
                        <span>AI</span>
                      </button>
                      <button
                        type="button"
                        className="audio-btn"
                        onClick={() => handleSpeak(true)}
                      >
                        <SlowSpeakerIcon size={16} />
                        <span>0.65x</span>
                      </button>
                      {renderHintButton()}
                    </div>
                    {status === 'idle' && renderHintTray()}
                  </>
                )}
              </div>
            )}

            {(question.type === 'choice' || question.type === 'listening') && question.options && (
              <div className={`options-grid ${hasLongOptions ? 'is-single-col' : ''}`}>
                {question.options.map((opt) => {
                  const isSelected = selectedOption === opt;
                  const isCorrectOpt = status !== 'idle' && opt === question.answer;
                  const isWrongSelected = status === 'wrong' && isSelected && opt !== question.answer;
                  const isEliminated = status === 'idle' && eliminatedOptions.has(opt);
                  const isLongOpt = Array.from(opt.trim()).length > 16 || /\s/.test(opt.trim());
                  const optReading = getReadingForText(opt);
                  const showOptReading = Boolean(optReading) && (hintLevel >= 3 || status !== 'idle');

                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`option-card ${isLongOpt ? 'is-long-opt' : ''} ${isSelected ? 'selected' : ''} ${isCorrectOpt ? 'correct' : ''} ${isWrongSelected ? 'wrong' : ''} ${isEliminated ? 'eliminated' : ''}`}
                      style={{ fontFamily: course.fontFamily }}
                      disabled={status !== 'idle' || isEliminated}
                      onClick={() => {
                        playTap();
                        setSelectedOption(opt);
                      }}
                    >
                      <span className="option-main">{opt}</span>
                      {showOptReading && <span className="option-sub">{optReading}</span>}
                    </button>
                  );
                })}
              </div>
            )}

            {question.type === 'builder' && question.tiles && (
              <div className="builder-wrap">
                {builtIndices.length > 0 && status === 'idle' && (
                  <div className="builder-head">
                    <button
                      type="button"
                      className="builder-reset-btn"
                      onClick={() => {
                        playTap();
                        setBuiltIndices([]);
                      }}
                    >
                      Reset
                    </button>
                  </div>
                )}
                <div
                  className={`builder-slot ${status !== 'idle' ? `is-${status}` : ''}`}
                  dir={course.rtl ? 'rtl' : 'ltr'}
                >
                  {builtIndices.length === 0 ? (
                    <span className="slot-placeholder">Ketuk kata di bawah untuk menyusun</span>
                  ) : (
                    builtIndices.map((tileIdx) => (
                      <button
                        key={`picked-${tileIdx}`}
                        type="button"
                        className="tile-chip picked"
                        style={{ fontFamily: course.fontFamily }}
                        onClick={() => toggleTile(tileIdx)}
                      >
                        <span>{question.tiles![tileIdx]}</span>
                      </button>
                    ))
                  )}
                </div>

                <div className="tiles-bank" dir={course.rtl ? 'rtl' : 'ltr'}>
                  {question.tiles.map((tile, idx) => {
                    const used = builtIndices.includes(idx);
                    const isHintNext = idx === nextBuilderHintIdx && status === 'idle';
                    const tileReading = getReadingForText(tile);
                    const showTileReading = Boolean(tileReading) && (hintLevel >= 1 || status !== 'idle');

                    return (
                      <button
                        key={`tile-${idx}`}
                        type="button"
                        className={`tile-chip ${used ? 'used' : ''} ${isHintNext ? 'hint-glow' : ''}`}
                        style={{ fontFamily: course.fontFamily }}
                        disabled={used || status !== 'idle'}
                        onClick={() => toggleTile(idx)}
                      >
                        <span>{tile}</span>
                        {showTileReading && <span className="tile-sub">{tileReading}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {renderExplanationCard()}
          </div>
        </div>
      )}

      {/* Compact contextual action footer */}
      <footer className={`action-bar ${status !== 'idle' ? `state-${status}` : ''}`}>
        <div className="action-feedback">
          {status === 'correct' && (
            <span className="fb-badge ok">
              {isWriting && score !== null ? `${score}%` : 'Benar'}
            </span>
          )}
          {status === 'wrong' && (
            <span className="fb-badge err">
              {isWriting && score !== null
                ? `${score}%`
                : question.answer
                  ? `Jawaban: ${question.answer}`
                  : 'Coba lagi'}
            </span>
          )}
        </div>

        <div className="action-buttons">
          {status === 'wrong' && isWriting && (
            <button type="button" className="btn-secondary" onClick={handleRetryWriting}>
              Ulang
            </button>
          )}
          {status === 'idle' ? (
            <button
              type="button"
              className="btn-primary"
              disabled={!canCheck}
              onClick={handleCheck}
            >
              Cek
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={onNext}>
              Lanjut
            </button>
          )}
        </div>
      </footer>

      <HanziInsightModal
        open={insightOpen}
        initialChars={hanziChars}
        fallbackPinyin={question.reading}
        fallbackMeaning={question.meaning}
        defaultShowDeep={insightDeepDefault}
        onClose={() => setInsightOpen(false)}
      />
    </div>
  );
};
