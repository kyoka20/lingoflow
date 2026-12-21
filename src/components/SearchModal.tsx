import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CourseId } from '../types';
import { COURSES } from '../data/curriculum';
import { HANZI_DICT } from '../data/hanziDict';
import { HANZI_INSIGHTS } from '../data/hanziInsights';
import { CloseIcon, PenIcon, SearchIcon, SparkleIcon } from './Icons';
import { playTap } from '../utils/sfx';

type SearchFilter = 'all' | 'hanzi' | CourseId;

interface SearchEntry {
  key: string;
  kind: 'hanzi' | 'question';
  courseId: CourseId;
  courseBadge: string;
  courseName: string;
  fontFamily: string;
  target: string;
  reading?: string;
  meaning: string;
  meta: string;
  lessonId?: string;
  questionId?: string;
  questionType?: string;
  haystack: string;
  words: string[];
  normTarget: string;
  normReading: string;
  normReadingCompact: string;
  normMeaning: string;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectHanzi: (char: string, pinyin: string, meaning: string) => void;
  onSelectQuestion: (courseId: CourseId, lessonId: string, questionId: string) => void;
}

const FILTER_OPTIONS: { id: SearchFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'hanzi', label: 'Tulis Hanzi' },
  { id: 'zh', label: 'Mandarin' },
  { id: 'en', label: 'Inggris' },
  { id: 'ja', label: 'Jepang' },
  { id: 'ko', label: 'Korea' },
];

const QUICK_SUGGESTIONS = ['dia ta', 'you punya', 'ni kamu', 'wo saya', 'present perfect'];

const CORE_HANZI_FALLBACK: Record<string, { pinyin: string; meaning: string }> = {
  你: { pinyin: 'nǐ', meaning: 'Kamu / Anda' },
  我: { pinyin: 'wǒ', meaning: 'Saya / Aku' },
  他: { pinyin: 'tā', meaning: 'Dia (laki-laki / umum)' },
  她: { pinyin: 'tā', meaning: 'Dia (perempuan)' },
  它: { pinyin: 'tā', meaning: 'Dia / Itu (benda / hewan)' },
  们: { pinyin: 'men', meaning: 'Akhiran jamak (kami/kalian/mereka)' },
  有: { pinyin: 'yǒu', meaning: 'Punya / Ada' },
};

/** Normalize text for tone-insensitive pinyin & Indonesian search */
function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const zhCourse = COURSES.find((c) => c.id === 'zh');
  const zhFont = zhCourse?.fontFamily || '"Noto Sans SC", sans-serif';

  // 1. Merge HANZI_DICT + HANZI_INSIGHTS + core pronoun fallbacks for complete Hanzi writing search
  const mergedHanzi = new Map<string, { pinyin: string; meaning: string }>();
  for (const [char, info] of Object.entries(HANZI_DICT)) {
    mergedHanzi.set(char, { pinyin: info.pinyin, meaning: info.meaning });
  }
  for (const [char, info] of Object.entries(HANZI_INSIGHTS)) {
    if (info.pinyin && info.meaning) {
      mergedHanzi.set(char, { pinyin: info.pinyin, meaning: info.meaning });
    }
  }
  for (const [char, info] of Object.entries(CORE_HANZI_FALLBACK)) {
    if (!mergedHanzi.has(char)) {
      mergedHanzi.set(char, info);
    }
  }

  for (const [char, info] of mergedHanzi.entries()) {
    const normReading = normalizeText(info.pinyin);
    const normReadingCompact = normReading.replace(/\s+/g, '');
    const normMeaning = normalizeText(info.meaning);
    const haystack = `${char.toLowerCase()} ${normReading} ${normReadingCompact} ${normMeaning} tulis hanzi mandarin`;
    entries.push({
      key: `hanzi:${char}`,
      kind: 'hanzi',
      courseId: 'zh',
      courseBadge: '中',
      courseName: 'Mandarin',
      fontFamily: zhFont,
      target: char,
      reading: info.pinyin,
      meaning: info.meaning,
      meta: 'Latihan Tulis Hanzi',
      haystack,
      words: Array.from(new Set(haystack.split(' ').filter(Boolean))),
      normTarget: char.toLowerCase(),
      normReading,
      normReadingCompact,
      normMeaning,
    });
  }

  // 2. Index every curriculum question across all courses (incl. subModes)
  for (const course of COURSES) {
    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        const list = lesson.subModes
          ? lesson.subModes.flatMap((m) => m.questions)
          : lesson.questions;
        for (const q of list) {
          const normTarget = normalizeText(q.target);
          const normReading = normalizeText(q.reading || '');
          const normReadingCompact = normReading.replace(/\s+/g, '');
          const normMeaning = normalizeText(q.meaning);
          const normAnswer = normalizeText(q.answer || '');
          const normMnemonic = normalizeText(q.mnemonic || '');
          const normLesson = normalizeText(`${unit.title} ${lesson.title}`);
          const haystack = `${q.target.toLowerCase()} ${normTarget} ${normReading} ${normReadingCompact} ${normMeaning} ${normAnswer} ${normMnemonic} ${normLesson}`;
          entries.push({
            key: `q:${course.id}:${lesson.id}:${q.id}`,
            kind: 'question',
            courseId: course.id,
            courseBadge: course.scriptBadge,
            courseName: course.name,
            fontFamily: course.fontFamily,
            target: q.target,
            reading: q.reading,
            meaning: q.meaning,
            meta: `${course.name} · ${lesson.title}`,
            lessonId: lesson.id,
            questionId: q.id,
            questionType: q.type,
            haystack,
            words: Array.from(new Set(haystack.split(' ').filter(Boolean))),
            normTarget,
            normReading,
            normReadingCompact,
            normMeaning,
          });
        }
      }
    }
  }

  return entries;
}

const SEARCH_INDEX = buildSearchIndex();

function isCjkToken(tok: string): boolean {
  return /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(tok);
}

function tokenMatchesEntry(entry: SearchEntry, tok: string): boolean {
  if (isCjkToken(tok)) {
    return entry.target.includes(tok) || entry.haystack.includes(tok);
  }
  // Short Latin tokens (e.g. "dia", "ta", "ni", "wo") must match whole word or reading prefix
  // so "dia" never matches "tidak"/"hadiah" and "ta" never matches "tahu"/"mata"
  if (tok.length <= 3) {
    if (entry.words.includes(tok)) return true;
    if (entry.normReadingCompact === tok) return true;
    if (tok.length >= 2 && entry.normReading.split(' ').some((w) => w.startsWith(tok))) {
      return entry.normReading.split(' ').includes(tok);
    }
    return false;
  }
  return entry.haystack.includes(tok);
}

function scoreEntry(entry: SearchEntry, queryNorm: string, tokens: string[]): number {
  let score = entry.kind === 'hanzi' ? 50 : 0;
  const queryCompact = queryNorm.replace(/\s+/g, '');

  if (entry.normTarget === queryNorm || entry.target.toLowerCase() === queryNorm) score += 220;
  if (entry.normReading === queryNorm || entry.normReadingCompact === queryCompact) score += 200;
  if (entry.normMeaning === queryNorm) score += 180;

  for (const tok of tokens) {
    if (entry.normReading === tok || entry.normReadingCompact === tok) score += 110;
    else if (entry.normReading.split(' ').includes(tok)) score += 75;
    else if (entry.normReading.startsWith(tok) || entry.normReadingCompact.startsWith(tok)) score += 45;

    if (entry.normMeaning.split(' ').includes(tok)) score += 90;
    else if (entry.normMeaning.includes(tok)) score += 40;

    if (entry.target.toLowerCase().includes(tok)) score += 55;
  }

  if (entry.kind === 'question' && entry.questionType === 'writing') {
    score += 20;
  }
  return score;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onSelectHanzi,
  onSelectQuestion,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const queryNorm = normalizeText(query);
    if (!queryNorm) {
      // Show a few useful starter Hanzi when empty
      return SEARCH_INDEX.filter((e) =>
        filter === 'all' || filter === 'hanzi'
          ? e.kind === 'hanzi' && ['我', '你', '他', '她', '它', '有', '好', '是', '不', '去'].includes(e.target)
          : e.courseId === filter
      ).slice(0, 10);
    }

    const tokens = queryNorm.split(' ').filter(Boolean);
    const matched: { entry: SearchEntry; score: number }[] = [];

    for (const entry of SEARCH_INDEX) {
      if (filter === 'hanzi' && entry.kind !== 'hanzi') continue;
      if (filter !== 'all' && filter !== 'hanzi' && entry.courseId !== filter) continue;

      const allMatch = tokens.every((tok) => tokenMatchesEntry(entry, tok));
      if (!allMatch) continue;

      matched.push({ entry, score: scoreEntry(entry, queryNorm, tokens) });
    }

    matched.sort((a, b) => b.score - a.score);
    return matched.slice(0, 30).map((m) => m.entry);
  }, [query, filter]);

  if (!open) return null;

  const handlePick = (entry: SearchEntry) => {
    playTap();
    if (entry.kind === 'hanzi') {
      onSelectHanzi(entry.target, entry.reading || '', entry.meaning);
    } else if (entry.lessonId && entry.questionId) {
      onSelectQuestion(entry.courseId, entry.lessonId, entry.questionId);
    }
    onClose();
  };

  return (
    <div
      className="search-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Cari materi, Hanzi, atau pinyin"
      >
        <div className="search-input-row">
          <SearchIcon size={18} className="search-input-icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari arti Indo, pinyin, atau Hanzi (mis. you punya, ni hao)…"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Hapus pencarian"
            >
              <CloseIcon size={15} />
            </button>
          )}
          <button
            type="button"
            className="search-close-btn"
            onClick={onClose}
            aria-label="Tutup pencarian"
          >
            Esc
          </button>
        </div>

        <div className="search-filters" role="tablist" aria-label="Filter pencarian">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={filter === opt.id}
              className={`search-filter-chip ${filter === opt.id ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setFilter(opt.id);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {!query && (
          <div className="search-suggestions">
            <span className="search-hint-label">Coba cari:</span>
            {QUICK_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                className="search-suggestion-chip"
                onClick={() => {
                  playTap();
                  setQuery(s);
                  inputRef.current?.focus();
                }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="search-results" role="listbox" aria-label="Hasil pencarian">
          {results.length === 0 ? (
            <div className="search-empty">
              Tidak ditemukan hasil untuk <strong>“{query}”</strong>. Coba pinyin tanpa nada
              (mis. <code>you</code>) atau kata kunci singkat.
            </div>
          ) : (
            results.map((entry) => (
              <button
                key={entry.key}
                type="button"
                role="option"
                className="search-result-item"
                onClick={() => handlePick(entry)}
              >
                <span
                  className={`search-result-icon ${entry.kind === 'hanzi' ? 'hanzi' : ''}`}
                  style={entry.kind === 'hanzi' ? { fontFamily: entry.fontFamily } : undefined}
                >
                  {entry.kind === 'hanzi' ? (
                    entry.target
                  ) : entry.questionType === 'writing' ? (
                    <PenIcon size={15} />
                  ) : (
                    <SparkleIcon size={15} />
                  )}
                </span>

                <span className="search-result-body">
                  <span className="search-result-top">
                    <span
                      className="search-result-target"
                      style={{ fontFamily: entry.fontFamily }}
                    >
                      {entry.target}
                    </span>
                    {entry.reading && (
                      <span className="search-result-reading">{entry.reading}</span>
                    )}
                  </span>
                  <span className="search-result-meaning">{entry.meaning}</span>
                  <span className="search-result-meta">{entry.meta}</span>
                </span>

                <span className={`search-result-badge ${entry.kind === 'hanzi' ? 'write' : ''}`}>
                  {entry.kind === 'hanzi' ? 'Tulis' : entry.courseBadge}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
