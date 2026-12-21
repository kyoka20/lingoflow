import React, { useEffect, useRef, useState } from 'react';
import { Course, CourseId, ProgressState } from '../types';
import { COURSES } from '../data/curriculum';
import {
  CheckIcon,
  ChevronDownIcon,
  LingoFlowLogo,
  PenIcon,
  RefreshIcon,
  ShuffleIcon,
  SparkleIcon,
  TranslateIcon,
} from './Icons';
import { playTap } from '../utils/sfx';

const INITIAL_VISIBLE_LESSONS = 3;
const LOAD_MORE_STEP = 5;

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  activeCourse: Course;
  activeLessonId: string;
  freestyleActive: boolean;
  progress: ProgressState;
  weakCount: number;
  onSelectCourse: (id: CourseId) => void;
  onSelectLesson: (lessonId: string) => void;
  onStartReview: () => void;
  onStartMix: () => void;
  onStartFreestyle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onCloseMobile,
  activeCourse,
  activeLessonId,
  freestyleActive,
  progress,
  weakCount,
  onSelectCourse,
  onSelectLesson,
  onStartReview,
  onStartMix,
  onStartFreestyle,
}) => {
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close language dropdown on outside click or Escape key
  useEffect(() => {
    if (!courseMenuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCourseMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCourseMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [courseMenuOpen]);

  // Ensure the active lesson is visible when switching lessons or courses
  useEffect(() => {
    if (!activeLessonId || activeLessonId.startsWith('__')) return;
    const targetUnit = activeCourse.units.find((u) =>
      u.lessons.some((l) => l.id === activeLessonId),
    );
    if (!targetUnit) return;

    const activeIdx = targetUnit.lessons.findIndex((l) => l.id === activeLessonId);
    if (activeIdx < INITIAL_VISIBLE_LESSONS) return;

    const unitKey = `${activeCourse.id}:${targetUnit.id}`;
    setVisibleCounts((prev) => {
      const current = prev[unitKey] ?? INITIAL_VISIBLE_LESSONS;
      if (activeIdx < current) return prev;
      return { ...prev, [unitKey]: activeIdx + 1 };
    });
  }, [activeCourse, activeLessonId]);

  const toggleUnit = (unitKey: string) => {
    playTap();
    setCollapsedUnits((prev) => ({
      ...prev,
      [unitKey]: !prev[unitKey],
    }));
  };

  const handleLoadMore = (unitKey: string, currentVisible: number, step: number) => {
    playTap();
    setVisibleCounts((prev) => ({
      ...prev,
      [unitKey]: currentVisible + step,
    }));
  };

  const handleCollapseLessons = (unitKey: string) => {
    playTap();
    setVisibleCounts((prev) => ({
      ...prev,
      [unitKey]: INITIAL_VISIBLE_LESSONS,
    }));
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : 'closed'}`} aria-label="Menu Pembelajaran">
        <div className="sidebar-inner">
          <div className="brand-row">
            <LingoFlowLogo size={26} className="brand-logo" />
            <span className="brand-name">LingoFlow</span>
          </div>

          <div className="course-dropdown" ref={dropdownRef}>
            <button
              type="button"
              className={`course-dropdown-btn ${courseMenuOpen ? 'open' : ''}`}
              aria-expanded={courseMenuOpen}
              aria-haspopup="listbox"
              aria-controls="sidebar-course-listbox"
              onClick={() => {
                playTap();
                setCourseMenuOpen((v) => !v);
              }}
            >
              <span className="course-dropdown-current">
                <span className="course-glyph" style={{ fontFamily: activeCourse.fontFamily }}>
                  {activeCourse.scriptBadge}
                </span>
                <span className="course-label">{activeCourse.name}</span>
              </span>
              <ChevronDownIcon
                size={15}
                className={`course-dropdown-chevron ${courseMenuOpen ? 'open' : ''}`}
              />
            </button>

            {courseMenuOpen && (
              <div
                id="sidebar-course-listbox"
                className="course-dropdown-menu"
                role="listbox"
                aria-label="Bahasa"
              >
                {COURSES.map((c) => {
                  const active = c.id === activeCourse.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`course-dropdown-option ${active ? 'active' : ''}`}
                      onClick={() => {
                        playTap();
                        onSelectCourse(c.id);
                        setCourseMenuOpen(false);
                      }}
                    >
                      <span className="course-dropdown-option-main">
                        <span className="course-glyph" style={{ fontFamily: c.fontFamily }}>
                          {c.scriptBadge}
                        </span>
                        <span className="course-label">{c.name}</span>
                      </span>
                      {active && (
                        <span className="course-dropdown-check" aria-hidden="true">
                          <CheckIcon size={14} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="quick-modes">
            <button
              type="button"
              className={`freestyle-nav-btn ${freestyleActive ? 'active' : ''}`}
              onClick={() => {
                playTap();
                onStartFreestyle();
                onCloseMobile();
              }}
            >
              <TranslateIcon size={14} />
              <span>Freestyle Indo → 中文</span>
            </button>

            <button
              type="button"
              className={`mix-btn ${!freestyleActive && activeLessonId === '__mix__' ? 'active' : ''}`}
              onClick={() => {
                playTap();
                onStartMix();
                onCloseMobile();
              }}
            >
              <ShuffleIcon size={14} />
              <span>Mix Acak</span>
            </button>

            {weakCount > 0 && (
              <button
                type="button"
                className={`review-btn ${!freestyleActive && activeLessonId === '__review__' ? 'active' : ''}`}
                onClick={() => {
                  playTap();
                  onStartReview();
                  onCloseMobile();
                }}
              >
                <RefreshIcon size={14} />
                <span>Review</span>
                <span className="review-count">{weakCount}</span>
              </button>
            )}
          </div>

          <nav className="unit-list">
            {activeCourse.units.map((unit) => {
              const unitKey = `${activeCourse.id}:${unit.id}`;
              const isCollapsed = Boolean(collapsedUnits[unitKey]);
              const listId = `unit-lessons-${unit.id}`;
              const totalLessons = unit.lessons.length;
              const visibleCount = visibleCounts[unitKey] ?? INITIAL_VISIBLE_LESSONS;
              const visibleLessons = unit.lessons.slice(0, visibleCount);
              const remaining = totalLessons - visibleLessons.length;
              const loadStep = remaining > 3 ? Math.min(LOAD_MORE_STEP, remaining) : remaining;

              return (
                <div key={unit.id} className="unit-group">
                  <button
                    type="button"
                    className={`unit-title ${isCollapsed ? 'collapsed' : ''}`}
                    aria-expanded={!isCollapsed}
                    aria-controls={listId}
                    onClick={() => toggleUnit(unitKey)}
                  >
                    <span className="unit-title-text" title={unit.title}>
                      {unit.title}
                    </span>
                    <span className="unit-title-meta">
                      <span className="unit-count">{totalLessons}</span>
                      <ChevronDownIcon
                        size={13}
                        className={`unit-chevron ${isCollapsed ? 'collapsed' : ''}`}
                      />
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div id={listId} className="lesson-list">
                      {visibleLessons.map((lesson) => {
                        const isActive = !freestyleActive && lesson.id === activeLessonId;
                        const best = progress.completedLessons[lesson.id];
                        const done = typeof best === 'number';
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            aria-current={isActive ? 'true' : undefined}
                            className={`lesson-item ${isActive ? 'active' : ''} ${done ? 'done' : ''}`}
                            onClick={() => {
                              playTap();
                              onSelectLesson(lesson.id);
                              onCloseMobile();
                            }}
                          >
                            <span className="lesson-icon">
                              {done ? (
                                <CheckIcon size={14} />
                              ) : lesson.badge === 'writing' ? (
                                <PenIcon size={14} />
                              ) : (
                                <SparkleIcon size={14} />
                              )}
                            </span>
                            <span
                              className="lesson-name"
                              title={lesson.title}
                              style={{ fontFamily: activeCourse.fontFamily }}
                            >
                              {lesson.title}
                            </span>
                            {done && <span className="lesson-score">{best}%</span>}
                          </button>
                        );
                      })}

                      {totalLessons > INITIAL_VISIBLE_LESSONS && remaining > 0 && (
                        <button
                          type="button"
                          className="load-more-btn"
                          onClick={() => handleLoadMore(unitKey, visibleLessons.length, loadStep)}
                        >
                          <ChevronDownIcon size={13} />
                          <span>Tampilkan +{loadStep} materi lainnya</span>
                        </button>
                      )}

                      {totalLessons > INITIAL_VISIBLE_LESSONS && remaining === 0 && (
                        <button
                          type="button"
                          className="load-more-btn collapse"
                          onClick={() => handleCollapseLessons(unitKey)}
                        >
                          <ChevronDownIcon size={13} className="rotated" />
                          <span>Tampilkan lebih sedikit</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
};
