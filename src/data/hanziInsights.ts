import { GLYPH_READINGS } from './curriculum';
import { HANZI_DICT } from './hanziDict';

export interface HanziPart {
  glyph: string;
  label: string;
}

export interface SimilarHanzi {
  char: string;
  pinyin: string;
  meaning: string;
  diff: string;
}

export interface HanziInsight {
  char: string;
  pinyin: string;
  meaning: string;
  parts: HanziPart[];
  /** Concise, punchy meaning logic (not long history) */
  logic: string;
  /** Deeper "why is it built like this?" explanation shown when clicking the (i) icon */
  deep?: string;
  similar: SimilarHanzi[];
}

export const HANZI_INSIGHTS: Record<string, HanziInsight> = {
  人: {
    char: '人',
    pinyin: 'rén',
    meaning: 'Orang / Manusia',
    parts: [{ glyph: '丿 + ㇏', label: 'Dua kaki melangkah' }],
    logic: 'Dua goresan saling menopang seperti siluet manusia berdiri berjalan.',
    deep: 'Bentuk ini adalah piktogram murni tubuh manusia dilihat dari samping saat melangkah. Ketika muncul di sisi kiri karakter lain, bentuknya menyempit menjadi radikal 亻 (seperti di 你, 他, 休).',
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: '+ garis tangan terentang' },
      { char: '八', pinyin: 'bā', meaning: 'Delapan', diff: 'Terpisah di atas, tak menyatu' },
      { char: '入', pinyin: 'rù', meaning: 'Masuk', diff: 'Goresan kanan lebih tinggi' },
    ],
  },
  入: {
    char: '入',
    pinyin: 'rù',
    meaning: 'Masuk',
    parts: [{ glyph: '丿 + ㇏', label: 'Arah masuk ke dalam' }],
    logic: 'Kebalikan dari 人: goresan kanan melengkung lebih tinggi mengarah masuk ke bawah.',
    deep: 'Sering tertukar dengan 人 (orang) dan 八 (delapan). Kunci ingatnya: di 人 goresan kiri lebih tinggi, di 八 keduanya terpisah, di 入 goresan kanan menutupi dari atas seperti masuk melewati pintu.',
    similar: [
      { char: '人', pinyin: 'rén', meaning: 'Orang', diff: 'Goresan kiri yang lebih tinggi' },
      { char: '八', pinyin: 'bā', meaning: 'Delapan', diff: 'Terpisah di puncak atas' },
    ],
  },
  大: {
    char: '大',
    pinyin: 'dà',
    meaning: 'Besar',
    parts: [
      { glyph: '人', label: 'Orang' },
      { glyph: '一', label: 'Tangan terentang' },
    ],
    logic: 'Seperti orang (人) merentangkan kedua tangan selebar mungkin untuk menunjukkan sesuatu yang besar.',
    deep: 'Perhatikan keluarga huruf dari siluet manusia: 人 (berdiri biasa) → rentangkan tangan jadi 大 (besar) → tambah garis di atas kepala jadi 天 (langit) → tambah titik ekstra di bawah jadi 太 (kelewat besar = sangat/terlalu). Hafal 1 pola, langsung paham 4 huruf!',
    similar: [
      { char: '人', pinyin: 'rén', meaning: 'Orang', diff: 'Tanpa garis datar tangan' },
      { char: '天', pinyin: 'tiān', meaning: 'Langit / Hari', diff: '+ 1 garis di atas kepala' },
      { char: '太', pinyin: 'tài', meaning: 'Sangat / Terlalu', diff: '+ 1 titik ekstra di bawah' },
      { char: '木', pinyin: 'mù', meaning: 'Pohon', diff: 'Garis tengah lurus vertikal' },
    ],
  },
  天: {
    char: '天',
    pinyin: 'tiān',
    meaning: 'Langit / Hari',
    parts: [
      { glyph: '一', label: 'Batas tertinggi' },
      { glyph: '大', label: 'Manusia besar' },
    ],
    logic: 'Garis datar paling atas di atas kepala orang (大) melambangkan langit yang menaungi manusia.',
    deep: 'Secara harfiah berarti "apa yang ada di atas kepala manusia" = langit. Karena perputaran langit menandai siang dan malam, 天 juga berarti "hari" (今天 hari ini, 明天 besok).',
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Hanya 1 garis datar' },
      { char: '太', pinyin: 'tài', meaning: 'Sangat', diff: 'Titik di bawah, bukan garis atas' },
      { char: '夫', pinyin: 'fū', meaning: 'Suami', diff: 'Garis vertikal tembus ke atas' },
    ],
  },
  夫: {
    char: '夫',
    pinyin: 'fū',
    meaning: 'Suami / Pria dewasa',
    parts: [
      { glyph: '大', label: 'Orang besar' },
      { glyph: '一', label: 'Tusuk konde dewasa' },
    ],
    logic: 'Seperti 天 tapi puncak kepalanya menembus garis atas — melambangkan pria dewasa/suami.',
    deep: 'Beda tipis dengan 天 (langit): di 天 garis atas menutup di atas kepala (langit), sedangkan di 夫 kepala orang menembus garis atas seperti ikat rambut pria dewasa zaman dulu.',
    similar: [
      { char: '天', pinyin: 'tiān', meaning: 'Langit', diff: 'Garis atas menutup, tidak tembus' },
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Hanya 1 garis datar' },
    ],
  },
  太: {
    char: '太',
    pinyin: 'tài',
    meaning: 'Sangat / Terlalu',
    parts: [
      { glyph: '大', label: 'Besar' },
      { glyph: '丶', label: 'Titik ekstra' },
    ],
    logic: 'Sudah besar (大) lalu ditambah satu titik lagi = kelewat besar / sangat / terlalu.',
    deep: 'Bentuk ini adalah variasi penekanan dari 大 (besar). Tambahan satu titik di bawah memberi arti "ekstra / berlebihan", misal 太好了 (bagus sekali) atau 太贵了 (terlalu mahal).',
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Tanpa titik di bawah' },
      { char: '天', pinyin: 'tiān', meaning: 'Langit', diff: 'Garis datar di atas' },
      { char: '犬', pinyin: 'quǎn', meaning: 'Anjing', diff: 'Titik di kanan atas' },
    ],
  },
  犬: {
    char: '犬',
    pinyin: 'quǎn',
    meaning: 'Anjing',
    parts: [
      { glyph: '大', label: 'Bentuk tubuh' },
      { glyph: '丶', label: 'Telinga di kanan atas' },
    ],
    logic: 'Seperti 大 tapi punya titik di kanan atas (seperti telinga anjing).',
    deep: 'Bedakan posisi titiknya: titik di BAWAH = 太 (sangat/terlalu), titik di KANAN ATAS = 犬 (anjing). Di karakter modern sering jadi radikal kiri 犭 (seperti 猫 kucing, 狗 anjing).',
    similar: [
      { char: '太', pinyin: 'tài', meaning: 'Sangat', diff: 'Titik di bawah tengah' },
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Tanpa titik' },
    ],
  },
  家: {
    char: '家',
    pinyin: 'jiā',
    meaning: 'Rumah / Keluarga',
    parts: [
      { glyph: '宀', label: 'Atap' },
      { glyph: '豕', label: 'Ternak (babi)' },
    ],
    logic: 'Atap (宀) yang menaungi sumber pangan/ternak (豕) di bawahnya = tempat menetap & keluarga.',
    deep: 'Kenapa ternak (豕) ada di bawah atap (宀)? Dulu, punya atap sekaligus ternak peliharaan berarti keluarga sudah menetap stabil dan tercukupi pangannya (bukan pengembara). Karena itu gabungan "atap + ternak" langsung melambangkan rumah & keluarga.',
    similar: [
      { char: '安', pinyin: 'ān', meaning: 'Aman / Tenang', diff: 'Atap 宀 + perempuan 女' },
      { char: '字', pinyin: 'zì', meaning: 'Huruf', diff: 'Atap 宀 + anak 子' },
      { char: '宝', pinyin: 'bǎo', meaning: 'Harta', diff: 'Atap 宀 + giok 玉' },
    ],
  },
  安: {
    char: '安',
    pinyin: 'ān',
    meaning: 'Aman / Tenang',
    parts: [
      { glyph: '宀', label: 'Atap rumah' },
      { glyph: '女', label: 'Perempuan' },
    ],
    logic: 'Berada tenang di bawah atap rumah (宀) bersama keluarga = aman & damai.',
    deep: 'Sama-sama memakai radikal atap 宀 seperti 家 (rumah) dan 字 (huruf). Dipakai pada kata 安全 (ānquán = aman) dan 晚安 (wǎn\'ān = selamat tidur).',
    similar: [
      { char: '家', pinyin: 'jiā', meaning: 'Rumah', diff: 'Atap 宀 + 豕' },
      { char: '字', pinyin: 'zì', meaning: 'Huruf', diff: 'Atap 宀 + 子' },
    ],
  },
  字: {
    char: '字',
    pinyin: 'zì',
    meaning: 'Huruf / Karakter',
    parts: [
      { glyph: '宀', label: 'Atap' },
      { glyph: '子', label: 'Anak' },
    ],
    logic: 'Anak (子) yang tumbuh & belajar di bawah atap (宀) = aksara/huruf (汉字 Hànzì).',
    deep: 'Sangat mirip dengan 学 (belajar), bedanya 学 punya 3 titik di atas atap (⺍), sedangkan 字 hanya punya 1 titik atap (宀).',
    similar: [
      { char: '学', pinyin: 'xué', meaning: 'Belajar', diff: 'Atap pakai 3 titik ⺍' },
      { char: '安', pinyin: 'ān', meaning: 'Aman', diff: 'Bawahnya 女, bukan 子' },
    ],
  },
  宝: {
    char: '宝',
    pinyin: 'bǎo',
    meaning: 'Harta / Permata',
    parts: [
      { glyph: '宀', label: 'Atap rumah' },
      { glyph: '玉', label: 'Batu giok' },
    ],
    logic: 'Batu giok berharga (玉) disimpan di bawah atap rumah (宀) = harta karun / kesayangan.',
    deep: 'Batu giok (玉) dulunya simbol kekayaan tertinggi. Dipakai di kata 宝宝 (bǎobao = bayi/kesayangan) dan 宝贝 (bǎobèi = harta/sayang).',
    similar: [
      { char: '家', pinyin: 'jiā', meaning: 'Rumah', diff: 'Atap 宀 + 豕' },
      { char: '王', pinyin: 'wáng', meaning: 'Raja', diff: 'Seperti 玉 tanpa titik & tanpa atap' },
    ],
  },
  好: {
    char: '好',
    pinyin: 'hǎo',
    meaning: 'Baik / Bagus',
    parts: [
      { glyph: '女', label: 'Ibu / Perempuan' },
      { glyph: '子', label: 'Anak' },
    ],
    logic: 'Perempuan/ibu (女) bersama anak (子) melambangkan keharmonisan, kasih, dan hal yang baik.',
    deep: 'Gabungan ini memakai sistem "Gabung Makna" (Ideogram): melihat ibu (女) menggendong anaknya (子) dianggap gambaran paling universal dari rasa aman, kasih sayang, dan sesuatu yang baik (好).',
    similar: [
      { char: '她', pinyin: 'tā', meaning: 'Dia (pr)', diff: 'Sama-sama radikal 女 di kiri' },
      { char: '妈', pinyin: 'mā', meaning: 'Ibu', diff: '女 + 马 (bunyi ma)' },
      { char: '你', pinyin: 'nǐ', meaning: 'Kamu', diff: 'Radikal orang 亻 di kiri' },
    ],
  },
  她: {
    char: '她',
    pinyin: 'tā',
    meaning: 'Dia (perempuan)',
    parts: [
      { glyph: '女', label: 'Perempuan' },
      { glyph: '也', label: 'Penanda bunyi' },
    ],
    logic: 'Radikal perempuan (女) di kiri langsung membedakannya dari 他 (dia laki-laki).',
    deep: 'Cara baca 她 (dia pr) dan 他 (dia lk) sama persis: tā (Nada 1). Bedanya hanya pada radikal kiri: 女 untuk perempuan, 亻 untuk laki-laki/umum.',
    similar: [
      { char: '他', pinyin: 'tā', meaning: 'Dia (lk)', diff: 'Kiri pakai 亻, bukan 女' },
      { char: '好', pinyin: 'hǎo', meaning: 'Baik', diff: 'Kanan pakai 子, bukan 也' },
    ],
  },
  他: {
    char: '他',
    pinyin: 'tā',
    meaning: 'Dia (laki-laki / umum)',
    parts: [
      { glyph: '亻', label: 'Orang' },
      { glyph: '也', label: 'Penanda bunyi' },
    ],
    logic: 'Radikal orang (亻) di kiri menandakan kata ganti orang ketiga ("dia").',
    deep: 'Bandingkan trio kata ganti orang: 你 (kamu), 他 (dia lk), 她 (dia pr), 们 (jamak). Semua memakai radikal orang 亻 atau 女 di sebelah kiri.',
    similar: [
      { char: '她', pinyin: 'tā', meaning: 'Dia (pr)', diff: 'Kiri pakai 女, bukan 亻' },
      { char: '你', pinyin: 'nǐ', meaning: 'Kamu', diff: 'Kanan pakai 尔, bukan 也' },
    ],
  },
  妈: {
    char: '妈',
    pinyin: 'mā',
    meaning: 'Ibu / Mama',
    parts: [
      { glyph: '女', label: 'Perempuan (makna)' },
      { glyph: '马', label: 'Kuda — penanda bunyi "ma"' },
    ],
    logic: 'Radikal perempuan (女) sebagai makna + 马 (mǎ) murni sebagai penanda bunyi "mā".',
    deep: 'Contoh klasik Phono-Semantic (Pinjam Bunyi): 马 (kuda, mǎ) TIDAK berarti ibu itu kuda! 马 hanya dipakai karena bunyinya mirip "mā", lalu radikal 女 di kiri memberi arti perempuan/ibu.',
    similar: [
      { char: '好', pinyin: 'hǎo', meaning: 'Baik', diff: 'Kanan pakai 子, bukan 马' },
      { char: '她', pinyin: 'tā', meaning: 'Dia (pr)', diff: 'Kanan pakai 也' },
    ],
  },
  爸: {
    char: '爸',
    pinyin: 'bà',
    meaning: 'Ayah / Papa',
    parts: [
      { glyph: '父', label: 'Ayah (makna)' },
      { glyph: '巴', label: 'Penanda bunyi "ba"' },
    ],
    logic: 'Atas 父 (ayah) sebagai kategori makna + bawah 巴 (bā) sebagai penanda bunyi "bà".',
    deep: 'Sama seperti 妈 (ibu), karakter 爸 memakai sistem Pinjam Bunyi: bagian atas 父 memberi makna ayah, bagian bawah 巴 memberi tahu cara bacanya ("ba").',
    similar: [
      { char: '妈', pinyin: 'mā', meaning: 'Ibu', diff: 'Kiri-kanan 女 + 马' },
      { char: '家', pinyin: 'jiā', meaning: 'Rumah', diff: 'Atap 宀 + 豕' },
    ],
  },
  你: {
    char: '你',
    pinyin: 'nǐ',
    meaning: 'Kamu',
    parts: [
      { glyph: '亻', label: 'Orang' },
      { glyph: '尔', label: 'Penunjuk lawan bicara' },
    ],
    logic: 'Radikal orang (亻) di kiri menandakan kata ganti untuk orang yang diajak bicara.',
    similar: [
      { char: '他', pinyin: 'tā', meaning: 'Dia (lk)', diff: '亻 + 也' },
      { char: '们', pinyin: 'men', meaning: 'Jamak (-an)', diff: '亻 + 门 (pintu)' },
      { char: '休', pinyin: 'xiū', meaning: 'Istirahat', diff: '亻 + 木 (pohon)' },
    ],
  },
  们: {
    char: '们',
    pinyin: 'men',
    meaning: 'Penanda jamak (kami/kalian)',
    parts: [
      { glyph: '亻', label: 'Orang' },
      { glyph: '门', label: 'Pintu (bunyi mén → men)' },
    ],
    logic: 'Orang (亻) + 门 (penanda bunyi men) = mengubah kata ganti jadi jamak (我们 kami, 你们 kalian).',
    deep: 'Contoh Pinjam Bunyi lagi: 门 (mén = pintu) dipakai sebagai kode baca "men", ditambah 亻 di kiri karena khusus digunakan untuk orang banyak.',
    similar: [
      { char: '你', pinyin: 'nǐ', meaning: 'Kamu', diff: '亻 + 尔' },
      { char: '他', pinyin: 'tā', meaning: 'Dia', diff: '亻 + 也' },
    ],
  },
  休: {
    char: '休',
    pinyin: 'xiū',
    meaning: 'Istirahat',
    parts: [
      { glyph: '亻', label: 'Orang' },
      { glyph: '木', label: 'Pohon' },
    ],
    logic: 'Orang (亻) bersandar berteduh di samping pohon (木) = beristirahat.',
    deep: 'Salah satu Hanzi gabung-makna paling mudah diingat: bayangkan seseorang duduk santai bersandar di batang pohon rindang untuk beristirahat (休息 xiūxi).',
    similar: [
      { char: '木', pinyin: 'mù', meaning: 'Pohon', diff: 'Tanpa orang 亻 di kiri' },
      { char: '本', pinyin: 'běn', meaning: 'Akar / Buku', diff: '木 + garis di bawah' },
    ],
  },
  我: {
    char: '我',
    pinyin: 'wǒ',
    meaning: 'Saya / Aku',
    parts: [
      { glyph: '手', label: 'Tangan' },
      { glyph: '戈', label: 'Tombak penjaga' },
    ],
    logic: 'Tangan menggenggam senjata penjaga diri = menunjuk diri sendiri ("saya").',
    deep: 'Bentuk aslinya adalah tombak bergerigi yang digenggam tangan. Karena bunyi kuno senjata itu sama dengan kata "saya", karakternya dipinjam permanen menjadi kata ganti "saya".',
    similar: [
      { char: '找', pinyin: 'zhǎo', meaning: 'Mencari', diff: 'Radikal tangan 扌 + 戈' },
      { char: '钱', pinyin: 'qián', meaning: 'Uang', diff: 'Radikal logam 钅 di kiri' },
    ],
  },
  找: {
    char: '找',
    pinyin: 'zhǎo',
    meaning: 'Mencari',
    parts: [
      { glyph: '扌', label: 'Tangan' },
      { glyph: '戈', label: 'Alat' },
    ],
    logic: 'Radikal tangan (扌) di kiri menunjukkan aksi mencari/meraih sesuatu.',
    deep: 'Sangat mirip dengan 我 (saya), bedanya bagian kiri 找 lebih sederhana (hanya radikal tangan 扌 3 goresan).',
    similar: [
      { char: '我', pinyin: 'wǒ', meaning: 'Saya', diff: 'Bagian kiri lebih penuh (手)' },
      { char: '钱', pinyin: 'qián', meaning: 'Uang', diff: 'Kiri pakai logam 钅' },
    ],
  },
  钱: {
    char: '钱',
    pinyin: 'qián',
    meaning: 'Uang',
    parts: [
      { glyph: '钅', label: 'Logam / Emas' },
      { glyph: '戋', label: 'Penanda bunyi' },
    ],
    logic: 'Radikal logam (钅) di kiri menandakan koin logam = uang.',
    deep: 'Karena uang zaman dulu terbuat dari koin logam/tembaga, radikal kiri 钅 (logam) dipakai untuk semua hal terkait logam & uang (多少钱 = berapa uang/harganya).',
    similar: [
      { char: '我', pinyin: 'wǒ', meaning: 'Saya', diff: 'Tanpa radikal logam 钅' },
      { char: '找', pinyin: 'zhǎo', meaning: 'Mencari', diff: 'Kiri pakai tangan 扌' },
    ],
  },
  口: {
    char: '口',
    pinyin: 'kǒu',
    meaning: 'Mulut',
    parts: [{ glyph: '口', label: 'Bentuk mulut terbuka' }],
    logic: 'Kotak terbuka seperti bentuk mulut. Jadi radikal utama untuk kata makan, minum, bicara.',
    similar: [
      { char: '日', pinyin: 'rì', meaning: 'Matahari', diff: 'Ada 1 garis di tengah' },
      { char: '中', pinyin: 'zhōng', meaning: 'Tengah', diff: 'Garis vertikal menembus' },
      { char: '四', pinyin: 'sì', meaning: 'Empat', diff: 'Ada 2 garis lengkung di dalam' },
    ],
  },
  日: {
    char: '日',
    pinyin: 'rì',
    meaning: 'Matahari / Hari',
    parts: [{ glyph: '日', label: 'Lingkaran matahari + inti cahaya' }],
    logic: 'Bentuk matahari dengan satu garis cahaya di tengah; satu siklus matahari = satu hari.',
    similar: [
      { char: '口', pinyin: 'kǒu', meaning: 'Mulut', diff: 'Kosong di tengah' },
      { char: '月', pinyin: 'yuè', meaning: 'Bulan', diff: '2 garis dalam + kaki kiri melengkung' },
      { char: '白', pinyin: 'bái', meaning: 'Putih', diff: '+ 1 garis kecil di puncak atas' },
      { char: '明', pinyin: 'míng', meaning: 'Terang / Besok', diff: '日 + 月 berdampingan' },
    ],
  },
  白: {
    char: '白',
    pinyin: 'bái',
    meaning: 'Putih / Cerah',
    parts: [
      { glyph: '丿', label: 'Sinar pertama' },
      { glyph: '日', label: 'Matahari' },
    ],
    logic: 'Matahari (日) dengan satu sinar kecil di puncak = cahaya putih terang.',
    deep: 'Bandingkan tangga bentuknya: 口 (kosong = mulut) → 日 (+ garis tengah = matahari) → 白 (+ sinar atas = putih) → 百 (+ garis satu 一 di atas = 100, pinjam bunyi bái → bǎi).',
    similar: [
      { char: '百', pinyin: 'bǎi', meaning: 'Ratus (100)', diff: '+ 1 garis datar 一 di atas' },
      { char: '日', pinyin: 'rì', meaning: 'Matahari', diff: 'Tanpa garis kecil di atas' },
    ],
  },
  月: {
    char: '月',
    pinyin: 'yuè',
    meaning: 'Bulan',
    parts: [{ glyph: '月', label: 'Bulan sabit' }],
    logic: 'Bentuk bulan sabit dengan dua garis; satu siklus bulan = satu bulan kalender.',
    similar: [
      { char: '日', pinyin: 'rì', meaning: 'Matahari', diff: 'Kotak tertutup, 1 garis tengah' },
      { char: '明', pinyin: 'míng', meaning: 'Terang / Besok', diff: 'Gabungan 日 + 月' },
      { char: '用', pinyin: 'yòng', meaning: 'Pakai', diff: 'Ada garis vertikal di tengah' },
    ],
  },
  用: {
    char: '用',
    pinyin: 'yòng',
    meaning: 'Memakai / Menggunakan',
    parts: [{ glyph: '用', label: 'Wadah / alat bersekat' }],
    logic: 'Mirip 月 (bulan) tapi dibelah garis tegak di tengah — melambangkan alat yang digunakan.',
    deep: 'Bedakan dengan 月 (bulan): di 用 ada garis vertikal yang membelah kotak bagian dalam dari atas ke bawah.',
    similar: [
      { char: '月', pinyin: 'yuè', meaning: 'Bulan', diff: 'Tanpa garis vertikal tengah' },
      { char: '明', pinyin: 'míng', meaning: 'Terang', diff: '日 + 月 berdampingan' },
    ],
  },
  明: {
    char: '明',
    pinyin: 'míng',
    meaning: 'Terang / Besok',
    parts: [
      { glyph: '日', label: 'Matahari' },
      { glyph: '月', label: 'Bulan' },
    ],
    logic: 'Matahari (日) dan bulan (月) digabung = sangat terang; hari yang terang berikutnya = besok (明天).',
    deep: 'Matahari menerangi siang dan bulan menerangi malam. Dua sumber cahaya terkuat digabung menghasilkan arti "terang benderang / jelas" (明白 míngbai = paham).',
    similar: [
      { char: '日', pinyin: 'rì', meaning: 'Matahari', diff: 'Hanya bagian kiri' },
      { char: '月', pinyin: 'yuè', meaning: 'Bulan', diff: 'Hanya bagian kanan' },
      { char: '朋', pinyin: 'péng', meaning: 'Teman', diff: 'Dua bulan 月 + 月 berdampingan' },
    ],
  },
  朋: {
    char: '朋',
    pinyin: 'péng',
    meaning: 'Teman / Sahabat',
    parts: [
      { glyph: '月', label: 'Sisi 1' },
      { glyph: '月', label: 'Sisi 2 (berpasangan)' },
    ],
    logic: 'Dua bentuk kembar berdiri berdampingan = sahabat/teman (朋友 péngyou).',
    deep: 'Dulu menggambarkan dua untaian kerang/giok yang diikat bersama dalam jumlah sama — simbol kesetaraan & persahabatan sejati.',
    similar: [
      { char: '明', pinyin: 'míng', meaning: 'Terang / Besok', diff: 'Kiri 日 (matahari), kanan 月' },
      { char: '月', pinyin: 'yuè', meaning: 'Bulan', diff: 'Hanya 1 buah' },
    ],
  },
  水: {
    char: '水',
    pinyin: 'shuǐ',
    meaning: 'Air',
    parts: [{ glyph: '水', label: 'Arus sungai + percikan' }],
    logic: 'Garis tengah seperti aliran air sungai, dengan percikan kecil di sisi kiri dan kanan.',
    similar: [
      { char: '木', pinyin: 'mù', meaning: 'Pohon', diff: 'Garis datar lurus di atas' },
      { char: '火', pinyin: 'huǒ', meaning: 'Api', diff: 'Dua titik bara + bentuk 人' },
      { char: '永', pinyin: 'yǒng', meaning: 'Abadi', diff: '+ titik di puncak atas' },
    ],
  },
  永: {
    char: '永',
    pinyin: 'yǒng',
    meaning: 'Abadi / Selamanya',
    parts: [
      { glyph: '丶', label: 'Mata air atas' },
      { glyph: '水', label: 'Aliran air panjang' },
    ],
    logic: 'Air (水) yang terus mengalir tanpa henti dari hulu = abadi / selamanya (永远 yǒngyuǎn).',
    deep: 'Karakter 永 sangat terkenal dalam kaligrafi Tiongkok karena satu huruf ini mengandung 8 jenis goresan dasar Hanzi sekaligus!',
    similar: [
      { char: '水', pinyin: 'shuǐ', meaning: 'Air', diff: 'Tanpa titik di puncak atas' },
      { char: '木', pinyin: 'mù', meaning: 'Pohon', diff: 'Garis datar lurus di atas' },
    ],
  },
  火: {
    char: '火',
    pinyin: 'huǒ',
    meaning: 'Api',
    parts: [
      { glyph: '人', label: 'Lidah api' },
      { glyph: '丶丿', label: 'Percikan bara' },
    ],
    logic: 'Kobaran api di tengah dengan dua percikan bara yang melompat di kanan kiri.',
    similar: [
      { char: '人', pinyin: 'rén', meaning: 'Orang', diff: 'Tanpa 2 percikan samping' },
      { char: '水', pinyin: 'shuǐ', meaning: 'Air', diff: 'Garis tengah vertikal berkait' },
      { char: '灭', pinyin: 'miè', meaning: 'Padam', diff: 'Garis penutup 一 di atas 火' },
    ],
  },
  灭: {
    char: '灭',
    pinyin: 'miè',
    meaning: 'Padam / Memadamkan',
    parts: [
      { glyph: '一', label: 'Penutup' },
      { glyph: '火', label: 'Api' },
    ],
    logic: 'Api (火) ditutup rapat dengan garis datar (一) dari atas = api padam!',
    deep: 'Visual yang sangat logis: menutup api dari udara membuat apinya mati/padam.',
    similar: [
      { char: '火', pinyin: 'huǒ', meaning: 'Api', diff: 'Tanpa garis penutup di atas' },
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Garis di tengah, bukan di atas' },
    ],
  },
  山: {
    char: '山',
    pinyin: 'shān',
    meaning: 'Gunung',
    parts: [{ glyph: '山', label: 'Tiga puncak gunung' }],
    logic: 'Tiga puncak berdiri tegak dengan puncak tengah paling tinggi seperti siluet pegunungan.',
    similar: [
      { char: '出', pinyin: 'chū', meaning: 'Keluar', diff: 'Dua gunung bertumpuk' },
      { char: '三', pinyin: 'sān', meaning: 'Tiga', diff: '3 garis horizontal, bukan vertikal' },
    ],
  },
  出: {
    char: '出',
    pinyin: 'chū',
    meaning: 'Keluar',
    parts: [
      { glyph: '山', label: 'Puncak atas' },
      { glyph: '山', label: 'Puncak bawah' },
    ],
    logic: 'Dua bentuk 山 bertumpuk menembus ke atas seperti tunas yang tumbuh keluar dari tanah.',
    similar: [
      { char: '山', pinyin: 'shān', meaning: 'Gunung', diff: 'Hanya 1 tingkat' },
    ],
  },
  木: {
    char: '木',
    pinyin: 'mù',
    meaning: 'Kayu / Pohon',
    parts: [
      { glyph: '十', label: 'Batang & dahan' },
      { glyph: '人', label: 'Akar menyebar' },
    ],
    logic: 'Batang tegak, dahan melebar, dan akar menjulur ke bawah = pohon utuh.',
    similar: [
      { char: '本', pinyin: 'běn', meaning: 'Akar / Buku', diff: '+ 1 garis tanda di akar bawah' },
      { char: '休', pinyin: 'xiū', meaning: 'Istirahat', diff: 'Orang 亻 bersandar di 木' },
      { char: '林', pinyin: 'lín', meaning: 'Hutan', diff: 'Dua pohon 木 + 木' },
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Tanpa batang vertikal di tengah' },
    ],
  },
  本: {
    char: '本',
    pinyin: 'běn',
    meaning: 'Akar / Dasar / Satuan buku',
    parts: [
      { glyph: '木', label: 'Pohon' },
      { glyph: '一', label: 'Tanda di akar bawah' },
    ],
    logic: 'Pohon (木) diberi garis penunjuk tepat di bagian akar bawah = asal/dasar/buku.',
    deep: 'Bandingkan: 木 (pohon) → beri tanda di bawah jadi 本 (akar/dasar/satuan buku, misal 一本书 = satu buku).',
    similar: [
      { char: '木', pinyin: 'mù', meaning: 'Pohon', diff: 'Tanpa garis di bawah' },
      { char: '体', pinyin: 'tǐ', meaning: 'Tubuh', diff: '+ radikal orang 亻 di kiri' },
    ],
  },
  林: {
    char: '林',
    pinyin: 'lín',
    meaning: 'Hutan',
    parts: [
      { glyph: '木', label: 'Pohon 1' },
      { glyph: '木', label: 'Pohon 2' },
    ],
    logic: 'Dua pohon (木 + 木) berdiri berdampingan = hutan kecil; tiga pohon (森) = hutan rimba!',
    similar: [
      { char: '木', pinyin: 'mù', meaning: 'Pohon', diff: 'Hanya 1 pohon' },
      { char: '休', pinyin: 'xiū', meaning: 'Istirahat', diff: 'Kiri orang 亻, kanan pohon 木' },
    ],
  },
  中: {
    char: '中',
    pinyin: 'zhōng',
    meaning: 'Tengah / Tiongkok',
    parts: [
      { glyph: '口', label: 'Area / sasaran' },
      { glyph: '丨', label: 'Garis pusat' },
    ],
    logic: 'Garis tegak membelah tepat di pusat kotak = titik tengah.',
    similar: [
      { char: '口', pinyin: 'kǒu', meaning: 'Mulut', diff: 'Tanpa garis vertikal tengah' },
      { char: '申', pinyin: 'shēn', meaning: 'Mengajukan', diff: 'Ada 1 garis datar tambahan di dalam' },
    ],
  },
  申: {
    char: '申',
    pinyin: 'shēn',
    meaning: 'Mengajukan / Menjelaskan',
    parts: [
      { glyph: '日', label: 'Kotak bergaris' },
      { glyph: '丨', label: 'Garis tembus' },
    ],
    logic: 'Seperti 中 tapi punya 1 garis datar tambahan di dalam kotak.',
    similar: [
      { char: '中', pinyin: 'zhōng', meaning: 'Tengah', diff: 'Tanpa garis datar di dalam' },
      { char: '电', pinyin: 'diàn', meaning: 'Listrik', diff: 'Ujung bawah melengkung ke kanan' },
    ],
  },
  学: {
    char: '学',
    pinyin: 'xué',
    meaning: 'Belajar',
    parts: [
      { glyph: '⺍', label: 'Ilmu yang dituang' },
      { glyph: '冖', label: 'Atap sekolah' },
      { glyph: '子', label: 'Anak' },
    ],
    logic: 'Anak (子) berada di bawah atap (冖) sambil menerima ilmu dari atas = belajar.',
    similar: [
      { char: '字', pinyin: 'zì', meaning: 'Huruf', diff: 'Atap 宀 (1 titik) + 子' },
      { char: '子', pinyin: 'zǐ', meaning: 'Anak', diff: 'Hanya bagian bawahnya saja' },
    ],
  },
  子: {
    char: '子',
    pinyin: 'zǐ',
    meaning: 'Anak',
    parts: [{ glyph: '子', label: 'Bayi merentangkan tangan' }],
    logic: 'Kepala di atas, tangan terentang di tengah, dan badan di bawah = siluet anak kecil.',
    similar: [
      { char: '字', pinyin: 'zì', meaning: 'Huruf', diff: '+ atap 宀 di atas' },
      { char: '好', pinyin: 'hǎo', meaning: 'Baik', diff: '+ 女 di kiri' },
    ],
  },
  爱: {
    char: '爱',
    pinyin: 'ài',
    meaning: 'Cinta / Suka',
    parts: [
      { glyph: '爫', label: 'Tangan melindungi' },
      { glyph: '冖', label: 'Naungan' },
      { glyph: '友', label: 'Teman' },
    ],
    logic: 'Tangan dan naungan yang menjaga orang terdekat (友) di bawahnya = rasa cinta & sayang.',
    similar: [
      { char: '友', pinyin: 'yǒu', meaning: 'Teman', diff: 'Bagian bawah dari 爱' },
      { char: '受', pinyin: 'shòu', meaning: 'Menerima', diff: 'Bawahnya 又, bukan 友' },
    ],
  },
  友: {
    char: '友',
    pinyin: 'yǒu',
    meaning: 'Teman',
    parts: [{ glyph: '𠂇 + 又', label: 'Dua tangan berjabat' }],
    logic: 'Dua tangan saling membantu/berjabat = teman (朋友 péngyou).',
    similar: [
      { char: '爱', pinyin: 'ài', meaning: 'Cinta', diff: '+ atap pelindung di atas' },
      { char: '左', pinyin: 'zuǒ', meaning: 'Kiri', diff: 'Bawahnya 工, bukan 又' },
    ],
  },
  受: {
    char: '受',
    pinyin: 'shòu',
    meaning: 'Menerima',
    parts: [
      { glyph: '爫', label: 'Tangan memberi' },
      { glyph: '冖', label: 'Benda' },
      { glyph: '又', label: 'Tangan menerima' },
    ],
    logic: 'Tangan atas menyerahkan benda ke tangan bawah (又) = menerima.',
    similar: [
      { char: '爱', pinyin: 'ài', meaning: 'Cinta', diff: 'Bawahnya 友, bukan 又' },
    ],
  },
  吃: {
    char: '吃',
    pinyin: 'chī',
    meaning: 'Makan',
    parts: [
      { glyph: '口', label: 'Mulut' },
      { glyph: '乞', label: 'Meminta / mengisi' },
    ],
    logic: 'Radikal mulut (口) di kiri langsung memberi sinyal makna yang berhubungan dengan makan.',
    similar: [
      { char: '喝', pinyin: 'hē', meaning: 'Minum', diff: 'Sama-sama radikal 口 di kiri' },
      { char: '听', pinyin: 'tīng', meaning: 'Dengar', diff: '口 + 斤' },
      { char: '叫', pinyin: 'jiào', meaning: 'Memanggil', diff: '口 + 丩' },
    ],
  },
  喝: {
    char: '喝',
    pinyin: 'hē',
    meaning: 'Minum',
    parts: [
      { glyph: '口', label: 'Mulut' },
      { glyph: '曷', label: 'Penanda bunyi' },
    ],
    logic: 'Radikal mulut (口) di kiri menandakan aktivitas minum.',
    deep: 'Pola cerdas "Kiri = Kategori, Kanan = Bunyi": bandingkan 喝 (minum, kiri pakai mulut 口) dengan 渴 (haus, kiri pakai tetes air 氵). Kanan sama persis, beda radikal kiri langsung mengubah artinya!',
    similar: [
      { char: '渴', pinyin: 'kě', meaning: 'Haus', diff: 'Kiri pakai air 氵, bukan mulut 口' },
      { char: '吃', pinyin: 'chī', meaning: 'Makan', diff: 'Sama-sama radikal 口 di kiri' },
    ],
  },
  渴: {
    char: '渴',
    pinyin: 'kě',
    meaning: 'Haus',
    parts: [
      { glyph: '氵', label: 'Air (makna)' },
      { glyph: '曷', label: 'Penanda bunyi' },
    ],
    logic: 'Radikal tiga tetes air (氵) di kiri menandakan rasa butuh air = haus.',
    deep: 'Pasangan kembar dengan 喝 (minum): butuh mulut (口) untuk 喝 (minum), butuh air (氵) karena 渴 (haus).',
    similar: [
      { char: '喝', pinyin: 'hē', meaning: 'Minum', diff: 'Kiri pakai mulut 口, bukan air 氵' },
    ],
  },
  听: {
    char: '听',
    pinyin: 'tīng',
    meaning: 'Mendengar',
    parts: [
      { glyph: '口', label: 'Suara / mulut' },
      { glyph: '斤', label: 'Penanda bentuk' },
    ],
    logic: 'Radikal mulut (口) di kiri melambangkan menangkap suara yang diucapkan = mendengar.',
    similar: [
      { char: '吃', pinyin: 'chī', meaning: 'Makan', diff: '口 + 乞' },
      { char: '叫', pinyin: 'jiào', meaning: 'Memanggil', diff: '口 + 丩' },
    ],
  },
  叫: {
    char: '叫',
    pinyin: 'jiào',
    meaning: 'Memanggil / Bernama',
    parts: [
      { glyph: '口', label: 'Mulut' },
      { glyph: '丩', label: 'Penanda bunyi' },
    ],
    logic: 'Mulut (口) berseru memanggil nama seseorang (你叫什么名字 = siapa namamu).',
    similar: [
      { char: '吃', pinyin: 'chī', meaning: 'Makan', diff: '口 + 乞' },
      { char: '听', pinyin: 'tīng', meaning: 'Dengar', diff: '口 + 斤' },
    ],
  },
  书: {
    char: '书',
    pinyin: 'shū',
    meaning: 'Buku',
    parts: [{ glyph: '书', label: 'Tumpukan halaman + pembatas' }],
    logic: 'Dua lipatan lembaran yang dijilid oleh garis tegak dan satu titik pembatas = buku.',
    similar: [
      { char: '买', pinyin: 'mǎi', meaning: 'Beli', diff: 'Bawahnya bentuk 大 (besar)' },
      { char: '写', pinyin: 'xiě', meaning: 'Tulis', diff: 'Ada atap 冖 di atas' },
    ],
  },
  买: {
    char: '买',
    pinyin: 'mǎi',
    meaning: 'Membeli',
    parts: [
      { glyph: '乛', label: 'Keranjang' },
      { glyph: '头', label: 'Barang' },
    ],
    logic: 'Seperti meletakkan barang ke dalam keranjang belanja = membeli (买单 bayar bill).',
    deep: 'Bedakan dengan 卖 (mài = menjual): 卖 punya tanda tambah 十 di atasnya — ingat saja "menjual = mendapat tambahan (+) uang".',
    similar: [
      { char: '书', pinyin: 'shū', meaning: 'Buku', diff: 'Garis vertikal tembus' },
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Tanpa lipatan atas' },
    ],
  },
  写: {
    char: '写',
    pinyin: 'xiě',
    meaning: 'Menulis',
    parts: [
      { glyph: '冖', label: 'Atap meja' },
      { glyph: '与', label: 'Goresan pena' },
    ],
    logic: 'Tangan menggoreskan karakter di bawah atap/meja = menulis (写字 menulis huruf).',
    similar: [
      { char: '书', pinyin: 'shū', meaning: 'Buku', diff: 'Tanpa atap 冖 di atas' },
    ],
  },
  心: {
    char: '心',
    pinyin: 'xīn',
    meaning: 'Hati / Perasaan',
    parts: [{ glyph: '心', label: 'Wadah jantung + 3 detak' }],
    logic: 'Garis melengkung dengan tiga titik seperti detak jantung = hati & emosi.',
    similar: [
      { char: '必', pinyin: 'bì', meaning: 'Harus / Pasti', diff: '心 dibelah garis diagonal' },
      { char: '小', pinyin: 'xiǎo', meaning: 'Kecil', diff: 'Garis tengah tegak lurus' },
    ],
  },
  必: {
    char: '必',
    pinyin: 'bì',
    meaning: 'Harus / Pasti',
    parts: [
      { glyph: '心', label: 'Hati' },
      { glyph: '丿', label: 'Garis ketegasan' },
    ],
    logic: 'Hati (心) yang ditegaskan dengan satu garis mantap = pasti / wajib (必须 bìxū).',
    similar: [
      { char: '心', pinyin: 'xīn', meaning: 'Hati', diff: 'Tanpa garis miring pembelah' },
    ],
  },
  小: {
    char: '小',
    pinyin: 'xiǎo',
    meaning: 'Kecil',
    parts: [{ glyph: '小', label: 'Tiga butir mungil' }],
    logic: 'Satu garis mungil di tengah diapit dua titik kecil = lawan dari 大 (besar).',
    similar: [
      { char: '心', pinyin: 'xīn', meaning: 'Hati', diff: 'Garis bawah melengkung tidur' },
      { char: '少', pinyin: 'shǎo', meaning: 'Sedikit', diff: '+ 1 garis miring panjang di bawah' },
    ],
  },
  十: {
    char: '十',
    pinyin: 'shí',
    meaning: 'Sepuluh',
    parts: [{ glyph: '十', label: 'Dua garis menyilang' }],
    logic: 'Tanda silang utuh seperti dua tangan menyilang = angka genap 10.',
    similar: [
      { char: '千', pinyin: 'qiān', meaning: 'Ribu (1.000)', diff: '+ 1 garis miring di puncak atas' },
      { char: '七', pinyin: 'qī', meaning: 'Tujuh', diff: 'Ujung bawah melengkung ke kanan' },
      { char: '土', pinyin: 'tǔ', meaning: 'Tanah', diff: '+ garis datar alas di bawah' },
    ],
  },
  土: {
    char: '土',
    pinyin: 'tǔ',
    meaning: 'Tanah / Bumi',
    parts: [
      { glyph: '十', label: 'Tunas/gundukan' },
      { glyph: '一', label: 'Permukaan tanah' },
    ],
    logic: 'Gundukan (十) yang bertumpu di atas permukaan datar (一) = tanah.',
    deep: 'Bandingkan: 十 (sepuluh, tanpa alas) → 土 (tanah, garis bawah lebih panjang) → 士 (sarjana, garis atas lebih panjang).',
    similar: [
      { char: '十', pinyin: 'shí', meaning: 'Sepuluh', diff: 'Tanpa garis alas bawah' },
      { char: '干', pinyin: 'gān', meaning: 'Kering', diff: 'Garis atas rata, tanpa alas bawah' },
      { char: '王', pinyin: 'wáng', meaning: 'Raja', diff: 'Punya 3 garis datar' },
    ],
  },
  百: {
    char: '百',
    pinyin: 'bǎi',
    meaning: 'Ratus (100)',
    parts: [
      { glyph: '一', label: 'Satu' },
      { glyph: '白', label: 'Penanda bunyi "bai"' },
    ],
    logic: 'Satu (一) di atas 白 (bái) sebagai penanda bunyi bǎi = seratus.',
    deep: 'Kenapa ada 白 (putih)? Bukan karena warna putih! Di Mandarin ada sistem "Pinjam Bunyi" (Phono-Semantic): bunyi 白 (bái) hampir sama dengan 100 (bǎi). Jadi 白 dipakai murni sebagai kode cara baca, lalu ditambah garis 一 di atasnya untuk membedakannya menjadi angka 100.',
    similar: [
      { char: '白', pinyin: 'bái', meaning: 'Putih', diff: 'Tanpa garis datar di atas' },
      { char: '日', pinyin: 'rì', meaning: 'Matahari', diff: 'Tanpa garis & titik di atas' },
    ],
  },
  千: {
    char: '千',
    pinyin: 'qiān',
    meaning: 'Ribu (1.000)',
    parts: [
      { glyph: '丿', label: 'Topi miring' },
      { glyph: '十', label: 'Sepuluh' },
    ],
    logic: 'Angka sepuluh (十) diberi topi miring di atas = naik kelipatan menjadi seribu.',
    deep: 'Asalnya adalah karakter 人 (orang, penanda bunyi kuno) yang digabung dengan 一 (satu) untuk menandai 1.000. Lama-lama bentuknya menyederhana menjadi 十 + garis miring di atas — sangat mudah diingat sebagai "10 yang diberi mahkota = 1.000".',
    similar: [
      { char: '十', pinyin: 'shí', meaning: 'Sepuluh', diff: 'Tanpa topi miring di atas' },
      { char: '干', pinyin: 'gān', meaning: 'Kering / Bekerja', diff: 'Garis atas datar, bukan miring' },
    ],
  },
  干: {
    char: '干',
    pinyin: 'gān / gàn',
    meaning: 'Kering (gān) / Mengerjakan (gàn)',
    parts: [
      { glyph: '一', label: 'Palang atas rata' },
      { glyph: '十', label: 'Tiang penyangga' },
    ],
    logic: 'Bentuk seperti 千 (seribu), tapi garis paling atasnya DATAR (一), bukan miring (丿).',
    deep: 'Karakter 干 punya 2 bacaan populer: gān (Nada 1 = kering, mis. 干杯 gānbēi = bersulang/habiskan gelas!) dan gàn (Nada 4 = melakukan/bekerja, mis. 干什么 = lagi ngapain?).',
    similar: [
      { char: '千', pinyin: 'qiān', meaning: 'Ribu (1.000)', diff: 'Garis atas miring (丿), bukan datar' },
      { char: '十', pinyin: 'shí', meaning: 'Sepuluh', diff: 'Hanya 1 garis datar' },
      { char: '土', pinyin: 'tǔ', meaning: 'Tanah', diff: 'Garis datar ekstra ada di bawah' },
    ],
  },
  王: {
    char: '王',
    pinyin: 'wáng',
    meaning: 'Raja',
    parts: [
      { glyph: '三', label: 'Langit · Manusia · Bumi' },
      { glyph: '丨', label: 'Pemimpin penghubung' },
    ],
    logic: 'Tiga garis datar (langit, manusia, bumi) dihubungkan satu garis tegak = Raja.',
    deep: 'Filosofi visual paling ikonik di Hanzi: raja (王) adalah sosok tegak yang menyatukan tiga lapisan alam (三).',
    similar: [
      { char: '三', pinyin: 'sān', meaning: 'Tiga', diff: 'Tanpa garis vertikal tengah' },
      { char: '土', pinyin: 'tǔ', meaning: 'Tanah', diff: 'Hanya 2 garis datar' },
    ],
  },
  一: {
    char: '一',
    pinyin: 'yī',
    meaning: 'Satu',
    parts: [{ glyph: '一', label: '1 garis datar' }],
    logic: 'Satu goresan horizontal tunggal melambangkan angka satu.',
    similar: [
      { char: '二', pinyin: 'èr', meaning: 'Dua', diff: '2 garis datar' },
      { char: '三', pinyin: 'sān', meaning: 'Tiga', diff: '3 garis datar' },
    ],
  },
  二: {
    char: '二',
    pinyin: 'èr',
    meaning: 'Dua',
    parts: [{ glyph: '二', label: '2 garis datar' }],
    logic: 'Dua goresan horizontal melambangkan angka dua.',
    similar: [
      { char: '一', pinyin: 'yī', meaning: 'Satu', diff: '1 garis datar' },
      { char: '三', pinyin: 'sān', meaning: 'Tiga', diff: '3 garis datar' },
      { char: '土', pinyin: 'tǔ', meaning: 'Tanah', diff: 'Ditambah garis tegak di tengah' },
    ],
  },
  三: {
    char: '三',
    pinyin: 'sān',
    meaning: 'Tiga',
    parts: [{ glyph: '三', label: '3 garis datar' }],
    logic: 'Tiga goresan horizontal melambangkan angka tiga.',
    similar: [
      { char: '二', pinyin: 'èr', meaning: 'Dua', diff: '2 garis datar' },
      { char: '王', pinyin: 'wáng', meaning: 'Raja', diff: 'Ditembus garis vertikal di tengah' },
    ],
  },
  四: {
    char: '四',
    pinyin: 'sì',
    meaning: 'Empat',
    parts: [
      { glyph: '囗', label: 'Bingkai 4 sisi' },
      { glyph: '儿', label: 'Dua garis dalam' },
    ],
    logic: 'Bingkai empat sisi dengan dua lekukan di dalam = angka 4.',
    similar: [
      { char: '口', pinyin: 'kǒu', meaning: 'Mulut', diff: 'Kosong di dalam' },
      { char: '西', pinyin: 'xī', meaning: 'Barat', diff: '+ garis datar di atas bingkai' },
    ],
  },
  西: {
    char: '西',
    pinyin: 'xī',
    meaning: 'Barat',
    parts: [
      { glyph: '一', label: 'Atap atas' },
      { glyph: '四', label: 'Sarang burung' },
    ],
    logic: 'Mirip 四 (empat) dengan garis atap lebar di atas — melambangkan arah Barat.',
    deep: 'Dulu berbentuk sarang tempat burung kembali saat matahari terbenam di Barat (西). Dipakai juga pada kata 东西 (dōngxi = barang/benda).',
    similar: [
      { char: '四', pinyin: 'sì', meaning: 'Empat', diff: 'Tanpa garis datar di atas' },
    ],
  },
  五: {
    char: '五',
    pinyin: 'wǔ',
    meaning: 'Lima',
    parts: [{ glyph: '五', label: 'Bingkai 5 sudut' }],
    logic: 'Garis atas-bawah menyambung dengan palang tengah membentuk siluet angka 5.',
    similar: [
      { char: '正', pinyin: 'zhèng', meaning: 'Benar / Tepat', diff: 'Semua garis tegak lurus' },
      { char: '三', pinyin: 'sān', meaning: 'Tiga', diff: 'Tanpa garis tegak penghubung' },
    ],
  },
  正: {
    char: '正',
    pinyin: 'zhèng',
    meaning: 'Benar / Lurus / Sedang',
    parts: [
      { glyph: '一', label: 'Garis lurus' },
      { glyph: '止', label: 'Berhenti tepat' },
    ],
    logic: 'Semua garis berdiri tegak lurus & simetris = tepat, benar, lurus.',
    deep: 'Beda dengan 五 (lima): di 五 ada garis miring di tengah dan garis kanan menutup ke bawah, sedangkan 正 semuanya garis siku tegak lurus (dipakai untuk menghitung tally 5 di Asia Timur!).',
    similar: [
      { char: '五', pinyin: 'wǔ', meaning: 'Lima', diff: 'Garis tengah miring & tertutup kanan' },
    ],
  },
  六: {
    char: '六',
    pinyin: 'liù',
    meaning: 'Enam',
    parts: [
      { glyph: '亠', label: 'Topi' },
      { glyph: '八', label: 'Dua kaki terbuka' },
    ],
    logic: 'Titik & garis atap di atas dua kaki terbuka = angka 6.',
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Garis tengah menyatu ke atas' },
      { char: '文', pinyin: 'wén', meaning: 'Tulisan', diff: 'Dua kaki bawah bersilang (×)' },
    ],
  },
  七: {
    char: '七',
    pinyin: 'qī',
    meaning: 'Tujuh',
    parts: [{ glyph: '七', label: 'Angka 7 terbalik' }],
    logic: 'Palang miring dan lengkungan ke kanan terlihat seperti angka 7 terbalik.',
    similar: [
      { char: '十', pinyin: 'shí', meaning: 'Sepuluh', diff: 'Ujung bawah lurus, tak melengkung' },
      { char: '九', pinyin: 'jiǔ', meaning: 'Sembilan', diff: 'Goresan kanan melengkung keluar + kait' },
    ],
  },
  八: {
    char: '八',
    pinyin: 'bā',
    meaning: 'Delapan',
    parts: [{ glyph: '八', label: 'Dua garis membelah' }],
    logic: 'Dua garis terbuka lebar ke bawah seperti membagi dua sisi = angka 8.',
    similar: [
      { char: '人', pinyin: 'rén', meaning: 'Orang', diff: 'Menyatu di bagian atas' },
      { char: '入', pinyin: 'rù', meaning: 'Masuk', diff: 'Menyatu ke kanan atas' },
    ],
  },
  九: {
    char: '九',
    pinyin: 'jiǔ',
    meaning: 'Sembilan',
    parts: [{ glyph: '九', label: 'Lengan melengkung + kait' }],
    logic: 'Satu tarikan melengkung penuh lalu mengait ke atas = angka 9.',
    similar: [
      { char: '七', pinyin: 'qī', meaning: 'Tujuh', diff: 'Tanpa kait ujung atas' },
      { char: '力', pinyin: 'lì', meaning: 'Tenaga', diff: 'Kait mengarah ke kiri dalam' },
    ],
  },
  力: {
    char: '力',
    pinyin: 'lì',
    meaning: 'Tenaga / Kekuatan',
    parts: [{ glyph: '力', label: 'Lengan berotot / bajak' }],
    logic: 'Mirip 九 (sembilan), tapi kait ujungnya mengarah ke KIRI DALAM seperti otot kuat.',
    similar: [
      { char: '九', pinyin: 'jiǔ', meaning: 'Sembilan', diff: 'Melengkung keluar ke kanan + kait atas' },
    ],
  },
  不: {
    char: '不',
    pinyin: 'bù',
    meaning: 'Tidak',
    parts: [{ glyph: '不', label: 'Atap + garis penolak' }],
    logic: 'Garis atas menahan arah ke atas = penyangkalan / tidak.',
    similar: [
      { char: '木', pinyin: 'mù', meaning: 'Pohon', diff: 'Garis vertikal tembus ke atas' },
      { char: '下', pinyin: 'xià', meaning: 'Bawah', diff: 'Hanya 1 titik di kanan, tanpa garis kiri' },
    ],
  },
  下: {
    char: '下',
    pinyin: 'xià',
    meaning: 'Bawah / Turun',
    parts: [
      { glyph: '一', label: 'Garis batas atas' },
      { glyph: '卜', label: 'Penunjuk ke bawah' },
    ],
    logic: 'Penunjuk arah mengarah ke bawah di bawah garis datar = bawah / turun.',
    deep: 'Lawan langsung dari 上 (shàng = atas) yang garis penunjuknya berada di atas garis datar.',
    similar: [
      { char: '不', pinyin: 'bù', meaning: 'Tidak', diff: 'Punya goresan kiri & kanan' },
      { char: '上', pinyin: 'shàng', meaning: 'Atas', diff: 'Garis datar ada di bawah' },
    ],
  },
  上: {
    char: '上',
    pinyin: 'shàng',
    meaning: 'Atas / Naik',
    parts: [
      { glyph: '卜', label: 'Penunjuk ke atas' },
      { glyph: '一', label: 'Garis dasar' },
    ],
    logic: 'Penunjuk arah berdiri di atas garis dasar = atas / naik.',
    similar: [
      { char: '下', pinyin: 'xià', meaning: 'Bawah', diff: 'Garis datar ada di atas' },
    ],
  },
  文: {
    char: '文',
    pinyin: 'wén',
    meaning: 'Tulisan / Bahasa',
    parts: [
      { glyph: '亠', label: 'Topi' },
      { glyph: '乂', label: 'Pola silang' },
    ],
    logic: 'Pola garis bersilang di bawah atap melambangkan guratan aksara & bahasa.',
    similar: [
      { char: '六', pinyin: 'liù', meaning: 'Enam', diff: 'Dua kaki bawah terpisah, tak menyilang' },
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Tanpa titik di puncak atas' },
    ],
  },
};

export function getHanziShortInfo(
  char: string,
  fallbackPinyin?: string,
  fallbackMeaning?: string
): { pinyin: string; meaning: string } {
  const full = HANZI_INSIGHTS[char];
  if (full) return { pinyin: full.pinyin, meaning: full.meaning };

  const dict = HANZI_DICT[char];
  if (dict) return { pinyin: dict.pinyin, meaning: dict.meaning };

  return {
    pinyin: fallbackPinyin || GLYPH_READINGS[char] || '',
    meaning: fallbackMeaning || 'Karakter Hanzi',
  };
}

export function getHanziInsight(char: string, fallbackPinyin?: string, fallbackMeaning?: string): HanziInsight {
  if (HANZI_INSIGHTS[char]) return HANZI_INSIGHTS[char];

  // Look up concise per-character meaning & pinyin before falling back to word-level hints
  const dict = HANZI_DICT[char];
  const lookupPinyin = dict?.pinyin || fallbackPinyin || GLYPH_READINGS[char] || '';
  const lookupMeaning = dict?.meaning || fallbackMeaning || 'Karakter Hanzi';

  return {
    char,
    pinyin: lookupPinyin,
    meaning: lookupMeaning,
    parts: [{ glyph: char, label: 'Bentuk utuh' }],
    logic: dict
      ? `"${char}" (${dict.pinyin}) berarti "${dict.meaning}". Perhatikan struktur utama dan radikalnya agar mudah diingat.`
      : `Perhatikan struktur utama dan keseimbangan radikal pada karakter "${char}" agar mudah dibedakan.`,
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Orang merentangkan tangan' },
      { char: '家', pinyin: 'jiā', meaning: 'Rumah', diff: 'Atap 宀 + ternak 豕' },
    ],
  };
}

export const FEATURED_INSIGHT_CHARS = ['家', '大', '百', '千', '干', '人', '天', '太', '好', '明', '休', '喝'];
