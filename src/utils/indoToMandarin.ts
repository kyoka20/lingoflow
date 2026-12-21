import { COURSES, GLYPH_READINGS } from '../data/curriculum';
import { HANZI_DICT } from '../data/hanziDict';
import { HANZI_INSIGHTS } from '../data/hanziInsights';
import { isHanziChar } from '../components/StrokeAnimator';

export interface HanziCharBreakdown {
  char: string;
  pinyin?: string;
  meaning?: string;
}

export interface MandarinTranslation {
  source: string;
  hanzi: string;
  pinyin: string;
  engine: 'live' | 'local';
  chars: HanziCharBreakdown[];
}

interface LocalEntry {
  hanzi: string;
  pinyin: string;
}

// High-frequency everyday Indonesian phrases & words for instant zero-latency & offline fallback
const CORE_INDO_PHRASES: Record<string, LocalEntry> = {
  'halo': { hanzi: '你好', pinyin: 'nǐ hǎo' },
  'hai': { hanzi: '你好', pinyin: 'nǐ hǎo' },
  'apa kabar': { hanzi: '你好吗', pinyin: 'nǐ hǎo ma' },
  'selamat pagi': { hanzi: '早上好', pinyin: 'zǎoshang hǎo' },
  'selamat siang': { hanzi: '中午好', pinyin: 'zhōngwǔ hǎo' },
  'selamat sore': { hanzi: '下午好', pinyin: 'xiàwǔ hǎo' },
  'selamat malam': { hanzi: '晚上好', pinyin: 'wǎnshang hǎo' },
  'selamat tidur': { hanzi: '晚安', pinyin: 'wǎn ān' },
  'terima kasih': { hanzi: '谢谢', pinyin: 'xièxie' },
  'terima kasih banyak': { hanzi: '非常感谢', pinyin: 'fēicháng gǎnxiè' },
  'sama sama': { hanzi: '不客气', pinyin: 'bù kèqi' },
  'maaf': { hanzi: '对不起', pinyin: 'duìbuqǐ' },
  'permisi': { hanzi: '不好意思', pinyin: 'bù hǎoyìsi' },
  'tidak apa apa': { hanzi: '没关系', pinyin: 'méi guānxi' },
  'sampai jumpa': { hanzi: '再见', pinyin: 'zàijiàn' },
  'dadah': { hanzi: '拜拜', pinyin: 'bàibài' },
  'tolong': { hanzi: '请', pinyin: 'qǐng' },
  'silakan': { hanzi: '请', pinyin: 'qǐng' },
  'saya': { hanzi: '我', pinyin: 'wǒ' },
  'aku': { hanzi: '我', pinyin: 'wǒ' },
  'kamu': { hanzi: '你', pinyin: 'nǐ' },
  'anda': { hanzi: '您', pinyin: 'nín' },
  'dia': { hanzi: '他', pinyin: 'tā' },
  'kami': { hanzi: '我们', pinyin: 'wǒmen' },
  'kita': { hanzi: '我们', pinyin: 'wǒmen' },
  'kalian': { hanzi: '你们', pinyin: 'nǐmen' },
  'mereka': { hanzi: '他们', pinyin: 'tāmen' },
  'ini': { hanzi: '这个', pinyin: 'zhège' },
  'itu': { hanzi: '那个', pinyin: 'nàge' },
  'ya': { hanzi: '是', pinyin: 'shì' },
  'iya': { hanzi: '是的', pinyin: 'shì de' },
  'tidak': { hanzi: '不', pinyin: 'bù' },
  'bukan': { hanzi: '不是', pinyin: 'bù shì' },
  'belum': { hanzi: '还没', pinyin: 'hái méi' },
  'sudah': { hanzi: '已经', pinyin: 'yǐjīng' },
  'sedang': { hanzi: '正在', pinyin: 'zhèngzài' },
  'mau': { hanzi: '想', pinyin: 'xiǎng' },
  'ingin': { hanzi: '想', pinyin: 'xiǎng' },
  'suka': { hanzi: '喜欢', pinyin: 'xǐhuan' },
  'cinta': { hanzi: '爱', pinyin: 'ài' },
  'punya': { hanzi: '有', pinyin: 'yǒu' },
  'ada': { hanzi: '有', pinyin: 'yǒu' },
  'tidak ada': { hanzi: '没有', pinyin: 'méiyǒu' },
  'tidak punya': { hanzi: '没有', pinyin: 'méiyǒu' },
  'bisa': { hanzi: '会', pinyin: 'huì' },
  'boleh': { hanzi: '可以', pinyin: 'kěyǐ' },
  'harus': { hanzi: '必须', pinyin: 'bìxū' },
  'makan': { hanzi: '吃', pinyin: 'chī' },
  'minum': { hanzi: '喝', pinyin: 'hē' },
  'tidur': { hanzi: '睡觉', pinyin: 'shuìjiào' },
  'pergi': { hanzi: '去', pinyin: 'qù' },
  'datang': { hanzi: '来', pinyin: 'lái' },
  'pulang': { hanzi: '回家', pinyin: 'huíjiā' },
  'belajar': { hanzi: '学习', pinyin: 'xuéxí' },
  'bekerja': { hanzi: '工作', pinyin: 'gōngzuò' },
  'kerja': { hanzi: '工作', pinyin: 'gōngzuò' },
  'beli': { hanzi: '买', pinyin: 'mǎi' },
  'lihat': { hanzi: '看', pinyin: 'kàn' },
  'baca': { hanzi: '读', pinyin: 'dú' },
  'tulis': { hanzi: '写', pinyin: 'xiě' },
  'bicara': { hanzi: '说', pinyin: 'shuō' },
  'dengar': { hanzi: '听', pinyin: 'tīng' },
  'tahu': { hanzi: '知道', pinyin: 'zhīdào' },
  'mengerti': { hanzi: '明白', pinyin: 'míngbai' },
  'paham': { hanzi: '懂', pinyin: 'dǒng' },
  'hari ini': { hanzi: '今天', pinyin: 'jīntiān' },
  'besok': { hanzi: '明天', pinyin: 'míngtiān' },
  'kemarin': { hanzi: '昨天', pinyin: 'zuótiān' },
  'sekarang': { hanzi: '现在', pinyin: 'xiànzài' },
  'nanti': { hanzi: '待会儿', pinyin: 'dāihuìr' },
  'pagi': { hanzi: '早上', pinyin: 'zǎoshang' },
  'siang': { hanzi: '中午', pinyin: 'zhōngwǔ' },
  'sore': { hanzi: '下午', pinyin: 'xiàwǔ' },
  'malam': { hanzi: '晚上', pinyin: 'wǎnshang' },
  'nasi': { hanzi: '米饭', pinyin: 'mǐfàn' },
  'nasi goreng': { hanzi: '炒饭', pinyin: 'chǎofàn' },
  'air': { hanzi: '水', pinyin: 'shuǐ' },
  'kopi': { hanzi: '咖啡', pinyin: 'kāfēi' },
  'teh': { hanzi: '茶', pinyin: 'chá' },
  'rumah': { hanzi: '家', pinyin: 'jiā' },
  'sekolah': { hanzi: '学校', pinyin: 'xuéxiào' },
  'kantor': { hanzi: '办公室', pinyin: 'bàngōngshì' },
  'teman': { hanzi: '朋友', pinyin: 'péngyou' },
  'keluarga': { hanzi: '家人', pinyin: 'jiārén' },
  'indonesia': { hanzi: '印度尼西亚', pinyin: 'Yìndùníxīyà' },
  'mandarin': { hanzi: '中文', pinyin: 'Zhōngwén' },
  'bahasa mandarin': { hanzi: '中文', pinyin: 'Zhōngwén' },
  'sangat': { hanzi: '很', pinyin: 'hěn' },
  'sekali': { hanzi: '非常', pinyin: 'fēicháng' },
  'baik': { hanzi: '好', pinyin: 'hǎo' },
  'bagus': { hanzi: '很好', pinyin: 'hěn hǎo' },
  'enak': { hanzi: '好吃', pinyin: 'hǎochī' },
  'lapar': { hanzi: '饿', pinyin: 'è' },
  'haus': { hanzi: '渴', pinyin: 'kě' },
  'capek': { hanzi: '累', pinyin: 'lèi' },
  'lelah': { hanzi: '累', pinyin: 'lèi' },
  'senang': { hanzi: '高兴', pinyin: 'gāoxìng' },
  'bahagia': { hanzi: '开心', pinyin: 'kāixīn' },
  'di': { hanzi: '在', pinyin: 'zài' },
  'ke': { hanzi: '去', pinyin: 'qù' },
  'dan': { hanzi: '和', pinyin: 'hé' },
  'dengan': { hanzi: '和', pinyin: 'hé' },
  'atau': { hanzi: '或者', pinyin: 'huòzhě' },
  'tapi': { hanzi: '但是', pinyin: 'dànshì' },
  'tetapi': { hanzi: '但是', pinyin: 'dànshì' },
  'karena': { hanzi: '因为', pinyin: 'yīnwèi' },
  'jadi': { hanzi: '所以', pinyin: 'suǒyǐ' },
  'juga': { hanzi: '也', pinyin: 'yě' },
  'apa': { hanzi: '什么', pinyin: 'shénme' },
  'siapa': { hanzi: '谁', pinyin: 'shéi' },
  'dimana': { hanzi: '在哪里', pinyin: 'zài nǎlǐ' },
  'di mana': { hanzi: '在哪里', pinyin: 'zài nǎlǐ' },
  'kapan': { hanzi: '什么时候', pinyin: 'shénme shíhou' },
  'kenapa': { hanzi: '为什么', pinyin: 'wèishénme' },
  'mengapa': { hanzi: '为什么', pinyin: 'wèishénme' },
  'bagaimana': { hanzi: '怎么', pinyin: 'zěnme' },
  'berapa': { hanzi: '多少', pinyin: 'duōshao' },
  'berapa harga': { hanzi: '多少钱', pinyin: 'duōshao qián' },
};

function normalizeIndo(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Lazily build combined Indonesian -> Mandarin dictionary and per-Hanzi info map
let indoDictCache: Map<string, LocalEntry> | null = null;
let charInfoCache: Map<string, { pinyin: string; meaning: string }> | null = null;

function getCharInfoMap(): Map<string, { pinyin: string; meaning: string }> {
  if (charInfoCache) return charInfoCache;
  const map = new Map<string, { pinyin: string; meaning: string }>();

  for (const [ch, info] of Object.entries(HANZI_DICT)) {
    map.set(ch, { pinyin: info.pinyin, meaning: info.meaning });
  }
  for (const [ch, info] of Object.entries(HANZI_INSIGHTS)) {
    if (info.pinyin) {
      map.set(ch, {
        pinyin: info.pinyin,
        meaning: info.meaning || map.get(ch)?.meaning || '',
      });
    }
  }
  for (const [ch, reading] of Object.entries(GLYPH_READINGS)) {
    if (isHanziChar(ch) && !map.has(ch)) {
      map.set(ch, { pinyin: reading, meaning: '' });
    }
  }

  charInfoCache = map;
  return map;
}

function getIndoDict(): Map<string, LocalEntry> {
  if (indoDictCache) return indoDictCache;
  const map = new Map<string, LocalEntry>();

  // 1. Seed from single-Hanzi dictionaries (lowest priority)
  const charMap = getCharInfoMap();
  for (const [ch, info] of charMap.entries()) {
    if (!info.meaning) continue;
    const parts = info.meaning.split(/[\/,;()]/);
    for (const part of parts) {
      const key = normalizeIndo(part);
      if (key && key.length >= 2 && !map.has(key)) {
        map.set(key, { hanzi: ch, pinyin: info.pinyin.split('/')[0].trim() });
      }
    }
  }

  // 2. Seed from Mandarin curriculum questions (medium priority)
  const zhCourse = COURSES.find((c) => c.id === 'zh');
  if (zhCourse) {
    for (const unit of zhCourse.units) {
      for (const lesson of unit.lessons) {
        const list = lesson.subModes
          ? lesson.subModes.flatMap((m) => m.questions)
          : lesson.questions;
        for (const q of list) {
          if (!q.target || !q.reading || !q.meaning) continue;
          if (!Array.from(q.target).some((c) => isHanziChar(c))) continue;
          const cleanMeaning = q.meaning.replace(/\([^)]*\)/g, '');
          const variants = cleanMeaning.split(/[\/;]/);
          for (const v of variants) {
            const key = normalizeIndo(v);
            if (key) {
              map.set(key, { hanzi: q.target, pinyin: q.reading });
            }
          }
        }
      }
    }
  }

  // 3. Seed curated everyday Indonesian phrases (highest priority)
  for (const [k, v] of Object.entries(CORE_INDO_PHRASES)) {
    map.set(normalizeIndo(k), v);
  }

  indoDictCache = map;
  return map;
}

export function extractHanziBreakdown(hanzi: string): HanziCharBreakdown[] {
  const charMap = getCharInfoMap();
  const seen = new Set<string>();
  const list: HanziCharBreakdown[] = [];

  for (const ch of Array.from(hanzi)) {
    if (!isHanziChar(ch) || seen.has(ch)) continue;
    seen.add(ch);
    const info = charMap.get(ch);
    list.push({
      char: ch,
      pinyin: info?.pinyin,
      meaning: info?.meaning,
    });
  }
  return list;
}

function buildPinyinFallback(hanzi: string): string {
  const charMap = getCharInfoMap();
  const out: string[] = [];
  for (const ch of Array.from(hanzi)) {
    if (isHanziChar(ch)) {
      const info = charMap.get(ch);
      out.push(info?.pinyin ? info.pinyin.split('/')[0].trim() : ch);
    } else if (ch.trim()) {
      out.push(ch);
    }
  }
  return out.join(' ').replace(/\s+([，。！？,.!?])/g, '$1').trim();
}

/**
 * Instant offline/local Indonesian -> Mandarin phrase & word translator.
 */
export function translateIndoLocal(source: string): MandarinTranslation | null {
  const trimmed = source.trim();
  if (!trimmed) return null;

  const dict = getIndoDict();
  const fullKey = normalizeIndo(trimmed);
  if (!fullKey) return null;

  const exact = dict.get(fullKey);
  if (exact) {
    return {
      source: trimmed,
      hanzi: exact.hanzi,
      pinyin: exact.pinyin,
      engine: 'local',
      chars: extractHanziBreakdown(exact.hanzi),
    };
  }

  const words = fullKey.split(' ').filter(Boolean);
  const hanziParts: string[] = [];
  const pinyinParts: string[] = [];
  let matchedAny = false;

  let i = 0;
  while (i < words.length) {
    let found: LocalEntry | undefined;
    let span = 1;

    for (let len = Math.min(4, words.length - i); len >= 1; len--) {
      const gram = words.slice(i, i + len).join(' ');
      const hit = dict.get(gram);
      if (hit) {
        found = hit;
        span = len;
        break;
      }
    }

    if (found) {
      matchedAny = true;
      hanziParts.push(found.hanzi);
      pinyinParts.push(found.pinyin);
      i += span;
    } else {
      hanziParts.push(words[i]);
      pinyinParts.push(words[i]);
      i += 1;
    }
  }

  if (!matchedAny) return null;

  const hanzi = hanziParts.join('');
  const pinyin = pinyinParts.join(' ');
  return {
    source: trimmed,
    hanzi,
    pinyin,
    engine: 'local',
    chars: extractHanziBreakdown(hanzi),
  };
}

// In-memory LRU-like cache for live translations
const liveCache = new Map<string, MandarinTranslation>();
const MAX_CACHE_SIZE = 150;

function setCache(key: string, val: MandarinTranslation) {
  if (liveCache.size >= MAX_CACHE_SIZE) {
    const firstKey = liveCache.keys().next().value;
    if (firstKey !== undefined) liveCache.delete(firstKey);
  }
  liveCache.set(key, val);
}

export function getCachedTranslation(source: string): MandarinTranslation | null {
  const key = source.trim();
  if (!key) return null;
  return liveCache.get(key) || null;
}

async function fetchGoogleTranslate(
  text: string,
  signal?: AbortSignal
): Promise<{ hanzi: string; pinyin: string } | null> {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=zh-CN&dt=t&dt=rm&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;

  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

  const segments = data[0] as unknown[];
  const hanziChunks: string[] = [];
  const pinyinChunks: string[] = [];

  for (const seg of segments) {
    if (!Array.isArray(seg)) continue;
    if (typeof seg[0] === 'string') {
      hanziChunks.push(seg[0]);
    } else if (seg[0] === null && typeof seg[2] === 'string') {
      pinyinChunks.push(seg[2]);
    }
  }

  const hanzi = hanziChunks.join('').trim();
  if (!hanzi) return null;

  const rawPinyin = pinyinChunks.join(' ').trim();
  const pinyin = rawPinyin || buildPinyinFallback(hanzi);
  return { hanzi, pinyin };
}

async function fetchMyMemoryTranslate(
  text: string,
  signal?: AbortSignal
): Promise<{ hanzi: string; pinyin: string } | null> {
  const url =
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=id|zh-CN`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    responseData?: { translatedText?: string };
  };
  const hanzi = data?.responseData?.translatedText?.trim();
  if (!hanzi) return null;

  return {
    hanzi,
    pinyin: buildPinyinFallback(hanzi),
  };
}

/**
 * Live Indonesian -> Mandarin (Hanzi + Pinyin) translation with
 * automatic fallback chain: Google GTX -> MyMemory -> Local dictionary.
 */
export async function translateIndoToMandarin(
  source: string,
  signal?: AbortSignal
): Promise<MandarinTranslation | null> {
  const trimmed = source.trim();
  if (!trimmed) return null;

  const cached = liveCache.get(trimmed);
  if (cached) return cached;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return translateIndoLocal(trimmed);
  }

  try {
    const gRes = await fetchGoogleTranslate(trimmed, signal);
    if (gRes) {
      const result: MandarinTranslation = {
        source: trimmed,
        hanzi: gRes.hanzi,
        pinyin: gRes.pinyin,
        engine: 'live',
        chars: extractHanziBreakdown(gRes.hanzi),
      };
      setCache(trimmed, result);
      return result;
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
  }

  try {
    const mmRes = await fetchMyMemoryTranslate(trimmed, signal);
    if (mmRes) {
      const result: MandarinTranslation = {
        source: trimmed,
        hanzi: mmRes.hanzi,
        pinyin: mmRes.pinyin,
        engine: 'live',
        chars: extractHanziBreakdown(mmRes.hanzi),
      };
      setCache(trimmed, result);
      return result;
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
  }

  return translateIndoLocal(trimmed);
}
