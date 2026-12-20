import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Course, Question, Stroke } from '../types';
import { WritingCanvas } from './WritingCanvas';
import { MicIcon, SlowSpeakerIcon, SpeakerIcon } from './Icons';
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

export const LessonStage: React.FC<LessonStageProps> = ({
  course,
  question,
  onResult,
  onNext,
}) => {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtIndices, setBuiltIndices] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState<number | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListeningMic, setIsListeningMic] = useState<boolean>(false);
  const [micMatch, setMicMatch] = useState<'idle' | 'ok' | 'miss'>('idle');
  const stopMicRef = useRef<(() => void) | null>(null);

  const speechText = question.speechText || question.target;
  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    return subscribeSpeaking(setIsSpeaking);
  }, []);

  // Reset local state on question change & auto-pronounce for listening/writing
  useEffect(() => {
    setStrokes([]);
    setSelectedOption(null);
    setBuiltIndices([]);
    setStatus('idle');
    setScore(null);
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

  const handleSpeak = (slow = false) => {
    speakAI(speechText, course.langCode, course.ttsCode, slow);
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
    // Use space for multi-word English sentences, compact join for CJK/Arabic tiles
    const needsSpace = course.id === 'en';
    return joined.join(needsSpace ? ' ' : '');
  }, [builtIndices, question.tiles, course.id]);

  const canCheck = useMemo(() => {
    if (status !== 'idle') return false;
    if (question.type === 'writing') return strokes.length > 0;
    if (question.type === 'choice' || question.type === 'listening') return selectedOption !== null;
    if (question.type === 'builder') return builtIndices.length > 0;
    return false;
  }, [status, question.type, strokes.length, selectedOption, builtIndices.length]);

  const handleCheck = () => {
    if (!canCheck) return;

    if (question.type === 'writing') {
      const res = evaluateWriting(strokes, question.target, course.fontFamily);
      setScore(res.score);
      setStatus(res.passed ? 'correct' : 'wrong');
      if (res.passed) {
        playCorrect();
        speakAI(speechText, course.langCode, course.ttsCode, false);
      } else {
        playWrong();
      }
      onResult(res.passed, res.score);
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
    setStrokes([]);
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

  return (
    <div className={`lesson-stage ${isWriting ? 'is-split' : 'is-single'}`}>
      {isWriting ? (
        <div className="split-grid">
          {/* LEFT on Desktop (portrait panel) / TOP on Mobile (landscape bar) */}
          <section className="study-card">
            <div className="study-main">
              <div
                className="study-glyph"
                style={{ fontFamily: course.fontFamily }}
                dir={course.rtl ? 'rtl' : 'ltr'}
              >
                {question.target}
              </div>
              <div className="study-meta">
                {question.reading && <div className="study-reading">{question.reading}</div>}
                <div className="study-meaning">{question.meaning}</div>
                {question.strokes && (
                  <div className="stroke-badge">{question.strokes} goresan</div>
                )}
              </div>
            </div>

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
              strokes={strokes}
              onChangeStrokes={setStrokes}
              disabled={status !== 'idle'}
              status={status}
            />
          </section>
        </div>
      ) : (
        <div className="single-card">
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
              <button
                type="button"
                className="audio-btn"
                onClick={() => handleSpeak(true)}
                aria-label="Suara lambat"
              >
                <SlowSpeakerIcon size={16} />
                <span>0.65x</span>
              </button>
            </div>
          ) : (
            <div className="prompt-hero">
              {question.type === 'choice' ? (
                <>
                  <div
                    className="prompt-glyph"
                    style={{ fontFamily: course.fontFamily }}
                    dir={course.rtl ? 'rtl' : 'ltr'}
                  >
                    {question.target}
                  </div>
                  <div className="prompt-sub-row">
                    <span className="prompt-meaning">{question.meaning}</span>
                    <button
                      type="button"
                      className={`mini-audio-btn ${isSpeaking ? 'speaking' : ''}`}
                      onClick={() => handleSpeak(false)}
                      aria-label="Putar suara"
                    >
                      <SpeakerIcon size={16} active={isSpeaking} />
                    </button>
                  </div>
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
                  </div>
                </>
              )}
            </div>
          )}

          {(question.type === 'choice' || question.type === 'listening') && question.options && (
            <div className="options-grid">
              {question.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isCorrectOpt = status !== 'idle' && opt === question.answer;
                const isWrongSelected = status === 'wrong' && isSelected && opt !== question.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`option-card ${isSelected ? 'selected' : ''} ${isCorrectOpt ? 'correct' : ''} ${isWrongSelected ? 'wrong' : ''}`}
                    style={{ fontFamily: course.fontFamily }}
                    disabled={status !== 'idle'}
                    onClick={() => {
                      playTap();
                      setSelectedOption(opt);
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {question.type === 'builder' && question.tiles && (
            <div className="builder-wrap">
              <div
                className={`builder-slot ${status !== 'idle' ? `is-${status}` : ''}`}
                dir={course.rtl ? 'rtl' : 'ltr'}
              >
                {builtIndices.length === 0 ? (
                  <span className="slot-placeholder">—</span>
                ) : (
                  builtIndices.map((tileIdx) => (
                    <button
                      key={`picked-${tileIdx}`}
                      type="button"
                      className="tile-chip picked"
                      style={{ fontFamily: course.fontFamily }}
                      onClick={() => toggleTile(tileIdx)}
                    >
                      {question.tiles![tileIdx]}
                    </button>
                  ))
                )}
              </div>

              <div className="tiles-bank" dir={course.rtl ? 'rtl' : 'ltr'}>
                {question.tiles.map((tile, idx) => {
                  const used = builtIndices.includes(idx);
                  return (
                    <button
                      key={`tile-${idx}`}
                      type="button"
                      className={`tile-chip ${used ? 'used' : ''}`}
                      style={{ fontFamily: course.fontFamily }}
                      disabled={used || status !== 'idle'}
                      onClick={() => toggleTile(idx)}
                    >
                      {tile}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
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
              {isWriting && score !== null ? `${score}%` : question.answer || 'Coba lagi'}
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
    </div>
  );
};
