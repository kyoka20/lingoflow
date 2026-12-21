import { useEffect, useMemo, useRef, useState } from 'react';
import { CourseId, Lesson, ProgressState, Question } from './types';
import { COURSES, findCourse } from './data/curriculum';
import { Sidebar } from './components/Sidebar';
import { LessonStage } from './components/LessonStage';
import { FreeCanvasPanel } from './components/FreeCanvasPanel';
import { SearchModal } from './components/SearchModal';
import { FreestyleComposer } from './components/FreestyleComposer';
import {
  BoltIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  RightCanvasToggleIcon,
  SearchIcon,
  SidebarToggleIcon,
  TranslateIcon,
  VolumeMuteIcon,
} from './components/Icons';
import { playComplete, playTap, setSfxMuted } from './utils/sfx';
import { stopSpeaking } from './utils/aiVoice';
import { MandarinTranslation } from './utils/indoToMandarin';
import {
  PracticeMode,
  adaptQuestionsToMode,
  getPracticeModesForCourse,
} from './utils/questionAdapter';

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
    () =>
      allLessons.flatMap((l) =>
        l.subModes ? l.subModes.flatMap((m) => m.questions) : l.questions
      ),
    [allLessons]
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => COURSES[0].units[0].lessons[0].id
  );
  const [topicId, setTopicId] = useState<string>('all');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('mixed');
  const [openMenu, setOpenMenu] = useState<'none' | 'topic' | 'mode'>('none');
  const subbarRef = useRef<HTMLDivElement | null>(null);

  const [sessionSeed, setSessionSeed] = useState<number>(1);
  const [qIndex, setQIndex] = useState<number>(0);
  const [sessionScores, setSessionScores] = useState<number[]>([]);
  const [lessonDone, setLessonDone] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [freestyleOpen, setFreestyleOpen] = useState<boolean>(false);
  const [freestyleTranslation, setFreestyleTranslation] = useState<MandarinTranslation | null>(null);
  const [customSearchQuestion, setCustomSearchQuestion] = useState<Question | null>(null);
  const [pinnedQuestionId, setPinnedQuestionId] = useState<string | null>(null);

  // Global Cmd/Ctrl+K (Search) & Cmd/Ctrl+J (Freestyle Indo -> Hanzi) shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpenMenu('none');
        setSearchOpen((v) => !v);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setOpenMenu('none');
        setSearchOpen(false);
        stopSpeaking();
        setFreestyleOpen((v) => !v);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close dropdown menus on outside click or Escape key
  useEffect(() => {
    if (openMenu === 'none') return;
    const onOutside = (e: MouseEvent) => {
      if (subbarRef.current && !subbarRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu('none');
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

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
    if (activeLessonId === '__search_hanzi__' && customSearchQuestion) {
      return {
        id: '__search_hanzi__',
        title: `Tulis: ${customSearchQuestion.target}`,
        badge: 'writing',
        questions: [customSearchQuestion],
      };
    }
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
  }, [activeLessonId, allLessons, allCourseQuestions, weakQuestions, customSearchQuestion]);

  // Find parent unit of current lesson so Dropdown #1 always offers deep topic selection
  const activeUnit = useMemo(() => {
    return course.units.find((u) => u.lessons.some((l) => l.id === activeLessonMeta.id));
  }, [course.units, activeLessonMeta.id]);

  // Dropdown #1: Deep Material / Sub-Topic Selector
  const topicOptions = useMemo<DropdownOption[]>(() => {
    if (activeLessonMeta.subModes && activeLessonMeta.subModes.length > 0) {
      return [
        { id: 'all', label: 'Semua Angka (Acak)' },
        ...activeLessonMeta.subModes.map((m) => ({ id: m.id, label: m.label })),
      ];
    }
    if (activeLessonMeta.id === '__mix__') {
      return [
        { id: 'all', label: `Semua ${course.name}` },
        ...course.units.map((u) => ({ id: `unit:${u.id}`, label: u.title })),
      ];
    }
    if (activeUnit && activeUnit.lessons.length > 1) {
      return [
        ...activeUnit.lessons.map((l) => ({ id: `lesson:${l.id}`, label: l.title })),
        { id: `unit:${activeUnit.id}`, label: `Semua ${activeUnit.title}` },
      ];
    }
    return [];
  }, [activeLessonMeta, activeUnit, course.name, course.units]);

  const activeTopicLabel = useMemo(() => {
    if (activeLessonMeta.subModes && activeLessonMeta.subModes.length > 0) {
      return topicOptions.find((o) => o.id === topicId)?.label || topicOptions[0]?.label || '';
    }
    if (activeLessonMeta.id === '__mix__') {
      return topicOptions.find((o) => o.id === topicId)?.label || `Semua ${course.name}`;
    }
    if (topicId.startsWith('unit:')) {
      return topicOptions.find((o) => o.id === topicId)?.label || activeLessonMeta.title;
    }
    return activeLessonMeta.title;
  }, [activeLessonMeta, topicOptions, topicId, course.name]);

  const availableModes = useMemo(() => getPracticeModesForCourse(courseId), [courseId]);
  const activeModeLabel =
    availableModes.find((m) => m.id === practiceMode)?.label || 'Campur';

  // Build questions from Dropdown #1 (Material) then transform via Dropdown #2 (Practice Mode)
  const sessionQuestions = useMemo<Question[]>(() => {
    let raw: Question[] = activeLessonMeta.questions;
    let shouldShuffle = true;
    let cap: number | undefined = undefined;

    if (activeLessonMeta.id === '__search_hanzi__' && customSearchQuestion) {
      return adaptQuestionsToMode(
        [customSearchQuestion],
        practiceMode === 'mixed' ? 'writing' : practiceMode,
        allCourseQuestions,
        'zh'
      );
    }

    if (activeLessonMeta.id === '__mix__') {
      if (topicId.startsWith('unit:')) {
        const uid = topicId.slice(5);
        const u = course.units.find((x) => x.id === uid);
        raw = u ? u.lessons.flatMap((l) => (l.subModes ? l.subModes.flatMap((m) => m.questions) : l.questions)) : allCourseQuestions;
      } else {
        raw = allCourseQuestions;
      }
      cap = 8;
    } else if (activeLessonMeta.id === '__review__') {
      raw = weakQuestions;
    } else if (activeLessonMeta.subModes && activeLessonMeta.subModes.length > 0) {
      if (topicId === 'all') {
        raw = activeLessonMeta.subModes.flatMap((m) => m.questions);
        cap = 8;
      } else {
        const found = activeLessonMeta.subModes.find((m) => m.id === topicId);
        raw = found ? found.questions : activeLessonMeta.questions;
      }
    } else if (topicId.startsWith('unit:') && activeUnit) {
      raw = activeUnit.lessons.flatMap((l) => (l.subModes ? l.subModes.flatMap((m) => m.questions) : l.questions));
      cap = 8;
    } else {
      const isIntroWriting = activeLessonMeta.badge === 'writing' && practiceMode === 'mixed';
      shouldShuffle = !isIntroWriting || sessionSeed > 1;
      cap = raw.length > 8 ? 8 : undefined;
    }

    let ordered = shouldShuffle ? shuffle(raw) : [...raw];
    if (pinnedQuestionId) {
      const foundIdx = ordered.findIndex((q) => q.id === pinnedQuestionId);
      if (foundIdx > 0) {
        const [picked] = ordered.splice(foundIdx, 1);
        ordered = [picked, ...ordered];
      }
    }
    const sliced = cap ? ordered.slice(0, cap) : ordered;
    return adaptQuestionsToMode(sliced, practiceMode, allCourseQuestions, courseId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLessonMeta.id, courseId, topicId, practiceMode, sessionSeed, pinnedQuestionId, customSearchQuestion]);

  const currentQuestion = sessionQuestions[qIndex] || sessionQuestions[0];

  const resetSession = (lessonId: string, nextTopic = 'all') => {
    stopSpeaking();
    setFreestyleOpen(false);
    setActiveLessonId(lessonId);
    setTopicId(nextTopic);
    setCustomSearchQuestion(null);
    setPinnedQuestionId(null);
    setOpenMenu('none');
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setSessionScores([]);
    setLessonDone(false);
  };

  const handleSelectSearchHanzi = (char: string, pinyin: string, meaning: string) => {
    stopSpeaking();
    setFreestyleOpen(false);
    const q: Question = {
      id: `__search_${char}__`,
      type: 'writing',
      target: char,
      reading: pinyin,
      meaning,
      speechText: char,
      mnemonic: `Latihan tulis karakter ${char} (${pinyin}) — ${meaning}`,
    };
    setCourseId('zh');
    setPracticeMode('writing');
    setCustomSearchQuestion(q);
    setPinnedQuestionId(null);
    setActiveLessonId('__search_hanzi__');
    setTopicId('all');
    setOpenMenu('none');
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setSessionScores([]);
    setLessonDone(false);
  };

  const handleSelectSearchQuestion = (
    targetCourseId: CourseId,
    lessonId: string,
    questionId: string
  ) => {
    stopSpeaking();
    setFreestyleOpen(false);
    setCourseId(targetCourseId);
    setPracticeMode('mixed');
    setCustomSearchQuestion(null);
    setPinnedQuestionId(questionId);
    setActiveLessonId(lessonId);
    setTopicId('all');
    setOpenMenu('none');
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setSessionScores([]);
    setLessonDone(false);
  };

  const handleSelectTopic = (id: string) => {
    playTap();
    stopSpeaking();
    setOpenMenu('none');
    setCustomSearchQuestion(null);
    setPinnedQuestionId(null);
    if (id.startsWith('lesson:')) {
      const lid = id.slice(7);
      setActiveLessonId(lid);
      setTopicId('all');
    } else {
      setTopicId(id);
    }
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setSessionScores([]);
    setLessonDone(false);
  };

  const handleSelectMode = (mode: PracticeMode) => {
    playTap();
    stopSpeaking();
    setPracticeMode(mode);
    setOpenMenu('none');
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setSessionScores([]);
    setLessonDone(false);
  };

  const handleSelectCourse = (nextId: CourseId) => {
    const nextCourse = findCourse(nextId);
    setCourseId(nextId);
    setPracticeMode('mixed');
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

    if (
      activeLessonMeta.id !== '__review__' &&
      activeLessonMeta.id !== '__mix__' &&
      activeLessonMeta.id !== '__search_hanzi__'
    ) {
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
      resetSession('__mix__', topicId);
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

  const zhCourse = useMemo(() => findCourse('zh'), []);
  const freestyleRefQuestion = useMemo<Question | undefined>(() => {
    if (!freestyleTranslation || !freestyleTranslation.hanzi) return undefined;
    return {
      id: `__freestyle_${freestyleTranslation.hanzi}__`,
      type: 'writing',
      target: freestyleTranslation.hanzi,
      reading: freestyleTranslation.pinyin,
      meaning: freestyleTranslation.source,
      speechText: freestyleTranslation.hanzi,
    };
  }, [freestyleTranslation]);

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        onCloseMobile={() => {
          if (window.innerWidth < 960) setSidebarOpen(false);
        }}
        activeCourse={course}
        activeLessonId={activeLessonMeta.id}
        freestyleActive={freestyleOpen}
        progress={progress}
        weakCount={weakQuestions.length}
        onSelectCourse={handleSelectCourse}
        onSelectLesson={(id) => resetSession(id)}
        onStartReview={() => resetSession('__review__')}
        onStartMix={() => resetSession('__mix__')}
        onStartFreestyle={() => {
          stopSpeaking();
          setOpenMenu('none');
          setFreestyleOpen(true);
        }}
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
            {!sidebarOpen && (
              <span
                className="topbar-lesson-title"
                title={freestyleOpen ? 'Freestyle Indo → 中文' : activeLessonMeta.title}
                style={freestyleOpen ? undefined : { fontFamily: course.fontFamily }}
              >
                {freestyleOpen ? 'Freestyle Indo → 中文' : activeLessonMeta.title}
              </span>
            )}
          </div>

          {freestyleOpen ? (
            <div className="topbar-freestyle-label" aria-label="Mode Ketik Freestyle">
              Freestyle · Indo → 中文
            </div>
          ) : (
            <div className="progress-track" aria-label="Progres">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          )}

          <div className="topbar-right">
            <button
              type="button"
              className={`icon-btn freestyle-trigger-btn ${freestyleOpen ? 'active' : ''}`}
              onClick={() => {
                playTap();
                stopSpeaking();
                setOpenMenu('none');
                setFreestyleOpen((v) => !v);
              }}
              aria-label={
                freestyleOpen ? 'Kembali ke latihan' : 'Ketik Freestyle Indo ke Pinyin & Hanzi'
              }
              aria-pressed={freestyleOpen}
              title="Freestyle Indo → Hanzi (Ctrl/⌘ + J)"
            >
              <TranslateIcon size={18} />
            </button>
            <button
              type="button"
              className={`icon-btn search-trigger-btn ${searchOpen ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setOpenMenu('none');
                setSearchOpen(true);
              }}
              aria-label="Cari materi, pinyin, atau Hanzi"
              title="Cari (Ctrl/⌘ + K)"
            >
              <SearchIcon size={18} />
            </button>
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
          {!freestyleOpen && !lessonDone && (
            <div className="stage-subbar" ref={subbarRef}>
              <div className="subbar-left">
                {/* Dropdown #1: Deep Material / Sub-Topic */}
                {topicOptions.length > 0 && (
                  <div className="quiz-dropdown">
                    <button
                      type="button"
                      className={`quiz-dropdown-btn ${openMenu === 'topic' ? 'open' : ''}`}
                      onClick={() => {
                        playTap();
                        setOpenMenu((m) => (m === 'topic' ? 'none' : 'topic'));
                      }}
                      title={activeTopicLabel}
                      aria-haspopup="listbox"
                      aria-expanded={openMenu === 'topic'}
                    >
                      <span
                        className="quiz-dropdown-label"
                        style={
                          topicId === 'all' || topicId.startsWith('unit:')
                            ? undefined
                            : { fontFamily: course.fontFamily }
                        }
                      >
                        {activeTopicLabel}
                      </span>
                      <ChevronDownIcon size={14} />
                    </button>

                    {openMenu === 'topic' && (
                      <div className="quiz-dropdown-menu" role="listbox">
                        {topicOptions.map((opt) => {
                          const selected =
                            opt.id === topicId ||
                            (opt.id === `lesson:${activeLessonMeta.id}` && topicId === 'all');
                          const isMetaLabel = opt.id === 'all' || opt.id.startsWith('unit:');
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              title={opt.label}
                              className={`quiz-dropdown-item ${selected ? 'active' : ''}`}
                              style={isMetaLabel ? undefined : { fontFamily: course.fontFamily }}
                              onClick={() => handleSelectTopic(opt.id)}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Dropdown #2: Practice Mode (Campur / Writing / Listening / Baca / Susun) */}
                <div className="quiz-dropdown">
                  <button
                    type="button"
                    className={`quiz-dropdown-btn mode-dropdown-btn ${openMenu === 'mode' ? 'open' : ''} ${practiceMode !== 'mixed' ? 'has-mode' : ''}`}
                    onClick={() => {
                      playTap();
                      setOpenMenu((m) => (m === 'mode' ? 'none' : 'mode'));
                    }}
                    aria-haspopup="listbox"
                    aria-expanded={openMenu === 'mode'}
                  >
                    <span className="mode-prefix">Mode:</span>
                    <span className="quiz-dropdown-label">{activeModeLabel}</span>
                    <ChevronDownIcon size={14} />
                  </button>

                  {openMenu === 'mode' && (
                    <div className="quiz-dropdown-menu compact" role="listbox">
                      {availableModes.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          role="option"
                          aria-selected={practiceMode === m.id}
                          className={`quiz-dropdown-item ${practiceMode === m.id ? 'active' : ''}`}
                          onClick={() => handleSelectMode(m.id)}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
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

          {freestyleOpen ? (
            <FreestyleComposer
              onPracticeHanzi={handleSelectSearchHanzi}
              onTranslationChange={setFreestyleTranslation}
            />
          ) : lessonDone ? (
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
                  onClick={() => resetSession(activeLessonMeta.id, topicId)}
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
              key={`${activeLessonMeta.id}-${topicId}-${practiceMode}-${sessionSeed}-${currentQuestion.id}-${qIndex}`}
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
        course={freestyleOpen ? zhCourse : course}
        reference={freestyleOpen ? freestyleRefQuestion : lessonDone ? undefined : currentQuestion}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectHanzi={handleSelectSearchHanzi}
        onSelectQuestion={handleSelectSearchQuestion}
      />
    </div>
  );
}
