export type CourseId = 'zh' | 'en' | 'ja' | 'ko';

export type QuestionType = 'writing' | 'choice' | 'listening' | 'builder';

export interface Question {
  id: string;
  type: QuestionType;
  /** Primary target character, word, or phrase */
  target: string;
  /** Phonetic / romaji / pronunciation guide */
  reading?: string;
  /** Short meaning in Indonesian */
  meaning: string;
  /** Spoken text for AI voice (defaults to target) */
  speechText?: string;
  /** Multiple choice options (for choice & listening) */
  options?: string[];
  /** Correct answer string (for choice, listening, builder) */
  answer?: string;
  /** Word/syllable tiles for builder */
  tiles?: string[];
  /** Number of strokes hint for writing */
  strokes?: number;
  /** Short tone/phonetic tag e.g. 'Nada 2 ↗' */
  tone?: string;
  /** Ultra-short visual mnemonic or learning tip */
  mnemonic?: string;
}

export interface SubQuizMode {
  id: string;
  label: string;
  questions: Question[];
}

export interface Lesson {
  id: string;
  title: string;
  badge: 'writing' | 'quiz' | 'mixed';
  questions: Question[];
  /** Optional contextual dropdown modes (e.g. various number quiz topics) */
  subModes?: SubQuizMode[];
}

export interface Unit {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: CourseId;
  name: string;
  nativeName: string;
  scriptBadge: string;
  langCode: string;
  ttsCode: string;
  fontFamily: string;
  rtl?: boolean;
  units: Unit[];
}

export interface Point {
  /** Normalized 0..1 relative to canvas width/height */
  x: number;
  y: number;
  /** Timestamp ms for velocity-based auto pressure */
  t: number;
  /** Hardware stylus pressure 0..1 when available */
  p?: number;
}

export type Stroke = Point[];

export interface ProgressState {
  xp: number;
  streak: number;
  lastActiveDate: string;
  completedLessons: Record<string, number>; // lessonId -> best accuracy 0..100
  weakItems: Record<string, number>; // questionId -> miss count
  soundMuted: boolean;
}
