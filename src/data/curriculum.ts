import { Course } from '../types';

export const COURSES: Course[] = [
  {
    id: 'ja',
    name: 'Jepang',
    nativeName: '日本語',
    scriptBadge: 'あ',
    langCode: 'ja-JP',
    ttsCode: 'ja',
    fontFamily: '"Noto Sans JP", sans-serif',
    units: [
      {
        id: 'ja-u1',
        title: 'Hiragana Vokal',
        lessons: [
          {
            id: 'ja-l1',
            title: 'あ い う え お',
            badge: 'writing',
            questions: [
              { id: 'ja-q1', type: 'writing', target: 'あ', reading: 'a', meaning: 'Vokal "a"', strokes: 3 },
              { id: 'ja-q2', type: 'writing', target: 'い', reading: 'i', meaning: 'Vokal "i"', strokes: 2 },
              { id: 'ja-q3', type: 'listening', target: 'う', reading: 'u', meaning: 'Vokal "u"', options: ['あ', 'い', 'う', 'お'], answer: 'う' },
              { id: 'ja-q4', type: 'writing', target: 'う', reading: 'u', meaning: 'Vokal "u"', strokes: 2 },
              { id: 'ja-q5', type: 'choice', target: 'え', reading: 'e', meaning: 'Bunyi huruf ini', options: ['a', 'i', 'e', 'o'], answer: 'e' },
              { id: 'ja-q6', type: 'writing', target: 'お', reading: 'o', meaning: 'Vokal "o"', strokes: 3 },
            ],
          },
          {
            id: 'ja-l2',
            title: 'か き く け こ',
            badge: 'mixed',
            questions: [
              { id: 'ja-q7', type: 'writing', target: 'か', reading: 'ka', meaning: 'Suku kata "ka"', strokes: 3 },
              { id: 'ja-q8', type: 'writing', target: 'き', reading: 'ki', meaning: 'Suku kata "ki"', strokes: 4 },
              { id: 'ja-q9', type: 'listening', target: 'く', reading: 'ku', meaning: 'Suku kata "ku"', options: ['か', 'き', 'く', 'こ'], answer: 'く' },
              { id: 'ja-q10', type: 'builder', target: 'あか', reading: 'aka', meaning: 'Merah', tiles: ['あ', 'か', 'き', 'お'], answer: 'あか' },
              { id: 'ja-q11', type: 'writing', target: 'こ', reading: 'ko', meaning: 'Suku kata "ko"', strokes: 2 },
              { id: 'ja-q12', type: 'builder', target: 'いけ', reading: 'ike', meaning: 'Kolam', tiles: ['け', 'い', 'あ', 'く'], answer: 'いけ' },
            ],
          },
        ],
      },
      {
        id: 'ja-u2',
        title: 'Kanji & Frasa',
        lessons: [
          {
            id: 'ja-l3',
            title: 'Kanji Alam',
            badge: 'writing',
            questions: [
              { id: 'ja-q13', type: 'writing', target: '日', reading: 'nichi / hi', meaning: 'Matahari / Hari', strokes: 4 },
              { id: 'ja-q14', type: 'writing', target: '月', reading: 'getsu / tsuki', meaning: 'Bulan', strokes: 4 },
              { id: 'ja-q15', type: 'choice', target: '水', reading: 'mizu', meaning: 'Arti kanji', options: ['Api', 'Air', 'Pohon', 'Gunung'], answer: 'Air' },
              { id: 'ja-q16', type: 'writing', target: '水', reading: 'mizu', meaning: 'Air', strokes: 4 },
              { id: 'ja-q17', type: 'writing', target: '山', reading: 'yama', meaning: 'Gunung', strokes: 3 },
              { id: 'ja-q18', type: 'listening', target: '火', reading: 'hi', meaning: 'Api', options: ['日', '月', '火', '木'], answer: '火' },
            ],
          },
          {
            id: 'ja-l4',
            title: 'Salam Harian',
            badge: 'quiz',
            questions: [
              { id: 'ja-q19', type: 'listening', target: 'おはよう', reading: 'ohayou', meaning: 'Selamat pagi', options: ['Selamat pagi', 'Terima kasih', 'Selamat malam', 'Permisi'], answer: 'Selamat pagi' },
              { id: 'ja-q20', type: 'choice', target: 'ありがとう', reading: 'arigatou', meaning: 'Arti frasa', options: ['Sampai jumpa', 'Terima kasih', 'Maaf', 'Halo'], answer: 'Terima kasih' },
              { id: 'ja-q21', type: 'builder', target: 'こんにちは', reading: 'konnichiwa', meaning: 'Halo / Selamat siang', tiles: ['こ', 'ん', 'に', 'ち', 'は', 'か'], answer: 'こんにちは' },
              { id: 'ja-q22', type: 'writing', target: 'あい', reading: 'ai', meaning: 'Cinta', strokes: 5 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ko',
    name: 'Korea',
    nativeName: '한국어',
    scriptBadge: '한',
    langCode: 'ko-KR',
    ttsCode: 'ko',
    fontFamily: '"Noto Sans KR", sans-serif',
    units: [
      {
        id: 'ko-u1',
        title: 'Hangul Dasar',
        lessons: [
          {
            id: 'ko-l1',
            title: '아 어 오 우 이',
            badge: 'writing',
            questions: [
              { id: 'ko-q1', type: 'writing', target: '아', reading: 'a', meaning: 'Suku kata "a"', strokes: 3 },
              { id: 'ko-q2', type: 'writing', target: '오', reading: 'o', meaning: 'Suku kata "o"', strokes: 3 },
              { id: 'ko-q3', type: 'listening', target: '우', reading: 'u', meaning: 'Suku kata "u"', options: ['아', '어', '오', '우'], answer: '우' },
              { id: 'ko-q4', type: 'writing', target: '이', reading: 'i', meaning: 'Suku kata "i"', strokes: 2 },
              { id: 'ko-q5', type: 'choice', target: '어', reading: 'eo', meaning: 'Bunyi Hangul', options: ['a', 'eo', 'o', 'i'], answer: 'eo' },
            ],
          },
          {
            id: 'ko-l2',
            title: '가 나 다 마 사',
            badge: 'mixed',
            questions: [
              { id: 'ko-q6', type: 'writing', target: '가', reading: 'ga', meaning: 'Suku kata "ga"', strokes: 3 },
              { id: 'ko-q7', type: 'writing', target: '나', reading: 'na', meaning: 'Suku kata "na" / Aku', strokes: 3 },
              { id: 'ko-q8', type: 'listening', target: '바다', reading: 'bada', meaning: 'Laut', options: ['나무', '바다', '사랑', '하늘'], answer: '바다' },
              { id: 'ko-q9', type: 'builder', target: '나무', reading: 'namu', meaning: 'Pohon', tiles: ['무', '나', '다', '사'], answer: '나무' },
              { id: 'ko-q10', type: 'writing', target: '한', reading: 'han', meaning: 'Satu / Korea', strokes: 6 },
            ],
          },
        ],
      },
      {
        id: 'ko-u2',
        title: 'Ungkapan Populer',
        lessons: [
          {
            id: 'ko-l3',
            title: 'Salam & Kasih',
            badge: 'quiz',
            questions: [
              { id: 'ko-q11', type: 'listening', target: '안녕하세요', reading: 'annyeonghaseyo', meaning: 'Halo', options: ['Halo', 'Terima kasih', 'Maaf', 'Sampai jumpa'], answer: 'Halo' },
              { id: 'ko-q12', type: 'choice', target: '감사합니다', reading: 'gamsahamnida', meaning: 'Arti ungkapan', options: ['Permisi', 'Terima kasih', 'Selamat pagi', 'Tolong'], answer: 'Terima kasih' },
              { id: 'ko-q13', type: 'builder', target: '사랑해', reading: 'saranghae', meaning: 'Aku cinta kamu', tiles: ['랑', '사', '해', '나'], answer: '사랑해' },
              { id: 'ko-q14', type: 'writing', target: '사랑', reading: 'sarang', meaning: 'Cinta', strokes: 8 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ar',
    name: 'Arab',
    nativeName: 'العربية',
    scriptBadge: 'ع',
    langCode: 'ar-SA',
    ttsCode: 'ar',
    fontFamily: '"Noto Sans Arabic", sans-serif',
    rtl: true,
    units: [
      {
        id: 'ar-u1',
        title: 'Huruf Hijaiyah',
        lessons: [
          {
            id: 'ar-l1',
            title: 'ا ب ت ج س',
            badge: 'writing',
            questions: [
              { id: 'ar-q1', type: 'writing', target: 'ا', reading: 'alif', meaning: 'Huruf Alif', speechText: 'ألف', strokes: 1 },
              { id: 'ar-q2', type: 'writing', target: 'ب', reading: 'ba', meaning: 'Huruf Ba', speechText: 'باء', strokes: 2 },
              { id: 'ar-q3', type: 'listening', target: 'ت', reading: 'ta', meaning: 'Huruf Ta', speechText: 'تاء', options: ['ا', 'ب', 'ت', 'س'], answer: 'ت' },
              { id: 'ar-q4', type: 'writing', target: 'ج', reading: 'jim', meaning: 'Huruf Jim', speechText: 'جيم', strokes: 2 },
              { id: 'ar-q5', type: 'choice', target: 'س', reading: 'sin', meaning: 'Nama huruf', speechText: 'سين', options: ['Ba', 'Jim', 'Sin', 'Mim'], answer: 'Sin' },
            ],
          },
          {
            id: 'ar-l2',
            title: 'Kata Harian',
            badge: 'mixed',
            questions: [
              { id: 'ar-q6', type: 'listening', target: 'سلام', reading: 'salaam', meaning: 'Damai', options: ['Damai', 'Matahari', 'Buku', 'Air'], answer: 'Damai' },
              { id: 'ar-q7', type: 'writing', target: 'ماء', reading: 'maa', meaning: 'Air', strokes: 4 },
              { id: 'ar-q8', type: 'choice', target: 'كتاب', reading: 'kitaab', meaning: 'Arti kata', options: ['Bulan', 'Buku', 'Rumah', 'Jalan'], answer: 'Buku' },
              { id: 'ar-q9', type: 'writing', target: 'قمر', reading: 'qamar', meaning: 'Bulan', strokes: 4 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'en',
    name: 'Inggris',
    nativeName: 'English',
    scriptBadge: 'Aa',
    langCode: 'en-US',
    ttsCode: 'en',
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    units: [
      {
        id: 'en-u1',
        title: 'Core & Fluency',
        lessons: [
          {
            id: 'en-l1',
            title: 'Essentials',
            badge: 'mixed',
            questions: [
              { id: 'en-q1', type: 'listening', target: 'Good morning', reading: '/ɡʊd ˈmɔːrnɪŋ/', meaning: 'Selamat pagi', options: ['Selamat pagi', 'Selamat tidur', 'Terima kasih', 'Sampai nanti'], answer: 'Selamat pagi' },
              { id: 'en-q2', type: 'builder', target: 'I love learning', reading: '/aɪ lʌv ˈlɜːrnɪŋ/', meaning: 'Saya suka belajar', tiles: ['learning', 'I', 'love', 'sleep'], answer: 'I love learning' },
              { id: 'en-q3', type: 'writing', target: 'Hi', reading: '/haɪ/', meaning: 'Hai', strokes: 4 },
              { id: 'en-q4', type: 'choice', target: 'Grateful', reading: '/ˈɡreɪtfəl/', meaning: 'Arti kata', options: ['Lelah', 'Bersyukur', 'Cepat', 'Tenang'], answer: 'Bersyukur' },
              { id: 'en-q5', type: 'builder', target: 'How are you', reading: '/haʊ ɑːr juː/', meaning: 'Apa kabar', tiles: ['you', 'How', 'are', 'where'], answer: 'How are you' },
            ],
          },
        ],
      },
    ],
  },
];

export function findCourse(id: string): Course {
  return COURSES.find((c) => c.id === id) || COURSES[0];
}
