import { DroneLevel } from '@/types/game';

export const DRONE_LEVELS: DroneLevel[] = [
  // LEVEL 1: Siku-Siku Mudah vs Garis Lurus Diagonal 45° Cepat
  {
    id: 1,
    title: 'Terbang Pertama Drone',
    start: { x: 20, y: 20 },
    chip: { x: 50, y: 50 },
    goal: { x: 80, y: 80 },
    walls: [],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'Y_LT'],
    optimalBlocks: 1,
    tip: 'Ambil Chip ⚡ di tengah lalu mendarat di tujuan 🎯! Bisa memutar siku-siku atau potong diagonal.',
    easyTip: 'Gunakan "jika-lainnya" bertahap dengan arah lurus (0° kanan & 90° atas).',
    fastTip: 'Cukup 1 blok "arah 45°" (serong kanan-atas ↗️) — garis lurus terpendek & laju Turbo ⚡!',
  },

  // LEVEL 2: Memutar Koordinat vs Sensor Chip Langsung
  {
    id: 2,
    title: 'Ambil Chip Lalu Naik',
    start: { x: 20, y: 20 },
    chip: { x: 80, y: 20 },
    goal: { x: 80, y: 80 },
    walls: [],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'Y_LT'],
    optimalBlocks: 3,
    tip: 'Ambil Chip ⚡ di kanan bawah (80, 20) lalu naik ke (80, 80)!',
    easyTip: 'Gunakan kondisi koordinat "jika x < 80 -> arah 0°" dan blok tambahan untuk naik ke 90°.',
    fastTip: 'Hanya 3 blok! "jika tidak punya Chip ⚡ -> arah 0° (kanan), lainnya -> arah 90° (atas)"!',
  },

  // LEVEL 3: Memutar Jauh Bawah vs Potong Diagonal V (315° & 45°)
  {
    id: 3,
    title: 'Menghindari Laser Atas',
    start: { x: 20, y: 70 },
    chip: { x: 50, y: 40 },
    goal: { x: 80, y: 70 },
    walls: [{ x1: 50, y1: 58, x2: 50, y2: 100 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 3,
    tip: 'Ada laser di tengah atas! Kamu bisa memutar siku-siku atau menukik diagonal cepat.',
    easyTip: 'Turun dulu dengan sudut siku-siku (270° lalu 0° lalu 90°) melewati bawah laser.',
    fastTip: 'Cukup 3 blok bentuk huruf V! "jika tidak punya Chip ⚡ -> arah 315° (↘️), lainnya -> arah 45° (↗️)"!',
  },

  // LEVEL 4: Memutar Bawah-Kanan vs Potong Serong Dekat Ujung Laser
  {
    id: 4,
    title: 'Lewati Tembok Horizontal',
    start: { x: 20, y: 20 },
    chip: null,
    goal: { x: 80, y: 80 },
    walls: [{ x1: 0, y1: 50, x2: 65, y2: 50 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 3,
    tip: 'Tembok membentang sampai x = 65. Lewat pinggir kanan atau potong miring lebih awal!',
    easyTip: 'Terbang lurus ke pinggir kanan "jika x < 80 -> arah 0°", lalu naik "arah 90°".',
    fastTip: 'Lebih cepat sampai! Gunakan "jika x < 65 -> arah 0°, lainnya -> arah 90° (atau 45°)" tepat di ujung laser!',
  },

  // LEVEL 5: Memutar Jauh Kiri vs Potong Dekat Ujung Laser
  {
    id: 5,
    title: 'Navigasi Arah Berbalik',
    start: { x: 80, y: 80 },
    chip: null,
    goal: { x: 20, y: 20 },
    walls: [{ x1: 35, y1: 50, x2: 100, y2: 50 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 3,
    tip: 'Drone mulai di kanan atas (80, 80) menuju (20, 20)!',
    easyTip: 'Terbang memutar jauh ke kiri "jika x > 20 -> arah 180°", lalu turun "arah 270°".',
    fastTip: 'Potong jalur lebih cepat! "jika x > 35 -> arah 180°, lainnya -> arah 225° (serong kiri-bawah ↙️)"!',
  },

  // LEVEL 6: Logika Bertingkat (Rute Siku-Siku vs Potong Serong 45°)
  {
    id: 6,
    title: 'Misi Balik Arah',
    start: { x: 20, y: 20 },
    chip: { x: 80, y: 80 },
    goal: { x: 20, y: 80 },
    walls: [{ x1: 0, y1: 50, x2: 65, y2: 50 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 5,
    tip: 'Ambil Chip ⚡ di kanan atas (80, 80) lalu terbang ke tujuan di kiri atas (20, 80)!',
    easyTip: 'Memutar penuh lewat x = 80 (kanan 0°, naik 90°, lalu setelah dapat Chip terbang kiri 180°).',
    fastTip: 'Hemat waktu terbang! Saat belum punya Chip: "jika x < 50 -> 0°, lainnya -> 45° (potong diagonal ↗️)", lalu "180°"!',
  },

  // LEVEL 7: Menukik ke Bawah (Siku-Siku vs Diagonal 315°)
  {
    id: 7,
    title: 'Menukik ke Bawah',
    start: { x: 20, y: 80 },
    chip: { x: 80, y: 20 },
    goal: { x: 20, y: 20 },
    walls: [{ x1: 0, y1: 50, x2: 65, y2: 50 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 5,
    tip: 'Ambil Chip ⚡ di kanan bawah (80, 20), lalu kembali ke kiri bawah (20, 20)!',
    easyTip: 'Terbang lurus ke kanan sampai x = 80 (0°), turun lurus (270°), lalu kembali ke kiri (180°).',
    fastTip: 'Potong sudut lebih cepat! Saat x >= 50 langsung menukik "arah 315° (↘️)" ke Chip, lalu "arah 180°"!',
  },

  // LEVEL 8: Menghindari Tembok Vertikal
  {
    id: 8,
    title: 'Menghindari Tembok Vertikal',
    start: { x: 20, y: 20 },
    chip: { x: 80, y: 80 },
    goal: { x: 80, y: 20 },
    walls: [{ x1: 50, y1: 0, x2: 50, y2: 65 }],
    availableBlocks: ['HEADING', 'IF', 'IF_ELSE'],
    availableConds: ['NO_CHIP', 'X_LT', 'X_GT', 'Y_LT', 'Y_GT'],
    optimalBlocks: 5,
    tip: 'Tembok vertikal berdiri sampai y = 65! Pilih rute memutar tinggi atau potong miring.',
    easyTip: 'Naik lurus sampai puncak "jika y < 80 -> 90°", belok kanan "0°" ke Chip, lalu turun "270°".',
    fastTip: 'Potong lebih cepat! Naik cukup sampai "y < 50 -> 90°", lalu melesat miring "arah 45° (↗️)" ke Chip, terakhir "270°"!',
  },

  // LEVEL 9: Terowongan Bawah Laser (Memutar Jauh vs Potong Serong)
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
    tip: 'Tembok laser menggantung di atas! Ambil Chip di (20, 20) lalu menuju (80, 20).',
    easyTip: 'Gunakan kondisi koordinat bertahap (turun sampai bawah y = 20, lalu belok kanan 0°).',
    fastTip: 'Hanya 3 blok kilat! "jika tidak punya Chip ⚡ -> arah 270° (turun), lainnya -> arah 0° (kanan)"!',
  },

  // LEVEL 10: Gerbang Bumerang Master Drone (Siku-Siku 5 Blok vs Bumerang Cepat 3 Blok)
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
    optimalBlocks: 3,
    tip: 'Dua laser menghalangi jalur kiri! Kamu bisa memutar siku-siku atau memakai pantulan bumerang cepat.',
    easyTip: 'Cara Siku-Siku: terbang ke kanan (0°), naik ke atas (90°) ambil Chip & lewati laser, lalu belok kiri (180°).',
    fastTip: 'Cara Cepat Bumerang (3 blok): "jika tidak punya Chip ⚡ -> arah 45° (↗️), lainnya -> arah 135° (↖️)" — langsung melesat ke tujuan!',
  },
];
