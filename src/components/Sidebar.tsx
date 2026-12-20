import React from 'react';
import { Course, CourseId, ProgressState } from '../types';
import { COURSES } from '../data/curriculum';
import { CheckIcon, PenIcon, RefreshIcon, ShuffleIcon, SparkleIcon } from './Icons';
import { playTap } from '../utils/sfx';

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  activeCourse: Course;
  activeLessonId: string;
  progress: ProgressState;
  weakCount: number;
  onSelectCourse: (id: CourseId) => void;
  onSelectLesson: (lessonId: string) => void;
  onStartReview: () => void;
  onStartMix: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onCloseMobile,
  activeCourse,
  activeLessonId,
  progress,
  weakCount,
  onSelectCourse,
  onSelectLesson,
  onStartReview,
  onStartMix,
}) => {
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
            <span className="brand-dot" />
            <span className="brand-name">LingoFlow</span>
          </div>

          <div className="course-grid" role="tablist" aria-label="Bahasa">
            {COURSES.map((c) => {
              const active = c.id === activeCourse.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`course-pill ${active ? 'active' : ''}`}
                  onClick={() => {
                    playTap();
                    onSelectCourse(c.id);
                  }}
                >
                  <span className="course-glyph" style={{ fontFamily: c.fontFamily }}>
                    {c.scriptBadge}
                  </span>
                  <span className="course-label">{c.name}</span>
                </button>
              );
            })}
          </div>

          <div className="quick-modes">
            <button
              type="button"
              className={`mix-btn ${activeLessonId === '__mix__' ? 'active' : ''}`}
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
                className={`review-btn ${activeLessonId === '__review__' ? 'active' : ''}`}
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
            {activeCourse.units.map((unit) => (
              <div key={unit.id} className="unit-group">
                <div className="unit-title">{unit.title}</div>
                <div className="lesson-list">
                  {unit.lessons.map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    const best = progress.completedLessons[lesson.id];
                    const done = typeof best === 'number';
                    return (
                      <button
                        key={lesson.id}
                        type="button"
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
                          style={{ fontFamily: activeCourse.fontFamily }}
                        >
                          {lesson.title}
                        </span>
                        {done && <span className="lesson-score">{best}%</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};
