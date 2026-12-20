import { useEffect, useMemo, useRef, useState } from 'react';
import { CourseId, Lesson, ProgressState, Question } from './types';
import { COURSES, findCourse } from './data/curriculum';
import { Sidebar } from './components/Sidebar';
import { LessonStage } from './components/LessonStage';
import { FreeCanvasPanel } from './components/FreeCanvasPanel';
import {
  BoltIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FlameIcon,
  RightCanvasToggleIcon,
  SidebarToggleIcon,
  VolumeMuteIcon,
} from './components/Icons';
import { playComplete, playTap, setSfxMuted } from './utils/sfx';
import { stopSpeaking } from './utils/aiVoice';

const STORAGE_KEY = 'lingoflow_progress_v1';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDynamicQuestions(
  questions: Question[],
  shuffleOrder: boolean,
  maxCount?: number
): Question[] {
  const ordered = shuffleOrder ? shuffle(questions) : [...questions];
  const sliced = maxCount ? ordered.slice(0, maxCount) : ordered;
  return sliced.map((q) => ({
    ...q,
    options: q.options ? shuffle(q.options) : undefined,
    tiles: q.tiles ? shuffle(q.tiles) : undefined,
  }));
}

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressState;
      return {
        xp: parsed.xp || 0,
        streak: parsed.streak || 1,
        lastActiveDate: parsed.lastActiveDate || todayKey(),
        completedLessons: parsed.completedLessons || {},
        weakItems: parsed.weakItems || {},
        soundMuted: Boolean(parsed.soundMuted),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    xp: 0,
    streak: 1,
    lastActiveDate: todayKey(),
    completedLessons: {},
    weakItems: {},
    soundMuted: false,
  };
}

interface DropdownOption {
  id: string;
  label: string;
}

export default function App() {
  const [courseId, setCourseId] = useState<CourseId>('zh');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [rightCanvasOpen, setRightCanvasOpen] = useState<boolean>(false);
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  const course = useMemo(() => findCourse(courseId), [courseId]);
  const allLessons = useMemo(() => course.units.flatMap((u) => u.lessons), [course]);
  const allCourseQuestions = useMemo(
    () => allLessons.flatMap((l) => l.questions),
    [allLessons]
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => COURSES[0].units[0].lessons[0].id
  );
  const [subModeId, setSubModeId] = useState<string>('all');
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [sessionSeed, setSessionSeed] = useState<number>(1);
  const [qIndex, setQIndex] = useState<number>(0);
  const [sessionScores, setSessionScores] = useState<number[]>([]);
  const [lessonDone, setLessonDone] = useState<boolean>(false);

  // Close dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [dropdownOpen]);

  // Sync mute state & localStorage
  useEffect(() => {
    setSfxMuted(progress.soundMuted);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const weakQuestions = useMemo<Question[]>(() => {
    return allCourseQuestions.filter((q) => (progress.weakItems[q.id] || 0) > 0);
  }, [allCourseQuestions, progress.weakItems]);

  const activeLessonMeta: Lesson = useMemo(() => {
    if (activeLessonId === '__review__' && weakQuestions.length > 0) {
      return {
        id: '__review__',
        title: 'Review',
        badge: 'mixed',
        questions: weakQuestions,
      };
    }
    if (activeLessonId === '__mix__') {
      return {
        id: '__mix__',
        title: 'Mix Acak',
        badge: 'mixed',
        questions: allCourseQuestions,
      };
    }
    return allLessons.find((l) => l.id === activeLessonId) || allLessons[0];
  }, [activeLessonId, allLessons, allCourseQuestions, weakQuestions]);

  // Build contextual dropdown options for the active lesson
  const dropdownOptions = useMemo<DropdownOption[]>(() => {
    if (activeLessonMeta.subModes && activeLessonMeta.subModes.length > 0) {
      return [
        { id: 'all', label: 'Semua Angka (Acak)' },
        ...activeLessonMeta.subModes.map((m) => ({ id: m.id, label: m.label })),
      ];
    }
    // For regular lessons with multiple question types, offer quick type filter
    const types = new Set(activeLessonMeta.questions.map((q) => q.type));
    if (types.size <= 1) return [];
    const opts: DropdownOption[] = [{ id: 'all', label: 'Semua Soal' }];
    if (types.has('writing')) opts.push({ id: 'type:writing', label: 'Writing' });
    if (types.has('listening')) opts.push({ id: 'type:listening', label: 'Listening' });
    if (types.has('choice')) opts.push({ id: 'type:choice', label: 'Pilihan' });
    if (types.has('builder')) opts.push({ id: 'type:builder', label: 'Susun Kata' });
    return opts;
  }, [activeLessonMeta]);

  const activeDropdownLabel =
    dropdownOptions.find((o) => o.id === subModeId)?.label || dropdownOptions[0]?.label || '';

  // Dynamically build anti-monotonous question list per session & sub-mode
  const sessionQuestions = useMemo<Question[]>(() => {
    if (activeLessonMeta.id === '__mix__') {
      return buildDynamicQuestions(allCourseQuestions, true, 8);
    }
    if (activeLessonMeta.id === '__review__') {
      return buildDynamicQuestions(weakQuestions, true);
    }

    // Lesson with rich subModes (e.g. Angka)
    if (activeLessonMeta.subModes && activeLessonMeta.subModes.length > 0) {
      if (subModeId === 'all') {
        const pooled = activeLessonMeta.subModes.flatMap((m) => m.questions);
        return buildDynamicQuestions(pooled, true, 8);
      }
      const found = activeLessonMeta.subModes.find((m) => m.id === subModeId);
      if (found) {
        return buildDynamicQuestions(found.questions, true);
      }
    }

    // Type filter on regular lessons
    let base = activeLessonMeta.questions;
    if (subModeId.startsWith('type:')) {
      const t = subModeId.slice(5);
      const filtered = base.filter((q) => q.type === t);
      if (filtered.length > 0) base = filtered;
    }

    const isIntroWriting = activeLessonMeta.badge === 'writing' && subModeId === 'all';
    const shouldShuffle = !isIntroWriting || sessionSeed > 1;
    const cap = base.length > 8 ? 8 : undefined;
    return buildDynamicQuestions(base, shouldShuffle, cap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLessonMeta.id, courseId, subModeId, sessionSeed]);

  const currentQuestion = sessionQuestions[qIndex] || sessionQuestions[0];

  const resetSession = (lessonId: string, nextSubMode = 'all') => {
    stopSpeaking();
    setActiveLessonId(lessonId);
    setSubModeId(nextSubMode);
    setDropdownOpen(false);
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setSessionScores([]);
    setLessonDone(false);
  };

  const handleSelectSubMode = (id: string) => {
    playTap();
    stopSpeaking();
    setSubModeId(id);
    setDropdownOpen(false);
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setSessionScores([]);
    setLessonDone(false);
  };

  const handleSelectCourse = (nextId: CourseId) => {
    const nextCourse = findCourse(nextId);
    setCourseId(nextId);
    resetSession(nextCourse.units[0].lessons[0].id);
  };

  const handleResult = (passed: boolean, score: number) => {
    setSessionScores((prev) => {
      const copy = [...prev];
      copy[qIndex] = score;
      return copy;
    });

    setProgress((prev) => {
      const nextWeak = { ...prev.weakItems };
      if (passed) {
        if (nextWeak[currentQuestion.id]) {
          nextWeak[currentQuestion.id] = Math.max(0, nextWeak[currentQuestion.id] - 1);
          if (nextWeak[currentQuestion.id] === 0) delete nextWeak[currentQuestion.id];
        }
      } else {
        nextWeak[currentQuestion.id] = (nextWeak[currentQuestion.id] || 0) + 1;
      }

      const today = todayKey();
      const streak = prev.lastActiveDate === today ? prev.streak : prev.streak + 1;

      return {
        ...prev,
        xp: prev.xp + (passed ? 15 : 3),
        streak,
        lastActiveDate: today,
        weakItems: nextWeak,
      };
    });
  };

  const handlePrev = () => {
    if (qIndex <= 0) return;
    playTap();
    stopSpeaking();
    setQIndex((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    playTap();
    stopSpeaking();
    if (qIndex + 1 < sessionQuestions.length) {
      setQIndex((i) => i + 1);
      return;
    }

    const avg = sessionScores.length
      ? Math.round(sessionScores.reduce((a, b) => a + b, 0) / sessionScores.length)
      : 100;

    if (activeLessonMeta.id !== '__review__' && activeLessonMeta.id !== '__mix__') {
      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + 25,
        completedLessons: {
          ...prev.completedLessons,
          [activeLessonMeta.id]: Math.max(prev.completedLessons[activeLessonMeta.id] || 0, avg),
        },
      }));
    } else {
      setProgress((prev) => ({ ...prev, xp: prev.xp + 25 }));
    }

    playComplete();
    setLessonDone(true);
  };

  const handleGoNextLesson = () => {
    playTap();
    if (activeLessonMeta.id === '__mix__') {
      resetSession('__mix__');
      return;
    }
    const idx = allLessons.findIndex((l) => l.id === activeLessonMeta.id);
    const next = allLessons[idx + 1] || allLessons[0];
    resetSession(next.id);
  };

  const progressPct = lessonDone
    ? 100
    : Math.round(
        ((qIndex + (sessionScores[qIndex] !== undefined ? 1 : 0)) /
          Math.max(1, sessionQuestions.length)) *
          100
      );

  const avgScore = sessionScores.length
    ? Math.round(sessionScores.reduce((a, b) => a + b, 0) / sessionScores.length)
    : 100;

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        onCloseMobile={() => {
          if (window.innerWidth < 960) setSidebarOpen(false);
        }}
        activeCourse={course}
        activeLessonId={activeLessonMeta.id}
        progress={progress}
        weakCount={weakQuestions.length}
        onSelectCourse={handleSelectCourse}
        onSelectLesson={(id) => resetSession(id)}
        onStartReview={() => resetSession('__review__')}
        onStartMix={() => resetSession('__mix__')}
      />

      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn sidebar-switch"
              onClick={() => {
                playTap();
                setSidebarOpen((v) => !v);
              }}
              aria-label={sidebarOpen ? 'Sembunyikan menu' : 'Tampilkan menu'}
              aria-expanded={sidebarOpen}
            >
              <SidebarToggleIcon open={sidebarOpen} size={20} />
            </button>
            <span className="topbar-lesson-title" style={{ fontFamily: course.fontFamily }}>
              {activeLessonMeta.title}
            </span>
          </div>

          <div className="progress-track" aria-label="Progres">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="topbar-right">
            <span className="stat-chip flame" title="Streak">
              <FlameIcon size={14} />
              <span>{progress.streak}</span>
            </span>
            <span className="stat-chip xp" title="XP">
              <BoltIcon size={14} />
              <span>{progress.xp}</span>
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setProgress((p) => ({ ...p, soundMuted: !p.soundMuted }))}
              aria-label="Suara efek"
            >
              <VolumeMuteIcon muted={progress.soundMuted} size={18} />
            </button>
            <button
              type="button"
              className={`icon-btn right-canvas-switch ${rightCanvasOpen ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setRightCanvasOpen((v) => !v);
              }}
              aria-label={rightCanvasOpen ? 'Tutup Free Canvas' : 'Buka Free Canvas'}
              aria-expanded={rightCanvasOpen}
              title="Free Canvas"
            >
              <RightCanvasToggleIcon open={rightCanvasOpen} size={20} />
            </button>
          </div>
        </header>

        <main className="main-area">
          {!lessonDone && (
            <div className="stage-subbar">
              <div className="subbar-left">
                {dropdownOptions.length > 0 && (
                  <div className="quiz-dropdown" ref={dropdownRef}>
                    <button
                      type="button"
                      className={`quiz-dropdown-btn ${dropdownOpen ? 'open' : ''}`}
                      onClick={() => {
                        playTap();
                        setDropdownOpen((v) => !v);
                      }}
                      aria-haspopup="listbox"
                      aria-expanded={dropdownOpen}
                    >
                      <span className="quiz-dropdown-label">{activeDropdownLabel}</span>
                      <ChevronDownIcon size={14} />
                    </button>

                    {dropdownOpen && (
                      <div className="quiz-dropdown-menu" role="listbox">
                        {dropdownOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            role="option"
                            aria-selected={opt.id === subModeId}
                            className={`quiz-dropdown-item ${opt.id === subModeId ? 'active' : ''}`}
                            onClick={() => handleSelectSubMode(opt.id)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="step-nav" aria-label="Navigasi soal">
                <button
                  type="button"
                  className="step-btn"
                  onClick={handlePrev}
                  disabled={qIndex === 0}
                  aria-label="Soal sebelumnya"
                  title="Sebelumnya"
                >
                  <ChevronLeftIcon size={16} />
                </button>
                <span className="step-counter">
                  {qIndex + 1}/{sessionQuestions.length}
                </span>
                <button
                  type="button"
                  className="step-btn"
                  onClick={handleNext}
                  aria-label="Soal berikutnya"
                  title="Berikutnya"
                >
                  <ChevronRightIcon size={16} />
                </button>
              </div>
            </div>
          )}

          {lessonDone ? (
            <div className="complete-card">
              <div className="complete-ring">
                <span>{avgScore}%</span>
              </div>
              <div className="complete-title" style={{ fontFamily: course.fontFamily }}>
                {activeLessonMeta.title}
              </div>
              <div className="complete-stats">
                <span className="stat-chip xp">
                  <BoltIcon size={14} />
                  <span>+25 XP</span>
                </span>
              </div>
              <div className="complete-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => resetSession(activeLessonMeta.id, subModeId)}
                >
                  Ulang
                </button>
                <button type="button" className="btn-primary" onClick={handleGoNextLesson}>
                  Lanjut
                </button>
              </div>
            </div>
          ) : (
            <LessonStage
              key={`${activeLessonMeta.id}-${subModeId}-${sessionSeed}-${currentQuestion.id}-${qIndex}`}
              course={course}
              question={currentQuestion}
              onResult={handleResult}
              onNext={handleNext}
            />
          )}
        </main>
      </div>

      <FreeCanvasPanel
        open={rightCanvasOpen}
        onCloseMobile={() => {
          if (window.innerWidth < 960) setRightCanvasOpen(false);
        }}
        course={course}
        reference={lessonDone ? undefined : currentQuestion}
      />
    </div>
  );
}
