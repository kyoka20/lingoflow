import { Course } from '../types';

export const COURSES: Course[] = [
  {
    id: 'zh',
    name: 'Mandarin',
    nativeName: '中文',
    scriptBadge: '中',
    langCode: 'zh-CN',
    ttsCode: 'zh-CN',
    fontFamily: '"Noto Sans SC", sans-serif',
    units: [
      {
        id: 'zh-u1',
        title: 'Hanzi Dasar & Angka',
        lessons: [
          {
            id: 'zh-l1',
            title: '一 二 三 人 口',
            badge: 'writing',
            questions: [
              { id: 'zh-q1', type: 'writing', target: '一', reading: 'yī', meaning: 'Satu', strokes: 1 },
              { id: 'zh-q2', type: 'writing', target: '二', reading: 'èr', meaning: 'Dua', strokes: 2 },
              { id: 'zh-q3', type: 'writing', target: '三', reading: 'sān', meaning: 'Tiga', strokes: 3 },
              { id: 'zh-q4', type: 'listening', target: '人', reading: 'rén', meaning: 'Orang', options: ['一', '三', '人', '口'], answer: '人' },
              { id: 'zh-q5', type: 'writing', target: '人', reading: 'rén', meaning: 'Orang', strokes: 2 },
              { id: 'zh-q6', type: 'writing', target: '口', reading: 'kǒu', meaning: 'Mulut', strokes: 3 },
              { id: 'zh-q7', type: 'choice', target: '大', reading: 'dà', meaning: 'Arti Hanzi', options: ['Kecil', 'Besar', 'Orang', 'Tiga'], answer: 'Besar' },
              { id: 'zh-q8', type: 'writing', target: '大', reading: 'dà', meaning: 'Besar', strokes: 3 },
            ],
          },
          {
            id: 'zh-l2',
            title: 'Alam: 日 月 水 火 山',
            badge: 'writing',
            questions: [
              { id: 'zh-q9', type: 'writing', target: '日', reading: 'rì', meaning: 'Matahari / Hari', strokes: 4 },
              { id: 'zh-q10', type: 'writing', target: '月', reading: 'yuè', meaning: 'Bulan', strokes: 4 },
              { id: 'zh-q11', type: 'listening', target: '水', reading: 'shuǐ', meaning: 'Air', options: ['日', '月', '水', '火'], answer: '水' },
              { id: 'zh-q12', type: 'writing', target: '水', reading: 'shuǐ', meaning: 'Air', strokes: 4 },
              { id: 'zh-q13', type: 'writing', target: '火', reading: 'huǒ', meaning: 'Api', strokes: 4 },
              { id: 'zh-q14', type: 'writing', target: '山', reading: 'shān', meaning: 'Gunung', strokes: 3 },
              { id: 'zh-q15', type: 'choice', target: '木', reading: 'mù', meaning: 'Arti Hanzi', options: ['Air', 'Kayu / Pohon', 'Api', 'Bulan'], answer: 'Kayu / Pohon' },
            ],
          },
        ],
      },
      {
        id: 'zh-u2',
        title: 'Salam & Perkenalan',
        lessons: [
          {
            id: 'zh-l3',
            title: '你好 · 谢谢 · 再见',
            badge: 'mixed',
            questions: [
              { id: 'zh-q16', type: 'listening', target: '你好', reading: 'nǐ hǎo', meaning: 'Halo', options: ['Halo', 'Terima kasih', 'Sampai jumpa', 'Maaf'], answer: 'Halo' },
              { id: 'zh-q17', type: 'writing', target: '你', reading: 'nǐ', meaning: 'Kamu', strokes: 7 },
              { id: 'zh-q18', type: 'writing', target: '好', reading: 'hǎo', meaning: 'Baik', strokes: 6 },
              { id: 'zh-q19', type: 'builder', target: '你好', reading: 'nǐ hǎo', meaning: 'Halo', tiles: ['好', '你', '我', '谢'], answer: '你好' },
              { id: 'zh-q20', type: 'choice', target: '谢谢', reading: 'xièxie', meaning: 'Arti ungkapan', options: ['Permisi', 'Terima kasih', 'Sama-sama', 'Selamat pagi'], answer: 'Terima kasih' },
              { id: 'zh-q21', type: 'listening', target: '再见', reading: 'zàijiàn', meaning: 'Sampai jumpa', options: ['Halo', 'Maaf', 'Sampai jumpa', 'Apa kabar'], answer: 'Sampai jumpa' },
              { id: 'zh-q22', type: 'writing', target: '我', reading: 'wǒ', meaning: 'Saya', strokes: 7 },
            ],
          },
          {
            id: 'zh-l4',
            title: 'Sopan Santun',
            badge: 'mixed',
            questions: [
              { id: 'zh-q23', type: 'listening', target: '对不起', reading: 'duìbuqǐ', meaning: 'Maaf', options: ['Maaf', 'Terima kasih', 'Tidak apa-apa', 'Permisi'], answer: 'Maaf' },
              { id: 'zh-q24', type: 'choice', target: '没关系', reading: 'méi guānxi', meaning: 'Arti ungkapan', options: ['Maaf', 'Tidak apa-apa', 'Selamat malam', 'Tolong'], answer: 'Tidak apa-apa' },
              { id: 'zh-q25', type: 'builder', target: '不客气', reading: 'bú kèqi', meaning: 'Sama-sama', tiles: ['客', '不', '气', '好'], answer: '不客气' },
              { id: 'zh-q26', type: 'writing', target: '不', reading: 'bù', meaning: 'Tidak', strokes: 4 },
              { id: 'zh-q27', type: 'builder', target: '我很好', reading: 'wǒ hěn hǎo', meaning: 'Saya sangat baik', tiles: ['很', '我', '好', '你'], answer: '我很好' },
            ],
          },
        ],
      },
      {
        id: 'zh-u3',
        title: 'Kalimat Harian',
        lessons: [
          {
            id: 'zh-l5',
            title: 'Belajar & Aktivitas',
            badge: 'mixed',
            questions: [
              { id: 'zh-q28', type: 'writing', target: '中', reading: 'zhōng', meaning: 'Tengah / Tiongkok', strokes: 4 },
              { id: 'zh-q29', type: 'writing', target: '文', reading: 'wén', meaning: 'Bahasa / Tulisan', strokes: 4 },
              { id: 'zh-q30', type: 'builder', target: '我学中文', reading: 'wǒ xué Zhōngwén', meaning: 'Saya belajar Mandarin', tiles: ['中文', '我', '学', '吃'], answer: '我学中文' },
              { id: 'zh-q31', type: 'listening', target: '喝水', reading: 'hē shuǐ', meaning: 'Minum air', options: ['Makan nasi', 'Minum air', 'Tidur', 'Belajar'], answer: 'Minum air' },
              { id: 'zh-q32', type: 'choice', target: '吃饭', reading: 'chīfàn', meaning: 'Arti kata', options: ['Minum teh', 'Makan nasi', 'Pergi kerja', 'Membaca'], answer: 'Makan nasi' },
              { id: 'zh-q33', type: 'writing', target: '爱', reading: 'ài', meaning: 'Cinta / Suka', strokes: 10 },
              { id: 'zh-q34', type: 'builder', target: '我爱学习', reading: 'wǒ ài xuéxí', meaning: 'Saya suka belajar', tiles: ['学习', '爱', '我', '水'], answer: '我爱学习' },
            ],
          },
          {
            id: 'zh-l6',
            title: 'Tanya Jawab',
            badge: 'quiz',
            questions: [
              { id: 'zh-q35', type: 'listening', target: '你叫什么名字', reading: 'nǐ jiào shénme míngzi', meaning: 'Siapa namamu?', options: ['Siapa namamu?', 'Dari mana asalmu?', 'Berapa harganya?', 'Jam berapa?'], answer: 'Siapa namamu?' },
              { id: 'zh-q36', type: 'choice', target: '多少钱', reading: 'duōshao qián', meaning: 'Arti pertanyaan', options: ['Di mana?', 'Berapa harganya?', 'Siapa dia?', 'Kapan pulang?'], answer: 'Berapa harganya?' },
              { id: 'zh-q37', type: 'builder', target: '我是印尼人', reading: 'wǒ shì Yìnní rén', meaning: 'Saya orang Indonesia', tiles: ['印尼人', '是', '我', '你'], answer: '我是印尼人' },
              { id: 'zh-q38', type: 'listening', target: '太好了', reading: 'tài hǎo le', meaning: 'Bagus sekali!', options: ['Terlalu mahal', 'Bagus sekali!', 'Sudah malam', 'Tidak tahu'], answer: 'Bagus sekali!' },
              { id: 'zh-q39', type: 'writing', target: '太', reading: 'tài', meaning: 'Sangat / Terlalu', strokes: 4 },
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
    scriptBadge: 'En',
    langCode: 'en-US',
    ttsCode: 'en',
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    units: [
      {
        id: 'en-u1',
        title: 'Essentials & Speaking',
        lessons: [
          {
            id: 'en-l1',
            title: 'Greetings & Core',
            badge: 'mixed',
            questions: [
              { id: 'en-q1', type: 'listening', target: 'Good morning', reading: '/ɡʊd ˈmɔːrnɪŋ/', meaning: 'Selamat pagi', options: ['Selamat pagi', 'Selamat tidur', 'Terima kasih', 'Sampai nanti'], answer: 'Selamat pagi' },
              { id: 'en-q2', type: 'builder', target: 'How are you', reading: '/haʊ ɑːr juː/', meaning: 'Apa kabar?', tiles: ['you', 'How', 'are', 'where'], answer: 'How are you' },
              { id: 'en-q3', type: 'writing', target: 'Hi', reading: '/haɪ/', meaning: 'Hai', strokes: 4 },
              { id: 'en-q4', type: 'choice', target: 'Grateful', reading: '/ˈɡreɪtfəl/', meaning: 'Arti kata', options: ['Lelah', 'Bersyukur', 'Cepat', 'Tenang'], answer: 'Bersyukur' },
              { id: 'en-q5', type: 'builder', target: 'Nice to meet you', reading: '/naɪs tuː miːt juː/', meaning: 'Senang bertemu denganmu', tiles: ['meet', 'Nice', 'you', 'to', 'see'], answer: 'Nice to meet you' },
            ],
          },
          {
            id: 'en-l2',
            title: 'Daily Conversation',
            badge: 'mixed',
            questions: [
              { id: 'en-q6', type: 'listening', target: 'Could you help me', reading: '/kʊd juː help miː/', meaning: 'Bisakah kamu membantuku?', options: ['Bisakah kamu membantuku?', 'Di mana rumahmu?', 'Saya sedang makan', 'Tidak masalah'], answer: 'Bisakah kamu membantuku?' },
              { id: 'en-q7', type: 'builder', target: 'I love learning', reading: '/aɪ lʌv ˈlɜːrnɪŋ/', meaning: 'Saya suka belajar', tiles: ['learning', 'I', 'love', 'sleep'], answer: 'I love learning' },
              { id: 'en-q8', type: 'choice', target: 'Makes sense', reading: '/meɪks sens/', meaning: 'Arti frasa', options: ['Masuk akal', 'Terserah', 'Hati-hati', 'Lupakan saja'], answer: 'Masuk akal' },
              { id: 'en-q9', type: 'writing', target: 'Yes', reading: '/jes/', meaning: 'Ya', strokes: 5 },
              { id: 'en-q10', type: 'builder', target: 'See you tomorrow', reading: '/siː juː təˈmɒroʊ/', meaning: 'Sampai jumpa besok', tiles: ['tomorrow', 'See', 'you', 'today'], answer: 'See you tomorrow' },
            ],
          },
        ],
      },
      {
        id: 'en-u2',
        title: 'Work & Fluency',
        lessons: [
          {
            id: 'en-l3',
            title: 'Smart Expressions',
            badge: 'quiz',
            questions: [
              { id: 'en-q11', type: 'listening', target: 'Let me double check', reading: '/let miː ˈdʌbəl tʃek/', meaning: 'Biar saya cek ulang', options: ['Biar saya cek ulang', 'Saya sudah selesai', 'Mari kita mulai', 'Tolong tunggu'], answer: 'Biar saya cek ulang' },
              { id: 'en-q12', type: 'choice', target: 'Breakthrough', reading: '/ˈbreɪkθruː/', meaning: 'Arti kata', options: ['Hambatan', 'Terobosan', 'Istirahat', 'Keputusan'], answer: 'Terobosan' },
              { id: 'en-q13', type: 'builder', target: 'We are on track', reading: '/wiː ɑːr ɒn træk/', meaning: 'Kita sesuai rencana', tiles: ['track', 'We', 'on', 'are', 'off'], answer: 'We are on track' },
              { id: 'en-q14', type: 'choice', target: 'Straightforward', reading: '/ˌstreɪtˈfɔːrwərd/', meaning: 'Arti kata', options: ['Rumit', 'Jelas & langsung', 'Terlambat', 'Rahasia'], answer: 'Jelas & langsung' },
              { id: 'en-q15', type: 'builder', target: 'Keep up the good work', reading: '/kiːp ʌp ðə ɡʊd wɜːrk/', meaning: 'Pertahankan kerja bagusmu', tiles: ['good', 'Keep', 'work', 'up', 'the'], answer: 'Keep up the good work' },
            ],
          },
        ],
      },
    ],
  },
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
              { id: 'ja-q5', type: 'choice', target: 'え', reading: 'e', meaning: 'Bunyi huruf', options: ['a', 'i', 'e', 'o'], answer: 'e' },
              { id: 'ja-q6', type: 'writing', target: 'お', reading: 'o', meaning: 'Vokal "o"', strokes: 3 },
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
