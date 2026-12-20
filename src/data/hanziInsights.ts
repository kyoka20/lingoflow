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
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: '+ garis tangan terentang' },
      { char: '八', pinyin: 'bā', meaning: 'Delapan', diff: 'Terpisah di atas, tak menyatu' },
      { char: '入', pinyin: 'rù', meaning: 'Masuk', diff: 'Goresan kanan lebih tinggi' },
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
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Hanya 1 garis datar' },
      { char: '太', pinyin: 'tài', meaning: 'Sangat', diff: 'Titik di bawah, bukan garis atas' },
      { char: '夫', pinyin: 'fū', meaning: 'Suami', diff: 'Garis vertikal tembus ke atas' },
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
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Tanpa titik di bawah' },
      { char: '天', pinyin: 'tiān', meaning: 'Langit', diff: 'Garis datar di atas' },
      { char: '犬', pinyin: 'quǎn', meaning: 'Anjing', diff: 'Titik di kanan atas' },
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
      { char: '你', pinyin: 'nǐ', meaning: 'Kamu', diff: 'Radikal orang 亻 di kiri' },
      { char: '她', pinyin: 'tā', meaning: 'Dia (pr)', diff: 'Sama-sama radikal 女 di kiri' },
      { char: '妈', pinyin: 'mā', meaning: 'Ibu', diff: '女 + 马 (bunyi ma)' },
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
  我: {
    char: '我',
    pinyin: 'wǒ',
    meaning: 'Saya / Aku',
    parts: [
      { glyph: '手', label: 'Tangan' },
      { glyph: '戈', label: 'Tombak penjaga' },
    ],
    logic: 'Tangan menggenggam senjata penjaga diri = menunjuk diri sendiri ("saya").',
    similar: [
      { char: '找', pinyin: 'zhǎo', meaning: 'Mencari', diff: 'Radikal tangan 扌 + 戈' },
      { char: '钱', pinyin: 'qián', meaning: 'Uang', diff: 'Radikal logam 钅 di kiri' },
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
      { char: '百', pinyin: 'bǎi', meaning: 'Ratus', diff: '+ garis & titik atas (白)' },
      { char: '明', pinyin: 'míng', meaning: 'Terang / Besok', diff: '日 + 月 berdampingan' },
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
  明: {
    char: '明',
    pinyin: 'míng',
    meaning: 'Terang / Besok',
    parts: [
      { glyph: '日', label: 'Matahari' },
      { glyph: '月', label: 'Bulan' },
    ],
    logic: 'Matahari (日) dan bulan (月) digabung = sangat terang; hari yang terang berikutnya = besok (明天).',
    similar: [
      { char: '日', pinyin: 'rì', meaning: 'Matahari', diff: 'Hanya bagian kiri' },
      { char: '月', pinyin: 'yuè', meaning: 'Bulan', diff: 'Hanya bagian kanan' },
      { char: '朋', pinyin: 'péng', meaning: 'Teman', diff: 'Dua bulan 月 + 月 berdampingan' },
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
      { char: '干', pinyin: 'gān', meaning: 'Kering', diff: 'Garis atas datar, bukan miring' },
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

export function getHanziInsight(char: string, fallbackPinyin?: string, fallbackMeaning?: string): HanziInsight {
  if (HANZI_INSIGHTS[char]) return HANZI_INSIGHTS[char];
  return {
    char,
    pinyin: fallbackPinyin || '',
    meaning: fallbackMeaning || 'Karakter Hanzi',
    parts: [{ glyph: char, label: 'Bentuk utuh' }],
    logic: `Perhatikan struktur utama dan keseimbangan radikal pada karakter "${char}" agar mudah dibedakan.`,
    similar: [
      { char: '大', pinyin: 'dà', meaning: 'Besar', diff: 'Orang merentangkan tangan' },
      { char: '家', pinyin: 'jiā', meaning: 'Rumah', diff: 'Atap 宀 + ternak 豕' },
    ],
  };
}

export const FEATURED_INSIGHT_CHARS = ['大', '人', '天', '太', '家', '好', '明', '学', '吃', '喝'];
