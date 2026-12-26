import { Course, Lesson, Unit } from '../types';
import { ZH_UNIT_ADDITIONS, ZH_EXTRA_UNITS } from './courses/zhExtra';
import { ZH_DUO_A1_UNITS } from './courses/zhDuolingoA1';
import { ZH_DUO_A2_UNITS } from './courses/zhDuolingoA2';
import { ZH_PRO_UNITS } from './courses/zhProPatterns';
import { ZH_WORK_LIFE_UNITS } from './courses/zhWorkLife';
import { EN_UNIT_ADDITIONS, EN_EXTRA_UNITS } from './courses/enExtra';
import { EN_GRAMMAR_CORE_UNITS } from './courses/enGrammarCore';
import { EN_GRAMMAR_PRO_UNITS } from './courses/enGrammarPro';
import { JA_UNIT_ADDITIONS, JA_EXTRA_UNITS } from './courses/jaExtra';
import { KO_UNIT_ADDITIONS, KO_EXTRA_UNITS } from './courses/koExtra';

function mergeCourseUnits(
  baseUnits: Unit[],
  additions: Record<string, Lesson[]>,
  extraUnits: Unit[],
  prependUnits: Unit[] = [],
): Unit[] {
  return [
    ...prependUnits,
    ...baseUnits.map((unit) => ({
      ...unit,
      lessons: [...unit.lessons, ...(additions[unit.id] ?? [])],
    })),
    ...extraUnits,
  ];
}

/** Quick lookup dictionary for spilling pinyin/readings under option tiles on Hint */
export const GLYPH_READINGS: Record<string, string> = {
  一: 'yī',
  二: 'èr',
  三: 'sān',
  四: 'sì',
  五: 'wǔ',
  六: 'liù',
  七: 'qī',
  八: 'bā',
  九: 'jiǔ',
  十: 'shí',
  百: 'bǎi',
  千: 'qiān',
  万: 'wàn',
  两: 'liǎng',
  零: 'líng',
  点: 'diǎn',
  半: 'bàn',
  号: 'hào',
  块: 'kuài',
  钱: 'qián',
  十一: 'shí yī',
  十二: 'shí èr',
  十五: 'shí wǔ',
  二十: 'èr shí',
  三十五: 'sān shí wǔ',
  五十: 'wǔ shí',
  八十八: 'bā shí bā',
  九十九: 'jiǔ shí jiǔ',
  一百: 'yī bǎi',
  两百: 'liǎng bǎi',
  五百: 'wǔ bǎi',
  一千: 'yī qiān',
  一万: 'yī wàn',
  三点: 'sān diǎn',
  八点半: 'bā diǎn bàn',
  五月: 'wǔ yuè',
  十号: 'shí hào',
  五块: 'wǔ kuài',
  二十块: 'èr shí kuài',
  一百块: 'yī bǎi kuài',
  人: 'rén',
  口: 'kǒu',
  大: 'dà',
  小: 'xiǎo',
  日: 'rì',
  月: 'yuè',
  水: 'shuǐ',
  火: 'huǒ',
  山: 'shān',
  木: 'mù',
  天: 'tiān',
  你: 'nǐ',
  好: 'hǎo',
  我: 'wǒ',
  他: 'tā',
  她: 'tā',
  们: 'men',
  家: 'jiā',
  爸: 'bà',
  妈: 'mā',
  爸爸: 'bàba',
  妈妈: 'māma',
  朋友: 'péngyou',
  休: 'xiū',
  休息: 'xiūxi',
  安: 'ān',
  干: 'gān',
  白: 'bái',
  土: 'tǔ',
  王: 'wáng',
  下: 'xià',
  上: 'shàng',
  谢: 'xiè',
  不: 'bù',
  客: 'kè',
  气: 'qì',
  很: 'hěn',
  中: 'zhōng',
  文: 'wén',
  学: 'xué',
  习: 'xí',
  中文: 'zhōngwén',
  吃: 'chī',
  喝: 'hē',
  看: 'kàn',
  写: 'xiě',
  听: 'tīng',
  书: 'shū',
  茶: 'chá',
  学习: 'xuéxí',
  看书: 'kànshū',
  写字: 'xiězì',
  工作: 'gōngzuò',
  音乐: 'yīnyuè',
  爱: 'ài',
  是: 'shì',
  印尼人: 'Yìnní rén',
  太: 'tài',
  你好: 'nǐ hǎo',
  谢谢: 'xièxie',
  再见: 'zàijiàn',
  对不起: 'duìbuqǐ',
  没关系: 'méi guānxi',
  喝水: 'hē shuǐ',
  喝茶: 'hē chá',
  吃饭: 'chīfàn',
  今天: 'jīntiān',
  明天: 'míngtiān',
  现在: 'xiànzài',
  早上: 'zǎoshang',
  晚上: 'wǎnshang',
  米饭: 'mǐfàn',
  面条: 'miàntiáo',
  咖啡: 'kāfēi',
  好吃: 'hǎochī',
  买单: 'mǎidān',
  辣: 'là',
  贵: 'guì',
  便宜: 'piányi',
  要: 'yào',
  这个: 'zhège',
  开心: 'kāixīn',
  累: 'lèi',
  加油: 'jiāyóu',
  没问题: 'méi wèntí',
  真棒: 'zhēn bàng',
  あ: 'a',
  い: 'i',
  う: 'u',
  え: 'e',
  お: 'o',
  아: 'a',
  어: 'eo',
  오: 'o',
  우: 'u',
  이: 'i',
};

const BASE_COURSES: Course[] = [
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
            title: '一 二 三 人 口 大',
            badge: 'writing',
            questions: [
              { id: 'zh-q1', type: 'writing', target: '一', reading: 'yī', tone: 'Nada 1 →', meaning: 'Satu', mnemonic: '1 garis datar = satu', strokes: 1 },
              { id: 'zh-q2', type: 'writing', target: '二', reading: 'èr', tone: 'Nada 4 ↘', meaning: 'Dua', mnemonic: '2 garis datar = dua', strokes: 2 },
              { id: 'zh-q3', type: 'writing', target: '三', reading: 'sān', tone: 'Nada 1 →', meaning: 'Tiga', mnemonic: '3 garis datar = tiga', strokes: 3 },
              { id: 'zh-q5', type: 'writing', target: '人', reading: 'rén', tone: 'Nada 2 ↗', meaning: 'Orang', mnemonic: 'Bentuk 2 kaki sedang melangkah', strokes: 2 },
              { id: 'zh-q6', type: 'writing', target: '口', reading: 'kǒu', tone: 'Nada 3 ∨', meaning: 'Mulut', mnemonic: 'Kotak seperti mulut terbuka', strokes: 3 },
              { id: 'zh-q4', type: 'listening', target: '人', reading: 'rén', tone: 'Nada 2 ↗', meaning: 'Orang', mnemonic: 'Bentuk 2 kaki melangkah', options: ['一', '三', '人', '口'], answer: '人' },
              { id: 'zh-q7', type: 'choice', target: '大', reading: 'dà', tone: 'Nada 4 ↘', meaning: 'Arti Hanzi', mnemonic: 'Orang (人) merentangkan tangan selebar mungkin', options: ['Kecil', 'Besar', 'Orang', 'Tiga'], answer: 'Besar' },
              { id: 'zh-q8', type: 'writing', target: '大', reading: 'dà', tone: 'Nada 4 ↘', meaning: 'Besar', mnemonic: 'Orang (人) merentangkan kedua tangan', strokes: 3 },
            ],
          },
          {
            id: 'zh-l1b',
            title: 'Angka: 四 五 六 七 八 九 十',
            badge: 'mixed',
            questions: [
              { id: 'zh-n1', type: 'writing', target: '十', reading: 'shí', tone: 'Nada 2 ↗', meaning: 'Sepuluh', mnemonic: 'Tanda silang (+) seperti 10 jari disilangkan', strokes: 2 },
              { id: 'zh-n2', type: 'writing', target: '八', reading: 'bā', tone: 'Nada 1 →', meaning: 'Delapan', mnemonic: 'Dua garis terbuka ke bawah = angka hoki 8', strokes: 2 },
              { id: 'zh-n3', type: 'listening', target: '五', reading: 'wǔ', tone: 'Nada 3 ∨', meaning: 'Lima', mnemonic: 'Mirip huruf angka 5 kotak', options: ['四', '五', '六', '十'], answer: '五' },
              { id: 'zh-n4', type: 'choice', target: '七', reading: 'qī', tone: 'Nada 1 →', meaning: 'Arti angka', mnemonic: 'Seperti angka 7 terbalik', options: ['Empat', 'Enam', 'Tujuh', 'Sembilan'], answer: 'Tujuh' },
              { id: 'zh-n5', type: 'writing', target: '六', reading: 'liù', tone: 'Nada 4 ↘', meaning: 'Enam', mnemonic: 'Topi di atas + dua kaki di bawah', strokes: 4 },
              { id: 'zh-n6', type: 'listening', target: '九', reading: 'jiǔ', tone: 'Nada 3 ∨', meaning: 'Sembilan', mnemonic: 'Satu tarikan melengkung ke kanan', options: ['七', '八', '九', '十'], answer: '九' },
              { id: 'zh-n7', type: 'builder', target: '十二', reading: 'shí èr', tone: '2 · 4', meaning: 'Dua belas (10 + 2)', mnemonic: '十 (10) + 二 (2) = 12', tiles: ['二', '十', '三', '八'], answer: '十二' },
            ],
            subModes: [
              {
                id: 'num-basic',
                label: 'Angka 1–10',
                questions: [
                  { id: 'zh-n3', type: 'listening', target: '五', reading: 'wǔ', tone: 'Nada 3 ∨', meaning: 'Lima', mnemonic: 'Mirip huruf angka 5 kotak', options: ['四', '五', '六', '十'], answer: '五' },
                  { id: 'zh-n1', type: 'writing', target: '十', reading: 'shí', tone: 'Nada 2 ↗', meaning: 'Sepuluh', mnemonic: 'Tanda silang (+) seperti 10 jari disilangkan', strokes: 2 },
                  { id: 'zh-n4', type: 'choice', target: '七', reading: 'qī', tone: 'Nada 1 →', meaning: 'Arti angka', mnemonic: 'Seperti angka 7 terbalik', options: ['Empat', 'Enam', 'Tujuh', 'Sembilan'], answer: 'Tujuh' },
                  { id: 'zh-n2', type: 'writing', target: '八', reading: 'bā', tone: 'Nada 1 →', meaning: 'Delapan', mnemonic: 'Dua garis terbuka ke bawah = angka hoki 8', strokes: 2 },
                  { id: 'zh-n6', type: 'listening', target: '九', reading: 'jiǔ', tone: 'Nada 3 ∨', meaning: 'Sembilan', mnemonic: 'Satu tarikan melengkung ke kanan', options: ['七', '八', '九', '十'], answer: '九' },
                  { id: 'zh-n5', type: 'writing', target: '六', reading: 'liù', tone: 'Nada 4 ↘', meaning: 'Enam', mnemonic: 'Topi di atas + dua kaki di bawah', strokes: 4 },
                ],
              },
              {
                id: 'num-tens',
                label: 'Belasan & Puluhan (11–99)',
                questions: [
                  { id: 'zh-nt1', type: 'builder', target: '十五', reading: 'shí wǔ', tone: '2 · 3', meaning: 'Lima belas (15)', mnemonic: '十 (10) + 五 (5) = 15', tiles: ['五', '十', '二', '八'], answer: '十五' },
                  { id: 'zh-nt2', type: 'listening', target: '二十', reading: 'èr shí', tone: '4 · 2', meaning: 'Dua puluh (20)', mnemonic: '二 (2) + 十 (10) = 20', options: ['十二', '二十', '五十', '三十五'], answer: '二十' },
                  { id: 'zh-nt3', type: 'builder', target: '三十五', reading: 'sān shí wǔ', tone: '1 · 2 · 3', meaning: 'Tiga puluh lima (35)', mnemonic: '三 (3) + 十 (10) + 五 (5)', tiles: ['十', '三', '五', '八'], answer: '三十五' },
                  { id: 'zh-nt4', type: 'choice', target: '八十八', reading: 'bā shí bā', tone: '1 · 2 · 1', meaning: 'Angka berapa?', mnemonic: '八 (8) + 十 (10) + 八 (8) = 88', options: ['18', '80', '88', '98'], answer: '88' },
                  { id: 'zh-nt5', type: 'listening', target: '九十九', reading: 'jiǔ shí jiǔ', tone: '3 · 2 · 3', meaning: 'Sembilan puluh sembilan (99)', mnemonic: '九 (9) + 十 (10) + 九 (9)', options: ['十九', '九十', '九十九', '八十八'], answer: '九十九' },
                ],
              },
              {
                id: 'num-hundreds',
                label: 'Ratusan & Ribuan (百 · 千 · 万)',
                questions: [
                  { id: 'zh-nh1', type: 'writing', target: '百', reading: 'bǎi', tone: 'Nada 3 ∨', meaning: 'Ratus (100)', mnemonic: '一 (satu) di atas 白 (putih)', strokes: 6 },
                  { id: 'zh-nh2', type: 'listening', target: '一百', reading: 'yī bǎi', tone: '1 · 3', meaning: 'Seratus (100)', mnemonic: '一 (1) + 百 (ratus)', options: ['一百', '五百', '一千', '一万'], answer: '一百' },
                  { id: 'zh-nh3', type: 'choice', target: '两百', reading: 'liǎng bǎi', tone: '3 · 3', meaning: 'Berapa nilainya?', mnemonic: 'Untuk 200 lebih natural pakai 两 (liǎng), bukan 二', options: ['120', '200', '2000', '20'], answer: '200' },
                  { id: 'zh-nh4', type: 'writing', target: '千', reading: 'qiān', tone: 'Nada 1 →', meaning: 'Ribu (1.000)', mnemonic: 'Huruf 十 (10) dengan topi miring di atas', strokes: 3 },
                  { id: 'zh-nh5', type: 'listening', target: '一万', reading: 'yī wàn', tone: '1 · 4', meaning: 'Sepuluh ribu (10.000)', mnemonic: 'Satuan besar Mandarin: 万 = 10.000', options: ['一百', '一千', '一万', '五十'], answer: '一万' },
                ],
              },
              {
                id: 'num-time',
                label: 'Jam & Tanggal (点 · 月 · 号)',
                questions: [
                  { id: 'zh-nd1', type: 'listening', target: '三点', reading: 'sān diǎn', tone: '1 · 3', meaning: 'Jam 3', mnemonic: 'Angka + 点 (diǎn) = jam', options: ['Jam 3', 'Jam 8:30', 'Bulan Mei', 'Tanggal 10'], answer: 'Jam 3' },
                  { id: 'zh-nd2', type: 'builder', target: '八点半', reading: 'bā diǎn bàn', tone: '1 · 3 · 4', meaning: 'Jam 8:30', mnemonic: '八 (8) + 点 (jam) + 半 (setengah)', tiles: ['半', '八', '点', '三'], answer: '八点半' },
                  { id: 'zh-nd3', type: 'choice', target: '五月', reading: 'wǔ yuè', tone: '3 · 4', meaning: 'Bulan apa?', mnemonic: 'Angka 1–12 + 月 (bulan) = Januari–Desember', options: ['Maret', 'Mei', 'Agustus', 'Oktober'], answer: 'Mei' },
                  { id: 'zh-nd4', type: 'builder', target: '十号', reading: 'shí hào', tone: '2 · 4', meaning: 'Tanggal 10', mnemonic: 'Angka + 号 (hào) = tanggal', tiles: ['号', '十', '月', '点'], answer: '十号' },
                ],
              },
              {
                id: 'num-money',
                label: 'Harga & Uang (块 · 钱)',
                questions: [
                  { id: 'zh-nm1', type: 'listening', target: '五块', reading: 'wǔ kuài', tone: '3 · 4', meaning: '5 Yuan', mnemonic: '块 (kuài) = satuan uang percakapan sehari-hari', options: ['5 Yuan', '20 Yuan', '50 Yuan', '100 Yuan'], answer: '5 Yuan' },
                  { id: 'zh-nm2', type: 'builder', target: '二十块', reading: 'èr shí kuài', tone: '4 · 2 · 4', meaning: '20 Yuan', mnemonic: '二十 (20) + 块 (Yuan)', tiles: ['块', '二十', '五', '百'], answer: '二十块' },
                  { id: 'zh-nm3', type: 'choice', target: '一百块', reading: 'yī bǎi kuài', tone: '1 · 3 · 4', meaning: 'Berapa harganya?', mnemonic: '一百 (100) + 块 (Yuan)', options: ['10 Yuan', '50 Yuan', '100 Yuan', '1000 Yuan'], answer: '100 Yuan' },
                  { id: 'zh-nm4', type: 'listening', target: '多少钱', reading: 'duōshao qián', tone: '1 · 3 · 2', meaning: 'Berapa harganya?', mnemonic: '多少 (berapa) + 钱 (uang)', options: ['Berapa harganya?', '5 Yuan', 'Terlalu mahal', 'Saya mau ini'], answer: 'Berapa harganya?' },
                ],
              },
            ],
          },
          {
            id: 'zh-l2',
            title: 'Alam: 日 月 水 火 山',
            badge: 'writing',
            questions: [
              { id: 'zh-q9', type: 'writing', target: '日', reading: 'rì', tone: 'Nada 4 ↘', meaning: 'Matahari / Hari', mnemonic: 'Jendela bundar dengan garis matahari di tengah', strokes: 4 },
              { id: 'zh-q10', type: 'writing', target: '月', reading: 'yuè', tone: 'Nada 4 ↘', meaning: 'Bulan', mnemonic: 'Lengkungan bulan sabit', strokes: 4 },
              { id: 'zh-q12', type: 'writing', target: '水', reading: 'shuǐ', tone: 'Nada 3 ∨', meaning: 'Air', mnemonic: 'Aliran sungai di tengah + percikan kiri kanan', strokes: 4 },
              { id: 'zh-q11', type: 'listening', target: '水', reading: 'shuǐ', tone: 'Nada 3 ∨', meaning: 'Air', mnemonic: 'Aliran sungai + percikan air', options: ['日', '月', '水', '火'], answer: '水' },
              { id: 'zh-q13', type: 'writing', target: '火', reading: 'huǒ', tone: 'Nada 3 ∨', meaning: 'Api', mnemonic: 'Api unggun dengan 2 percikan bara', strokes: 4 },
              { id: 'zh-q14', type: 'writing', target: '山', reading: 'shān', tone: 'Nada 1 →', meaning: 'Gunung', mnemonic: '3 puncak pegunungan menjulang', strokes: 3 },
              { id: 'zh-q15', type: 'choice', target: '木', reading: 'mù', tone: 'Nada 4 ↘', meaning: 'Arti Hanzi', mnemonic: 'Batang pohon + dahan + akar', options: ['Air', 'Kayu / Pohon', 'Api', 'Bulan'], answer: 'Kayu / Pohon' },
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
              { id: 'zh-q16', type: 'listening', target: '你好', reading: 'nǐ hǎo', tone: 'Nada 3 + 3 → 2 + 3', meaning: 'Halo', mnemonic: 'Secara harfiah: Kamu (你) + Baik (好)', options: ['Halo', 'Terima kasih', 'Sampai jumpa', 'Maaf'], answer: 'Halo' },
              { id: 'zh-q17', type: 'writing', target: '你', reading: 'nǐ', tone: 'Nada 3 ∨', meaning: 'Kamu', mnemonic: 'Radikal orang (亻) di kiri', strokes: 7 },
              { id: 'zh-q18', type: 'writing', target: '好', reading: 'hǎo', tone: 'Nada 3 ∨', meaning: 'Baik', mnemonic: 'Ibu (女) + Anak (子) = Baik', strokes: 6 },
              { id: 'zh-q19', type: 'builder', target: '你好', reading: 'nǐ hǎo', tone: 'Nada 3 + 3', meaning: 'Halo', mnemonic: 'Susun: Kamu (你) lalu Baik (好)', tiles: ['好', '你', '我', '谢'], answer: '你好' },
              { id: 'zh-q20', type: 'choice', target: '谢谢', reading: 'xièxie', tone: 'Nada 4 + netral', meaning: 'Arti ungkapan', mnemonic: 'Suku kata kembar untuk berterima kasih', options: ['Permisi', 'Terima kasih', 'Sama-sama', 'Selamat pagi'], answer: 'Terima kasih' },
              { id: 'zh-q21', type: 'listening', target: '再见', reading: 'zàijiàn', tone: 'Nada 4 + 4', meaning: 'Sampai jumpa', mnemonic: '再 (lagi) + 见 (bertemu)', options: ['Halo', 'Maaf', 'Sampai jumpa', 'Apa kabar'], answer: 'Sampai jumpa' },
              { id: 'zh-q22', type: 'writing', target: '我', reading: 'wǒ', tone: 'Nada 3 ∨', meaning: 'Saya', mnemonic: 'Tangan memegang tombak penjaga diri', strokes: 7 },
            ],
          },
          {
            id: 'zh-l4',
            title: 'Sopan Santun',
            badge: 'mixed',
            questions: [
              { id: 'zh-q23', type: 'listening', target: '对不起', reading: 'duìbuqǐ', tone: 'Nada 4 + 0 + 3', meaning: 'Maaf', mnemonic: 'Ungkapan standar minta maaf', options: ['Maaf', 'Terima kasih', 'Tidak apa-apa', 'Permisi'], answer: 'Maaf' },
              { id: 'zh-q24', type: 'choice', target: '没关系', reading: 'méi guānxi', tone: 'Nada 2 + 1 + 0', meaning: 'Arti ungkapan', mnemonic: 'Balasan dari 对不起 (duìbuqǐ)', options: ['Maaf', 'Tidak apa-apa', 'Selamat malam', 'Tolong'], answer: 'Tidak apa-apa' },
              { id: 'zh-q25', type: 'builder', target: '不客气', reading: 'bú kèqi', tone: 'Nada 2 + 4 + 0', meaning: 'Sama-sama', mnemonic: '不 (tidak) + 客气 (sungkan)', tiles: ['客', '不', '气', '好'], answer: '不客气' },
              { id: 'zh-q26', type: 'writing', target: '不', reading: 'bù', tone: 'Nada 4 ↘', meaning: 'Tidak', mnemonic: 'Atap datar dengan tanda silang di bawah', strokes: 4 },
              { id: 'zh-q27', type: 'builder', target: '我很好', reading: 'wǒ hěn hǎo', tone: 'Nada 3 + 3 + 3', meaning: 'Saya sangat baik', mnemonic: '我 (saya) + 很 (sangat) + 好 (baik)', tiles: ['很', '我', '好', '你'], answer: '我很好' },
            ],
          },
          {
            id: 'zh-l4b',
            title: 'Keluarga & Rumah: 家 · 爸 · 妈',
            badge: 'mixed',
            questions: [
              { id: 'zh-k1', type: 'writing', target: '家', reading: 'jiā', tone: 'Nada 1 →', meaning: 'Rumah / Keluarga', mnemonic: 'Atap 宀 + ternak 豕 di bawahnya', strokes: 10 },
              { id: 'zh-k2', type: 'listening', target: '妈妈', reading: 'māma', tone: 'Nada 1 + netral', meaning: 'Ibu / Mama', mnemonic: '女 (perempuan) + 马 (bunyi ma)', options: ['Ibu', 'Ayah', 'Teman', 'Rumah'], answer: 'Ibu' },
              { id: 'zh-k3', type: 'choice', target: '爸爸', reading: 'bàba', tone: 'Nada 4 + netral', meaning: 'Arti kata', mnemonic: '父 (ayah) + 巴 (bunyi ba)', options: ['Ibu', 'Ayah', 'Kakak', 'Rumah'], answer: 'Ayah' },
              { id: 'zh-k4', type: 'builder', target: '我的家', reading: 'wǒ de jiā', tone: '3 · 0 · 1', meaning: 'Rumahku', mnemonic: '我 (saya) + 的 (milik) + 家 (rumah)', tiles: ['家', '我', '的', '你'], answer: '我的家' },
              { id: 'zh-k5', type: 'listening', target: '朋友', reading: 'péngyou', tone: 'Nada 2 + netral', meaning: 'Teman', mnemonic: '朋 (berdampingan) + 友 (berjabat tangan)', options: ['Teman', 'Keluarga', 'Istirahat', 'Aman'], answer: 'Teman' },
              { id: 'zh-k6', type: 'writing', target: '休', reading: 'xiū', tone: 'Nada 1 →', meaning: 'Istirahat', mnemonic: 'Orang 亻 bersandar di pohon 木', strokes: 6 },
              { id: 'zh-k7', type: 'choice', target: '安', reading: 'ān', tone: 'Nada 1 →', meaning: 'Arti Hanzi', mnemonic: 'Atap 宀 + 女 di dalam rumah = aman', options: ['Aman / Tenang', 'Cepat', 'Besar', 'Lapar'], answer: 'Aman / Tenang' },
            ],
          },
        ],
      },
      {
        id: 'zh-u3',
        title: 'Aktivitas & Waktu',
        lessons: [
          {
            id: 'zh-l5',
            title: 'Belajar & Aktivitas',
            badge: 'mixed',
            questions: [
              { id: 'zh-q30', type: 'builder', target: '我学中文', reading: 'wǒ xué Zhōngwén', tone: '3 · 2 · 1 · 2', meaning: 'Saya belajar Mandarin', mnemonic: '我 (saya) + 学 (belajar) + 中文 (Mandarin)', tiles: ['中文', '我', '学', '吃'], answer: '我学中文' },
              { id: 'zh-a1', type: 'listening', target: '看书', reading: 'kànshū', tone: 'Nada 4 + 1', meaning: 'Membaca buku', mnemonic: '看 (melihat) + 书 (buku)', options: ['Membaca buku', 'Menulis huruf', 'Minum teh', 'Bekerja'], answer: 'Membaca buku' },
              { id: 'zh-a2', type: 'choice', target: '工作', reading: 'gōngzuò', tone: 'Nada 1 + 4', meaning: 'Arti kata', mnemonic: '工 (pekerjaan) + 作 (melakukan)', options: ['Tidur', 'Bekerja', 'Berjalan', 'Belanja'], answer: 'Bekerja' },
              { id: 'zh-a3', type: 'writing', target: '学', reading: 'xué', tone: 'Nada 2 ↗', meaning: 'Belajar', mnemonic: 'Anak (子) belajar di bawah atap sekolah', strokes: 8 },
              { id: 'zh-q31', type: 'listening', target: '喝水', reading: 'hē shuǐ', tone: 'Nada 1 + 3', meaning: 'Minum air', mnemonic: '喝 (minum) + 水 (air)', options: ['Makan nasi', 'Minum air', 'Tidur', 'Belajar'], answer: 'Minum air' },
              { id: 'zh-a4', type: 'builder', target: '我喝茶', reading: 'wǒ hē chá', tone: '3 · 1 · 2', meaning: 'Saya minum teh', mnemonic: '我 (saya) + 喝 (minum) + 茶 (teh)', tiles: ['茶', '我', '喝', '书'], answer: '我喝茶' },
              { id: 'zh-q32', type: 'choice', target: '吃饭', reading: 'chīfàn', tone: 'Nada 1 + 4', meaning: 'Arti kata', mnemonic: '吃 (makan) ada radikal mulut 口 di kiri', options: ['Minum teh', 'Makan nasi', 'Pergi kerja', 'Membaca'], answer: 'Makan nasi' },
              { id: 'zh-a5', type: 'listening', target: '听音乐', reading: 'tīng yīnyuè', tone: '1 · 1 · 4', meaning: 'Mendengar musik', mnemonic: '听 (dengar) + 音乐 (musik)', options: ['Menonton film', 'Mendengar musik', 'Menulis catatan', 'Minum kopi'], answer: 'Mendengar musik' },
              { id: 'zh-q33', type: 'writing', target: '爱', reading: 'ài', tone: 'Nada 4 ↘', meaning: 'Cinta / Suka', mnemonic: 'Atap melindungi teman (友) di bawah', strokes: 10 },
              { id: 'zh-q34', type: 'builder', target: '我爱学习', reading: 'wǒ ài xuéxí', tone: '3 · 4 · 2 · 2', meaning: 'Saya suka belajar', mnemonic: '我 (saya) + 爱 (suka) + 学习 (belajar)', tiles: ['学习', '爱', '我', '水'], answer: '我爱学习' },
              { id: 'zh-a6', type: 'writing', target: '书', reading: 'shū', tone: 'Nada 1 →', meaning: 'Buku', mnemonic: 'Tumpukan lembaran buku dengan pembatas', strokes: 4 },
            ],
          },
          {
            id: 'zh-l5b',
            title: 'Waktu & Jadwal',
            badge: 'mixed',
            questions: [
              { id: 'zh-t1', type: 'listening', target: '今天', reading: 'jīntiān', tone: 'Nada 1 + 1', meaning: 'Hari ini', mnemonic: '今 (sekarang) + 天 (hari/langit)', options: ['Hari ini', 'Besok', 'Kemarin', 'Malam ini'], answer: 'Hari ini' },
              { id: 'zh-t2', type: 'choice', target: '明天', reading: 'míngtiān', tone: 'Nada 2 + 1', meaning: 'Arti kata', mnemonic: '明 = Matahari 日 + Bulan 月 (hari berikutnya)', options: ['Pagi', 'Hari ini', 'Besok', 'Sekarang'], answer: 'Besok' },
              { id: 'zh-t3', type: 'writing', target: '天', reading: 'tiān', tone: 'Nada 1 →', meaning: 'Langit / Hari', mnemonic: 'Satu garis di atas 大 (besar) = langit di atas manusia', strokes: 4 },
              { id: 'zh-t4', type: 'listening', target: '现在', reading: 'xiànzài', tone: 'Nada 4 + 4', meaning: 'Sekarang', mnemonic: 'Digunakan untuk menanyakan waktu saat ini', options: ['Sekarang', 'Nanti', 'Kemarin', 'Pagi'], answer: 'Sekarang' },
              { id: 'zh-t5', type: 'builder', target: '明天见', reading: 'míngtiān jiàn', tone: '2 · 1 · 4', meaning: 'Sampai jumpa besok', mnemonic: '明天 (besok) + 见 (bertemu)', tiles: ['见', '明天', '今天', '不'], answer: '明天见' },
              { id: 'zh-t6', type: 'choice', target: '晚上', reading: 'wǎnshang', tone: 'Nada 3 + netral', meaning: 'Arti kata', mnemonic: 'Lawan dari 早上 (zǎoshang / pagi)', options: ['Pagi', 'Siang', 'Malam', 'Besok'], answer: 'Malam' },
            ],
          },
        ],
      },
      {
        id: 'zh-u4',
        title: 'Kuliner & Belanja',
        lessons: [
          {
            id: 'zh-l7',
            title: 'Makan & Pesan',
            badge: 'mixed',
            questions: [
              { id: 'zh-f1', type: 'listening', target: '好吃', reading: 'hǎochī', tone: 'Nada 3 + 1', meaning: 'Enak', mnemonic: '好 (baik) + 吃 (makan) = enak!', options: ['Enak', 'Pedas', 'Mahal', 'Lapar'], answer: 'Enak' },
              { id: 'zh-f2', type: 'choice', target: '咖啡', reading: 'kāfēi', tone: 'Nada 1 + 1', meaning: 'Arti kata', mnemonic: 'Bunyi serapan langsung dari "coffee"', options: ['Teh', 'Kopi', 'Susu', 'Jus'], answer: 'Kopi' },
              { id: 'zh-f3', type: 'listening', target: '买单', reading: 'mǎidān', tone: 'Nada 3 + 1', meaning: 'Minta bill / bayar', mnemonic: 'Frasa wajib saat selesai makan di restoran', options: ['Pesan makanan', 'Minta bill / bayar', 'Tambah nasi', 'Bungkus pulang'], answer: 'Minta bill / bayar' },
              { id: 'zh-f4', type: 'builder', target: '我要咖啡', reading: 'wǒ yào kāfēi', tone: '3 · 4 · 1 · 1', meaning: 'Saya mau kopi', mnemonic: '我 (saya) + 要 (mau) + 咖啡 (kopi)', tiles: ['咖啡', '要', '我', '茶'], answer: '我要咖啡' },
              { id: 'zh-f5', type: 'choice', target: '面条', reading: 'miàntiáo', tone: 'Nada 4 + 2', meaning: 'Arti makanan', mnemonic: '面 (tepung) + 条 (helai panjang)', options: ['Nasi putih', 'Mie', 'Sup', 'Roti'], answer: 'Mie' },
              { id: 'zh-f6', type: 'writing', target: '吃', reading: 'chī', tone: 'Nada 1 →', meaning: 'Makan', mnemonic: 'Ada radikal mulut (口) di sebelah kiri', strokes: 6 },
            ],
          },
          {
            id: 'zh-l6',
            title: 'Belanja & Tanya Jawab',
            badge: 'quiz',
            questions: [
              { id: 'zh-q35', type: 'listening', target: '你叫什么名字', reading: 'nǐ jiào shénme míngzi', tone: '3 · 4 · 2 · 0 · 2 · 0', meaning: 'Siapa namamu?', mnemonic: '什么 (apa) + 名字 (nama)', options: ['Siapa namamu?', 'Dari mana asalmu?', 'Berapa harganya?', 'Jam berapa?'], answer: 'Siapa namamu?' },
              { id: 'zh-q36', type: 'choice', target: '多少钱', reading: 'duōshao qián', tone: '1 · 3 · 2', meaning: 'Arti pertanyaan', mnemonic: '多少 (berapa) + 钱 (uang)', options: ['Di mana?', 'Berapa harganya?', 'Siapa dia?', 'Kapan pulang?'], answer: 'Berapa harganya?' },
              { id: 'zh-b1', type: 'listening', target: '太贵了', reading: 'tài guì le', tone: '4 · 4 · 0', meaning: 'Terlalu mahal!', mnemonic: '太 (terlalu) + 贵 (mahal) + 了', options: ['Terlalu mahal!', 'Sangat murah', 'Bagus sekali', 'Saya mau ini'], answer: 'Terlalu mahal!' },
              { id: 'zh-b2', type: 'builder', target: '我要这个', reading: 'wǒ yào zhège', tone: '3 · 4 · 4 · 0', meaning: 'Saya mau ini', mnemonic: '我 (saya) + 要 (mau) + 这个 (yang ini)', tiles: ['这个', '我', '要', '不'], answer: '我要这个' },
              { id: 'zh-q37', type: 'builder', target: '我是印尼人', reading: 'wǒ shì Yìnní rén', tone: '3 · 4 · 4 · 2 · 2', meaning: 'Saya orang Indonesia', mnemonic: '我 (saya) + 是 (adalah) + 印尼人 (orang Indonesia)', tiles: ['印尼人', '是', '我', '你'], answer: '我是印尼人' },
              { id: 'zh-q39', type: 'writing', target: '太', reading: 'tài', tone: 'Nada 4 ↘', meaning: 'Sangat / Terlalu', mnemonic: 'Huruf 大 (besar) + 1 titik di bawah', strokes: 4 },
            ],
          },
        ],
      },
      {
        id: 'zh-u5',
        title: 'Ekspresi Asli',
        lessons: [
          {
            id: 'zh-l8',
            title: '加油 · 没问题 · 开心',
            badge: 'mixed',
            questions: [
              { id: 'zh-e1', type: 'listening', target: '加油', reading: 'jiāyóu', tone: 'Nada 1 + 2', meaning: 'Semangat!', mnemonic: 'Harfiah: tambah bensin (加 + 油) = ayo semangat!', options: ['Semangat!', 'Hati-hati', 'Sampai jumpa', 'Tidak masalah'], answer: 'Semangat!' },
              { id: 'zh-e2', type: 'choice', target: '没问题', reading: 'méi wèntí', tone: '2 · 4 · 2', meaning: 'Arti ungkapan', mnemonic: '没 (tidak ada) + 问题 (masalah)', options: ['Ada masalah', 'Tidak masalah', 'Saya sibuk', 'Tunggu sebentar'], answer: 'Tidak masalah' },
              { id: 'zh-e3', type: 'listening', target: '太好了', reading: 'tài hǎo le', tone: '4 · 3 · 0', meaning: 'Bagus sekali!', mnemonic: '太 (sangat) + 好 (bagus) + 了', options: ['Terlalu mahal', 'Bagus sekali!', 'Sudah malam', 'Tidak tahu'], answer: 'Bagus sekali!' },
              { id: 'zh-e4', type: 'builder', target: '我很开心', reading: 'wǒ hěn kāixīn', tone: '3 · 3 · 1 · 1', meaning: 'Saya sangat senang', mnemonic: '开心 = membuka (开) hati (心)', tiles: ['开心', '很', '我', '累'], answer: '我很开心' },
              { id: 'zh-e5', type: 'choice', target: '真棒', reading: 'zhēn bàng', tone: 'Nada 1 + 4', meaning: 'Arti pujian', mnemonic: 'Pujian natural ala native untuk bilang "keren banget!"', options: ['Sangat lelah', 'Keren banget!', 'Tidak mengerti', 'Permisi'], answer: 'Keren banget!' },
              { id: 'zh-e6', type: 'writing', target: '心', reading: 'xīn', tone: 'Nada 1 →', meaning: 'Hati / Perasaan', mnemonic: 'Lengkungan wadah + 3 titik detak jantung', strokes: 4 },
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
              { id: 'en-q1', type: 'listening', target: 'Good morning', reading: '/ɡʊd ˈmɔːrnɪŋ/', meaning: 'Selamat pagi', mnemonic: 'Tekankan suku kata MOR-ning', options: ['Selamat pagi', 'Selamat tidur', 'Terima kasih', 'Sampai nanti'], answer: 'Selamat pagi' },
              { id: 'en-q2', type: 'builder', target: 'How are you', reading: '/haʊ ɑːr juː/', meaning: 'Apa kabar?', mnemonic: 'Pola tanya: How + to be + subjek', tiles: ['you', 'How', 'are', 'where'], answer: 'How are you' },
              { id: 'en-q3', type: 'choice', target: "I'm looking forward to ___ you.", speechText: "I'm looking forward to meeting you.", reading: '/aɪm ˈlʊkɪŋ ˈfɔːrwərd tuː ˈmiːtɪŋ juː/', meaning: 'Pilih bentuk kata kerja yang tepat', mnemonic: 'Setelah "look forward to", kata kerja memakai V-ing (gerund)', options: ['meet', 'meeting', 'met', 'to meet'], answer: 'meeting' },
              { id: 'en-q4', type: 'choice', target: 'Grateful', reading: '/ˈɡreɪtfəl/', meaning: 'Arti kata', mnemonic: 'Mirip "great" → merasa penuh rasa syukur', options: ['Lelah', 'Bersyukur', 'Cepat', 'Tenang'], answer: 'Bersyukur' },
              { id: 'en-q5', type: 'builder', target: 'Nice to meet you', reading: '/naɪs tuː miːt juː/', meaning: 'Senang bertemu denganmu', mnemonic: 'Nice + to + kata kerja + you', tiles: ['meet', 'Nice', 'you', 'to', 'see'], answer: 'Nice to meet you' },
            ],
          },
          {
            id: 'en-l2',
            title: 'Daily Conversation',
            badge: 'mixed',
            questions: [
              { id: 'en-q6', type: 'listening', target: 'Could you help me', reading: '/kʊd juː help miː/', meaning: 'Bisakah kamu membantuku?', mnemonic: '"Could you" lebih sopan dari "Can you"', options: ['Bisakah kamu membantuku?', 'Di mana rumahmu?', 'Saya sedang makan', 'Tidak masalah'], answer: 'Bisakah kamu membantuku?' },
              { id: 'en-q7', type: 'builder', target: 'I love learning', reading: '/aɪ lʌv ˈlɜːrnɪŋ/', meaning: 'Saya suka belajar', mnemonic: 'Subjek + love + verb-ing', tiles: ['learning', 'I', 'love', 'sleep'], answer: 'I love learning' },
              { id: 'en-q8', type: 'choice', target: 'Makes sense', reading: '/meɪks sens/', meaning: 'Arti frasa', mnemonic: 'Frasa natural untuk bilang "logis / paham"', options: ['Masuk akal', 'Terserah', 'Hati-hati', 'Lupakan saja'], answer: 'Masuk akal' },
              { id: 'en-q9', type: 'listening', target: 'Could you clarify that?', speechText: 'Could you clarify that?', reading: '/kʊd juː ˈklærɪfaɪ ðæt/', meaning: 'Bisakah Anda memperjelas hal itu?', mnemonic: 'Cara sopan & profesional saat meminta penjelasan ulang', options: ['Bisakah Anda memperjelas hal itu?', 'Di mana pintu keluarnya?', 'Saya setuju sepenuhnya', 'Tolong ulangi namanya'], answer: 'Bisakah Anda memperjelas hal itu?' },
              { id: 'en-q10', type: 'builder', target: 'See you tomorrow', reading: '/siː juː təˈmɒroʊ/', meaning: 'Sampai jumpa besok', mnemonic: 'See you + keterangan waktu', tiles: ['tomorrow', 'See', 'you', 'today'], answer: 'See you tomorrow' },
            ],
          },
        ],
      },
      {
        id: 'en-u2',
        title: 'Travel & Social',
        lessons: [
          {
            id: 'en-l4',
            title: 'Ordering & Asking',
            badge: 'mixed',
            questions: [
              { id: 'en-t1', type: 'listening', target: 'Can I get a coffee', reading: '/kæn aɪ ɡet ə ˈkɒfi/', meaning: 'Boleh saya pesan kopi?', mnemonic: '"Can I get..." paling natural saat pesan di kafe', options: ['Boleh saya pesan kopi?', 'Di mana kasirnya?', 'Berapa kembaliannya?', 'Meja untuk dua orang'], answer: 'Boleh saya pesan kopi?' },
              { id: 'en-t2', type: 'builder', target: 'How much is this', reading: '/haʊ mʌtʃ ɪz ðɪs/', meaning: 'Berapa harga ini?', mnemonic: 'How much + is + benda', tiles: ['is', 'How', 'this', 'much', 'many'], answer: 'How much is this' },
              { id: 'en-t3', type: 'choice', target: 'On the house', reading: '/ɒn ðə haʊs/', meaning: 'Arti idiom', mnemonic: 'Sering dipakai di kafe/restoran: gratis dari pemilik', options: ['Di atas rumah', 'Gratis dari restoran', 'Harus dibawa pulang', 'Sudah habis'], answer: 'Gratis dari restoran' },
              { id: 'en-t4', type: 'listening', target: 'Excuse me where is the exit', reading: '/ɪkˈskjuːz miː wer ɪz ði ˈeksɪt/', meaning: 'Permisi, di mana pintu keluar?', mnemonic: 'Exit = pintu keluar', options: ['Permisi, di mana pintu keluar?', 'Jam berapa toko buka?', 'Apakah ini masih tersedia?', 'Boleh saya duduk di sini?'], answer: 'Permisi, di mana pintu keluar?' },
              { id: 'en-t5', type: 'builder', target: 'Check please', reading: '/tʃek pliːz/', meaning: 'Minta tagihannya', mnemonic: 'Singkat & sopan di restoran US', tiles: ['please', 'Check', 'menu'], answer: 'Check please' },
            ],
          },
          {
            id: 'en-l5',
            title: 'Expressing Feelings',
            badge: 'quiz',
            questions: [
              { id: 'en-e1', type: 'choice', target: 'Overwhelmed', reading: '/ˌoʊvərˈwelmd/', meaning: 'Arti kata', mnemonic: 'Merasa kewalahan karena terlalu banyak hal sekaligus', options: ['Bosan', 'Kewalahan', 'Bersemangat', 'Penasaran'], answer: 'Kewalahan' },
              { id: 'en-e2', type: 'listening', target: 'I am proud of you', reading: '/aɪ æm praʊd əv juː/', meaning: 'Saya bangga padamu', mnemonic: 'Proud + of + seseorang', options: ['Saya bangga padamu', 'Saya setuju denganmu', 'Saya butuh bantuanmu', 'Saya rindu kamu'], answer: 'Saya bangga padamu' },
              { id: 'en-e3', type: 'builder', target: 'No worries at all', reading: '/noʊ ˈwɜːriz æt ɔːl/', meaning: 'Jangan khawatir sama sekali', mnemonic: 'Alternatif santai dari "You are welcome"', tiles: ['all', 'No', 'at', 'worries', 'problem'], answer: 'No worries at all' },
              { id: 'en-e4', type: 'choice', target: 'Relieved', reading: '/rɪˈliːvd/', meaning: 'Arti kata', mnemonic: 'Perasaan lega setelah cemas', options: ['Kecewa', 'Lega', 'Gugup', 'Bingung'], answer: 'Lega' },
            ],
          },
        ],
      },
      {
        id: 'en-u3',
        title: 'Work & Fluency',
        lessons: [
          {
            id: 'en-l3',
            title: 'Smart Expressions',
            badge: 'quiz',
            questions: [
              { id: 'en-q11', type: 'listening', target: 'Let me double check', reading: '/let miː ˈdʌbəl tʃek/', meaning: 'Biar saya cek ulang', mnemonic: 'Double check = periksa dua kali agar yakin', options: ['Biar saya cek ulang', 'Saya sudah selesai', 'Mari kita mulai', 'Tolong tunggu'], answer: 'Biar saya cek ulang' },
              { id: 'en-q12', type: 'choice', target: 'Breakthrough', reading: '/ˈbreɪkθruː/', meaning: 'Arti kata', mnemonic: 'Break (menembus) + through (melewati)', options: ['Hambatan', 'Terobosan', 'Istirahat', 'Keputusan'], answer: 'Terobosan' },
              { id: 'en-q13', type: 'builder', target: 'We are on track', reading: '/wiː ɑːr ɒn træk/', meaning: 'Kita sesuai rencana', mnemonic: 'On track = tetap di jalur target', tiles: ['track', 'We', 'on', 'are', 'off'], answer: 'We are on track' },
              { id: 'en-q14', type: 'choice', target: 'Straightforward', reading: '/ˌstreɪtˈfɔːrwərd/', meaning: 'Arti kata', mnemonic: 'Straight (lurus) + forward (ke depan)', options: ['Rumit', 'Jelas & langsung', 'Terlambat', 'Rahasia'], answer: 'Jelas & langsung' },
              { id: 'en-q15', type: 'builder', target: 'Keep up the good work', reading: '/kiːp ʌp ðə ɡʊd wɜːrk/', meaning: 'Pertahankan kerja bagusmu', mnemonic: 'Keep up = terus pertahankan', tiles: ['good', 'Keep', 'work', 'up', 'the'], answer: 'Keep up the good work' },
            ],
          },
          {
            id: 'en-l6',
            title: 'Meetings & Tech',
            badge: 'mixed',
            questions: [
              { id: 'en-m1', type: 'listening', target: 'Let us circle back later', reading: '/let ʌs ˈsɜːrkəl bæk ˈleɪtər/', meaning: 'Mari bahas lagi nanti', mnemonic: 'Circle back = kembali ke topik yang tertunda', options: ['Mari bahas lagi nanti', 'Rapat sudah dibatalkan', 'Tolong kirim filenya', 'Kita perlu rapat lagi'], answer: 'Mari bahas lagi nanti' },
              { id: 'en-m2', type: 'choice', target: 'Bottleneck', reading: '/ˈbɒtəlnek/', meaning: 'Arti istilah', mnemonic: 'Seperti leher botol sempit → titik penghambat alur kerja', options: ['Target utama', 'Titik penghambat', 'Solusi cepat', 'Jadwal rilis'], answer: 'Titik penghambat' },
              { id: 'en-m3', type: 'builder', target: 'That sounds like a plan', reading: '/ðæt saʊndz laɪk ə plæn/', meaning: 'Kedengarannya rencana bagus', mnemonic: 'Respon positif untuk menyetujui usulan', tiles: ['plan', 'That', 'like', 'sounds', 'a'], answer: 'That sounds like a plan' },
              { id: 'en-m4', type: 'choice', target: 'Scalable', reading: '/ˈskeɪləbəl/', meaning: 'Arti istilah', mnemonic: 'Scale (skala) + able → mudah diperbesar kapasitasnya', options: ['Mudah diperbesar skalanya', 'Sangat mahal', 'Sementara saja', 'Sulit diubah'], answer: 'Mudah diperbesar skalanya' },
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
              { id: 'ja-q1', type: 'writing', target: 'あ', reading: 'a', meaning: 'Vokal "a"', mnemonic: 'Ada lengkungan seperti huruf "a" di bawah', strokes: 3 },
              { id: 'ja-q2', type: 'writing', target: 'い', reading: 'i', meaning: 'Vokal "i"', mnemonic: 'Dua garis melengkung berhadapan', strokes: 2 },
              { id: 'ja-q4', type: 'writing', target: 'う', reading: 'u', meaning: 'Vokal "u"', mnemonic: 'Telinga melengkung ke bawah', strokes: 2 },
              { id: 'ja-q3', type: 'listening', target: 'う', reading: 'u', meaning: 'Vokal "u"', mnemonic: 'Garis pendek di atas + lengkungan', options: ['あ', 'い', 'う', 'お'], answer: 'う' },
              { id: 'ja-q5', type: 'choice', target: 'え', reading: 'e', meaning: 'Bunyi huruf', mnemonic: 'Seperti orang berlari cepat', options: ['a', 'i', 'e', 'o'], answer: 'e' },
              { id: 'ja-q6', type: 'writing', target: 'お', reading: 'o', meaning: 'Vokal "o"', mnemonic: 'Mirip あ tapi ada titik kecil di kanan atas', strokes: 3 },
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
              { id: 'ko-q1', type: 'writing', target: '아', reading: 'a', meaning: 'Suku kata "a"', mnemonic: 'Garis kecil mengarah ke KANAN = a', strokes: 3 },
              { id: 'ko-q2', type: 'writing', target: '오', reading: 'o', meaning: 'Suku kata "o"', mnemonic: 'Garis kecil mengarah ke ATAS = o', strokes: 3 },
              { id: 'ko-q3', type: 'listening', target: '우', reading: 'u', meaning: 'Suku kata "u"', mnemonic: 'Garis kecil mengarah ke BAWAH = u', options: ['아', '어', '오', '우'], answer: '우' },
              { id: 'ko-q4', type: 'writing', target: '이', reading: 'i', meaning: 'Suku kata "i"', mnemonic: 'Lingkaran ㅇ + garis tegak lurus ㅣ', strokes: 2 },
            ],
          },
        ],
      },
    ],
  },
];

const ZH_ALL_EXTRA_UNITS: Unit[] = [
  ...ZH_EXTRA_UNITS.filter((u) => u.id !== 'zh-slang-u7'),
  ...ZH_DUO_A1_UNITS,
  ...ZH_DUO_A2_UNITS,
  ...ZH_WORK_LIFE_UNITS,
  ...ZH_PRO_UNITS.filter((u) => u.id === 'zh-pro-chengyu'),
  ...ZH_EXTRA_UNITS.filter((u) => u.id === 'zh-slang-u7'),
  ...ZH_PRO_UNITS.filter((u) => u.id !== 'zh-pro-chengyu'),
];

const COURSE_EXTRAS: Record<
  string,
  { additions: Record<string, Lesson[]>; extraUnits: Unit[]; prependUnits?: Unit[] }
> = {
  zh: { additions: ZH_UNIT_ADDITIONS, extraUnits: ZH_ALL_EXTRA_UNITS },
  en: {
    prependUnits: [...EN_GRAMMAR_CORE_UNITS, ...EN_GRAMMAR_PRO_UNITS],
    additions: EN_UNIT_ADDITIONS,
    extraUnits: EN_EXTRA_UNITS,
  },
  ja: { additions: JA_UNIT_ADDITIONS, extraUnits: JA_EXTRA_UNITS },
  ko: { additions: KO_UNIT_ADDITIONS, extraUnits: KO_EXTRA_UNITS },
};

export const COURSES: Course[] = BASE_COURSES.map((course) => {
  const extra = COURSE_EXTRAS[course.id];
  if (!extra) return course;
  return {
    ...course,
    units: mergeCourseUnits(
      course.units,
      extra.additions,
      extra.extraUnits,
      extra.prependUnits,
    ),
  };
});

export function findCourse(id: string): Course {
  return COURSES.find((c) => c.id === id) || COURSES[0];
}
