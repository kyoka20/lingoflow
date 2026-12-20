import { useEffect, useMemo, useState } from 'react';
import { CourseId, Lesson, ProgressState, Question } from './types';
import { COURSES, findCourse } from './data/curriculum';
import { Sidebar } from './components/Sidebar';
import { LessonStage } from './components/LessonStage';
import { BoltIcon, FlameIcon, SidebarToggleIcon, VolumeMuteIcon } from './components/Icons';
import { playComplete, playTap, setSfxMuted } from './utils/sfx';
import { stopSpeaking } from './utils/aiVoice';

const STORAGE_KEY = 'lingoflow_progress_v1';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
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

export default function App() {
  const [courseId, setCourseId] = useState<CourseId>('ja');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  const course = useMemo(() => findCourse(courseId), [courseId]);
  const allLessons = useMemo(
    () => course.units.flatMap((u) => u.lessons),
    [course]
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(() => COURSES[0].units[0].lessons[0].id);
  const [qIndex, setQIndex] = useState<number>(0);
  const [sessionScores, setSessionScores] = useState<number[]>([]);
  const [lessonDone, setLessonDone] = useState<boolean>(false);

  // Sync mute state & localStorage
  useEffect(() => {
    setSfxMuted(progress.soundMuted);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  // Weak items in active course for smart SRS review
  const weakQuestions = useMemo<Question[]>(() => {
    const allQ = allLessons.flatMap((l) => l.questions);
    return allQ.filter((q) => (progress.weakItems[q.id] || 0) > 0);
  }, [allLessons, progress.weakItems]);

  const activeLesson: Lesson = useMemo(() => {
    if (activeLessonId === '__review__' && weakQuestions.length > 0) {
      return {
        id: '__review__',
        title: 'Review',
        badge: 'mixed',
        questions: weakQuestions,
      };
    }
    return allLessons.find((l) => l.id === activeLessonId) || allLessons[0];
  }, [activeLessonId, allLessons, weakQuestions]);

  const currentQuestion = activeLesson.questions[qIndex] || activeLesson.questions[0];

  const resetSession = (lessonId: string) => {
    stopSpeaking();
    setActiveLessonId(lessonId);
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

  const handleNext = () => {
    playTap();
    stopSpeaking();
    if (qIndex + 1 < activeLesson.questions.length) {
      setQIndex((i) => i + 1);
      return;
    }

    // Lesson complete
    const avg = sessionScores.length
      ? Math.round(sessionScores.reduce((a, b) => a + b, 0) / sessionScores.length)
      : 100;

    if (activeLesson.id !== '__review__') {
      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + 25,
        completedLessons: {
          ...prev.completedLessons,
          [activeLesson.id]: Math.max(prev.completedLessons[activeLesson.id] || 0, avg),
        },
      }));
    }

    playComplete();
    setLessonDone(true);
  };

  const handleGoNextLesson = () => {
    playTap();
    const idx = allLessons.findIndex((l) => l.id === activeLesson.id);
    const next = allLessons[idx + 1] || allLessons[0];
    resetSession(next.id);
  };

  const progressPct = lessonDone
    ? 100
    : Math.round(((qIndex + (sessionScores[qIndex] !== undefined ? 1 : 0)) / Math.max(1, activeLesson.questions.length)) * 100);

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
        activeLessonId={activeLesson.id}
        progress={progress}
        weakCount={weakQuestions.length}
        onSelectCourse={handleSelectCourse}
        onSelectLesson={resetSession}
        onStartReview={() => resetSession('__review__')}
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
              {activeLesson.title}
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
          </div>
        </header>

        <main className="main-area">
          {lessonDone ? (
            <div className="complete-card">
              <div className="complete-ring">
                <span>{avgScore}%</span>
              </div>
              <div className="complete-title" style={{ fontFamily: course.fontFamily }}>
                {activeLesson.title}
              </div>
              <div className="complete-stats">
                <span className="stat-chip xp">
                  <BoltIcon size={14} />
                  <span>+25 XP</span>
                </span>
              </div>
              <div className="complete-actions">
                <button type="button" className="btn-secondary" onClick={() => resetSession(activeLesson.id)}>
                  Ulang
                </button>
                <button type="button" className="btn-primary" onClick={handleGoNextLesson}>
                  Lanjut
                </button>
              </div>
            </div>
          ) : (
            <LessonStage
              course={course}
              question={currentQuestion}
              onResult={handleResult}
              onNext={handleNext}
            />
          )}
        </main>
      </div>
    </div>
  );
}
