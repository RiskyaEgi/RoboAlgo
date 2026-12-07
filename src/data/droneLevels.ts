import { DroneLevel } from '@/types/game';

export const DRONE_LEVELS: DroneLevel[] = [
  // LEVEL 1: Terbang Lurus Serong 45°
  {
    id: 1,
    title: 'Terbang Pertama Drone',
    start: { x: 20, y: 20 },
    chip: { x: 50, y: 50 },
    goal: { x: 80, y: 80 },
    walls: [],
    availableBlocks: ['HEADING'],
    availableConds: [],
    optimalBlocks: 1,
    tip: 'Klik angka sudut pada blok "arah" untuk memilih arah 45° (serong kanan atas) agar Drone mengambil Chip ⚡ lalu mendarat!',
  },

  // LEVEL 2: Ambil Chip Dulu, Lalu Belok ke Atas
  {
    id: 2,
    title: 'Ambil Chip Lalu Naik',
    start: { x: 20, y: 20 },
    chip: { x: 80, y: 20 },
    goal: { x: 80, y: 80 },
    walls: [],
    availableBlocks: ['HEADING', 'IF_ELSE'],
    availableConds: ['NO_CHIP'],
    optimalBlocks: 3,
    tip: 'Gunakan blok "jika tidak punya Chip ⚡": arahkan ke kanan (0°), lainnya arahkan ke atas (90°)!',
  },

  // LEVEL 3: Terbang Memutari Penghalang Laser
  {
    id: 3,
    title: 'Menghindari Laser Atas',
    start: { x: 20, y: 70 },
    chip: { x: 50, y: 40 },
    goal: { x: 80, y: 70 },
    walls: [{ x1: 50, y1: 58, x2: 50, y2: 100 }],
    availableBlocks: ['HEADING', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT'],
    optimalBlocks: 3,
    tip: 'Ada tembok laser di atas! Jika belum punya Chip ⚡ terbang serong kanan-bawah (315°), lainnya terbang ke kanan-atas (45°)!',
  },

  // LEVEL 4: Mengenal Koordinat X (x < 80)
  {
    id: 4,
    title: 'Lewati Tembok Horizontal',
    start: { x: 20, y: 20 },
    chip: null,
    goal: { x: 80, y: 80 },
    walls: [{ x1: 0, y1: 50, x2: 65, y2: 50 }],
    availableBlocks: ['HEADING', 'IF_ELSE'],
    availableConds: ['X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 3,
    tip: 'Tembok membentang sampai x = 65. Gunakan "jika x < 80 -> arah 0° (kanan), lainnya -> arah 90° (atas)"!',
  },

  // LEVEL 5: Terbang ke Kiri dan Bawah (180° & 270°)
  {
    id: 5,
    title: 'Navigasi Arah Berbalik',
    start: { x: 80, y: 80 },
    chip: null,
    goal: { x: 20, y: 20 },
    walls: [{ x1: 35, y1: 50, x2: 100, y2: 50 }],
    availableBlocks: ['HEADING', 'IF_ELSE'],
    availableConds: ['X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 3,
    tip: 'Drone mulai di kanan atas (80, 80). Jika x > 20 terbang ke kiri (180°), lainnya turun ke bawah (270°)!',
  },

  // LEVEL 6: Logika Bertingkat (Ambil Chip + Koordinat X)
  {
    id: 6,
    title: 'Misi Balik Arah',
    start: { x: 20, y: 20 },
    chip: { x: 80, y: 80 },
    goal: { x: 20, y: 80 },
    walls: [{ x1: 0, y1: 50, x2: 65, y2: 50 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT'],
    optimalBlocks: 5,
    tip: 'Gabungkan kondisi! Jika belum punya Chip ⚡ (terbang kanan jika x < 80, lalu naik 90°). Jika sudah punya, terbang kiri (180°)!',
  },

  // LEVEL 7: Ambil Chip di Kanan Bawah
  {
    id: 7,
    title: 'Menukik ke Bawah',
    start: { x: 20, y: 80 },
    chip: { x: 80, y: 20 },
    goal: { x: 20, y: 20 },
    walls: [{ x1: 0, y1: 50, x2: 65, y2: 50 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT'],
    optimalBlocks: 5,
    tip: 'Drone di kiri atas. Terbang ke kanan (0°) melewati x=80, lalu turun (270°) ambil Chip, terakhir ke kiri (180°)!',
  },

  // LEVEL 8: Koordinat Y (y < 80)
  {
    id: 8,
    title: 'Menghindari Tembok Vertikal',
    start: { x: 20, y: 20 },
    chip: { x: 80, y: 80 },
    goal: { x: 80, y: 20 },
    walls: [{ x1: 50, y1: 0, x2: 50, y2: 65 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'Y_LT', 'Y_GT'],
    optimalBlocks: 5,
    tip: 'Tembok vertikal menghalangi tengah bawah! Jika belum punya Chip ⚡: naik dulu sampai y < 80 -> 90°, lalu ke kanan 0°!',
  },

  // LEVEL 9: Terbang Melewati Celah Bawah Laser (Mudah & Intuitif)
  {
    id: 9,
    title: 'Terowongan Bawah Laser',
    start: { x: 20, y: 80 },
    chip: { x: 20, y: 20 },
    goal: { x: 80, y: 20 },
    walls: [{ x1: 50, y1: 42, x2: 50, y2: 100 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 3,
    tip: 'Tembok laser menggantung di atas! Gunakan "jika tidak punya Chip ⚡ -> arah 270° (turun)", dan "lainnya -> arah 0° (kanan)" melewati kolong laser!',
  },

  // LEVEL 10: Gerbang Bumerang Master Drone (Seru & Ramah Anak SD)
  {
    id: 10,
    title: 'Bumerang Master Drone',
    start: { x: 28, y: 20 },
    chip: { x: 60, y: 52 },
    goal: { x: 24, y: 80 },
    walls: [
      { x1: 0, y1: 44, x2: 38, y2: 44 },
      { x1: 0, y1: 58, x2: 38, y2: 58 },
    ],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 5,
    tip: 'Tantangan terakhir! Dua laser menghalangi jalan lurus ke atas. Gunakan "jika tidak punya Chip ⚡ -> arah 45° (serong kanan-atas ↗️)", dan "lainnya -> arah 135° (serong kiri-atas ↖️)" seperti bumerang!',
  },
];
