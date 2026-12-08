import { ServiceItem, Advantage, WorkflowStep } from './types';

export const AGENCY_INFO = {
  name: 'Nexora',
  shortName: 'Nexora',
  tagline: 'Solusi Praktis Website, Data & AI Bisnis untuk Usaha Anda',
  description:
    'Kami membantu pemilik usaha mengurus kebutuhan digital tanpa istilah rumit: pembuatan website usaha, perapian data Excel, dashboard laporan penjualan di HP, hingga pembuatan AI untuk klasifikasi, clustering, dan prediksi bisnis.',
  email: 'nexoraofficially0@gmail.com',
  phone: '+62 822-9408-7465',
  whatsappNumber: '6282294087465',
  location: 'Medan, Indonesia (Melayani Seluruh Indonesia secara Online)',
  githubUrl: 'https://github.com/ferdinann',
  linkedinUrl: 'https://www.linkedin.com/in/ferdinanta/',
};

export const HERO_METRICS = [
  { value: 'Mulai Rp 100 rb', label: 'Rapikan & Sortir Data' },
  { value: 'Mulai Rp 200 rb', label: 'Pembuatan Website Usaha' },
  { value: '2–7 Hari Kerja', label: 'Pengerjaan Cepat & Terukur' },
  { value: '30 Hari', label: 'Garansi & Bimbingan Pemakaian' },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'data-entry',
    code: '01',
    title: 'Jasa Data Entry & Rapikan Data',
    tagline: 'Rapi, teliti, dan hemat puluhan jam kerja',
    description:
      'Bantu ketik, pindahkan, dan rapikan nota, faktur, struk, atau berkas PDF/kertas ke dalam file Excel yang tertata dan siap pakai.',
    iconName: 'FileSpreadsheet',
    category: 'data',
    highlights: [
      'Dicek ulang dua kali agar bebas salah ketik',
      'Mengubah catatan kertas/foto nota menjadi Excel rapi',
      'Kerahasiaan data usaha terjamin aman',
    ],
    deliverablesSummary: 'File Excel / Google Sheets siap pakai · Rekap hitungan rapi',
    startingPrice: 'Mulai Rp 100.000',
  },
  {
    id: 'web-dev',
    code: '02',
    title: 'Pembuatan Website Usaha',
    tagline: 'Tampilan bersih, cepat dibuka, dan rapi di HP',
    description:
      'Website profil usaha atau katalog produk yang langsung terhubung ke WhatsApp agar calon pembeli mudah percaya dan menghubungi Anda.',
    iconName: 'Globe',
    category: 'web',
    highlights: [
      'Nyaman dibaca di layar HP maupun laptop',
      'Langsung terhubung ke tombol pesan WhatsApp Anda',
      'Mudah ditemukan pelanggan lewat pencarian Google',
    ],
    deliverablesSummary: 'Website siap online · Panduan singkat ganti foto & teks',
    startingPrice: 'Mulai Rp 200.000',
  },
  {
    id: 'data-bi',
    code: '03',
    title: 'Dashboard & Laporan Bisnis',
    tagline: 'Pantau omzet dan stok langsung dari HP',
    description:
      'Ubah catatan penjualan harian yang menumpuk menjadi grafik sederhana. Cek pemasukan, laba, dan barang terlaris dalam satu layar.',
    iconName: 'BarChart3',
    category: 'data',
    highlights: [
      'Grafik penjualan simpel, mudah dibaca siapa saja',
      'Pantau laporan harian atau per cabang dari HP',
      'Ketahui produk paling laku dan stok yang menipis',
    ],
    deliverablesSummary: 'Halaman grafik laporan pribadi · Panduan cara baca sampai paham',
    startingPrice: 'Mulai Rp 300.000',
  },
  {
    id: 'data-labeling',
    code: '04',
    title: 'Penyortiran & Pelabelan Data',
    tagline: 'Kelompokkan ribuan foto produk & dokumen dengan akurat',
    description:
      'Kami bantu memilah, memberi nama kategori, dan menandai ribuan data bisnis seperti foto produk, ulasan pelanggan, atau arsip dokumen.',
    iconName: 'Tag',
    category: 'data',
    highlights: [
      'Sortir ribuan foto, teks, atau dokumen dalam waktu singkat',
      'Kategori rapi sehingga arsip mudah dicari kapan saja',
      'Siap dipakai untuk katalog toko maupun sistem pintar',
    ],
    deliverablesSummary: 'Folder & tabel data terkelompok · Format Excel / CSV standar',
    startingPrice: 'Mulai Rp 100.000',
  },
  {
    id: 'ai-ml',
    code: '05',
    title: 'Jasa Pembuatan AI (Klasifikasi, Clustering & Prediksi)',
    tagline: 'Ubah data usaha menjadi pengelompokan & ramalan yang tepat',
    description:
      'Bangun sistem pintar dari data Anda untuk mengelompokkan pelanggan (clustering), memilah kategori otomatis (klasifikasi), serta memprediksi penjualan dan kebutuhan stok.',
    iconName: 'Cpu',
    category: 'ai',
    highlights: [
      'Klasifikasi otomatis: pilah kategori produk, ulasan, atau dokumen',
      'Clustering: kelompokkan tipe pembeli agar promosi lebih tepat sasaran',
      'Prediksi cerdas: perkirakan tren omzet dan stok barang bulan depan',
    ],
    deliverablesSummary: 'Model AI siap pakai · Hasil uji akurasi · Panduan penggunaan',
    startingPrice: 'Mulai Rp 400.000',
  },
];

export const ADVANTAGES_DATA: Advantage[] = [
  {
    id: 'plain-language',
    title: 'Komunikasi Jelas & Tanpa Ribet',
    description:
      'Kami menjelaskan semuanya dengan bahasa sehari-hari. Anda tidak perlu mengerti istilah pemrograman atau teknis komputer.',
    stat: '100% Bahasa Awam',
    statLabel: 'Pendampingan ramah langkah demi langkah',
  },
  {
    id: 'transparent-price',
    title: 'Biaya Terbuka dari Awal',
    description:
      'Rincian biaya disepakati bersama sebelum pengerjaan dimulai. Tidak ada tagihan tambahan yang mendadak muncul di tengah jalan.',
    stat: 'Mulai Rp 100 rb',
    statLabel: 'Terjangkau untuk UMKM hingga bisnis mapan',
  },
  {
    id: 'fast-delivery',
    title: 'Pengerjaan Cepat & Terpantau',
    description:
      'Setiap kemajuan pekerjaan kami kabari secara berkala lewat WhatsApp sehingga Anda selalu tenang memantau hasilnya.',
    stat: '2–7 Hari Kerja',
    statLabel: 'Rata-rata waktu penyelesaian proyek',
  },
  {
    id: 'full-warranty',
    title: 'Dibimbing Sampai Bisa Pakai',
    description:
      'Setelah selesai, kami tidak langsung lepas tangan. Kami berikan panduan singkat plus garansi bantuan perbaikan gratis.',
    stat: '30 Hari Garansi',
    statLabel: 'Dukungan teknis & revisi ringan purna-jual',
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    title: 'Ceritakan Kebutuhan Anda',
    description:
      'Kirim pesan via WhatsApp atau formulir di bawah. Ceritakan saja kendala bisnis Anda dengan bahasa biasa.',
    timeline: 'Hari ke-1',
  },
  {
    step: '02',
    title: 'Sepakati Rencana & Biaya',
    description:
      'Kami buatkan ringkasan solusi, perkiraan waktu selesai, dan total biaya yang pas dengan anggaran Anda.',
    timeline: 'Hari ke-1 – 2',
  },
  {
    step: '03',
    title: 'Pengerjaan & Cek Bersama',
    description:
      'Tim kami mengerjakan pesanan Anda dan mengirimkan contoh hasilnya lebih dulu agar bisa Anda koreksi jika perlu.',
    timeline: 'Hari ke-2 – 7',
  },
  {
    step: '04',
    title: 'Serah Terima & Bimbingan',
    description:
      'Hasil akhir diserahkan lengkap beserta cara pemakaiannya. Kami dampingi sampai Anda benar-benar nyaman menggunakannya.',
    timeline: 'Selesai + 30 Hari Garansi',
  },
];
