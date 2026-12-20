import { CourseId, Question } from '../types';

export type PracticeMode = 'mixed' | 'writing' | 'listening' | 'reading' | 'builder';

export const PRACTICE_MODES: { id: PracticeMode; label: string }[] = [
  { id: 'mixed', label: 'Campur' },
  { id: 'writing', label: 'Writing' },
  { id: 'listening', label: 'Listening' },
  { id: 'reading', label: 'Baca' },
  { id: 'builder', label: 'Susun' },
];

export function getPracticeModesForCourse(
  courseId: CourseId
): { id: PracticeMode; label: string }[] {
  if (courseId === 'en') {
    return [
      { id: 'mixed', label: 'Campur' },
      { id: 'reading', label: 'Grammar / Baca' },
      { id: 'listening', label: 'Listening' },
      { id: 'builder', label: 'Susun' },
    ];
  }
  return PRACTICE_MODES;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cleanMeaning(meaning: string, fallback?: string): string {
  const generic = /^(arti|bunyi|nama|bulan apa|angka berapa|berapa nilainya|berapa harganya)/i;
  if (generic.test(meaning.trim()) && fallback) return fallback;
  return meaning;
}

function pickDistractors(pool: string[], answer: string, count: number): string[] {
  const unique = Array.from(new Set(pool.filter((x) => x && x !== answer)));
  return shuffle(unique).slice(0, count);
}

/**
 * Dynamically adapts any set of curriculum items to the user's chosen PracticeMode
 * so every topic can be practiced as Writing, Listening, Reading (Choice), Builder, or Mixed.
 */
export function adaptQuestionsToMode(
  items: Question[],
  mode: PracticeMode,
  pool: Question[],
  courseId: CourseId
): Question[] {
  if (mode === 'mixed') {
    return items.map((q) => ({
      ...q,
      options: q.options ? shuffle(q.options) : undefined,
      tiles: q.tiles ? shuffle(q.tiles) : undefined,
    }));
  }

  if (mode === 'writing') {
    if (courseId === 'en') {
      return adaptQuestionsToMode(items, 'reading', pool, courseId);
    }
    return items.map((q) => ({
      ...q,
      type: 'writing',
      meaning: cleanMeaning(q.meaning, q.answer),
    }));
  }

  if (mode === 'listening') {
    const targetPool = pool.map((p) => p.target);
    return items.map((q) => {
      if (q.type === 'listening' && q.options && q.answer) {
        return { ...q, options: shuffle(q.options) };
      }
      const distractors = pickDistractors(targetPool, q.target, 3);
      return {
        ...q,
        type: 'listening',
        meaning: cleanMeaning(q.meaning, q.answer),
        options: shuffle([q.target, ...distractors]),
        answer: q.target,
      };
    });
  }

  if (mode === 'reading') {
    const meaningPool = pool.map((p) => cleanMeaning(p.meaning, p.answer)).filter(Boolean);
    return items.map((q) => {
      if (q.type === 'choice' && q.options && q.answer) {
        return { ...q, options: shuffle(q.options) };
      }
      const correctMeaning = cleanMeaning(q.meaning, q.answer);
      const distractors = pickDistractors(meaningPool, correctMeaning, 3);
      return {
        ...q,
        type: 'choice',
        meaning: 'Pilih arti yang tepat',
        options: shuffle([correctMeaning, ...distractors]),
        answer: correctMeaning,
      };
    });
  }

  // mode === 'builder'
  const nativeBuilders = items.filter((q) => q.type === 'builder' && q.tiles);
  const multiPartItems = items.filter((q) => {
    if (q.type === 'builder') return false;
    if (courseId === 'en') return q.target.trim().split(/\s+/).length >= 2;
    return Array.from(q.target).length >= 2;
  });

  const charPool = pool.flatMap((p) =>
    courseId === 'en' ? p.target.trim().split(/\s+/) : Array.from(p.target)
  );

  const converted: Question[] = multiPartItems.map((q) => {
    const parts = courseId === 'en' ? q.target.trim().split(/\s+/) : Array.from(q.target);
    const extra = pickDistractors(charPool, parts[0], 2).filter((x) => !parts.includes(x));
    return {
      ...q,
      type: 'builder',
      meaning: cleanMeaning(q.meaning, q.answer),
      tiles: shuffle([...parts, ...extra.slice(0, 1)]),
      answer: q.target,
    };
  });

  const combined = [
    ...nativeBuilders.map((q) => ({ ...q, tiles: q.tiles ? shuffle(q.tiles) : undefined })),
    ...converted,
  ];

  // Fallback if all items are single characters (e.g. 一 二 三): keep as listening/choice mix
  if (combined.length === 0) {
    return adaptQuestionsToMode(items, 'listening', pool, courseId);
  }
  return combined;
}
