import { MazeLevel } from '@/types/game';

export const MAZE_LEVELS: MazeLevel[] = [
  // LEVEL 1: Garis Lurus Sederhana (2 Langkah)
  {
    id: 1,
    title: 'Langkah Pertama Robot',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 2, 4, 3, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: Infinity,
    optimalBlocks: 2,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
    ],
    tip: 'Susun dua blok "bergerak maju" untuk mengambil Chip Energi ⚡ lalu masuk ke titik tujuan!',
  },

  // LEVEL 2: Belokan Zig-Zag Pertama
  {
    id: 2,
    title: 'Belok Kiri dan Kanan',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 4, 3, 0, 0, 0],
      [0, 0, 2, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: Infinity,
    optimalBlocks: 6,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
    ],
    tip: 'Padukan "bergerak maju", "belok kiri ↺", dan "belok kanan ↻" untuk melewati tikungan!',
  },

  // LEVEL 3: Perulangan Lurus (Repeat Until Goal)
  {
    id: 3,
    title: 'Ulangi Sampai Tujuan',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 4, 1, 4, 3, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 2,
    optimalBlocks: 2,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
    ],
    tip: 'Capai ujung jalan hanya dengan 2 blok! Masukkan "bergerak maju" ke dalam blok "ulangi sampai".',
  },

  // LEVEL 4: Tangga Berulang (Multiple Blocks inside Repeat)
  {
    id: 4,
    title: 'Tangga Perulangan',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 3, 0, 0, 0],
      [0, 0, 0, 4, 1, 0, 0, 0],
      [0, 0, 4, 1, 0, 0, 0, 0],
      [0, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 5,
    optimalBlocks: 5,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
    ],
    tip: 'Susun pola tangga (maju, belok kiri, maju, belok kanan) di dalam satu blok "ulangi sampai"!',
  },

  // LEVEL 5: Sekuensial + Perulangan
  {
    id: 5,
    title: 'Belok Lalu Ulangi',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 4, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 4, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 3, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 5,
    optimalBlocks: 5,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
    ],
    tip: 'Maju 2 langkah dan belok kanan dulu, baru gunakan "ulangi sampai" untuk meluncur ke tujuan!',
  },

  // LEVEL 6: Kondisi Jika Jalan ke Kiri
  {
    id: 6,
    title: 'Sensor Belok Kiri',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 4, 1, 0, 0],
      [0, 0, 1, 0, 0, 1, 0, 0],
      [0, 0, 3, 0, 0, 4, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 0],
      [0, 2, 1, 4, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 4,
    optimalBlocks: 4,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
      { type: 'IF_PATH', pathDir: 'LEFT' },
    ],
    tip: 'Pasang blok "jika jalan ke kiri ↺" di dalam "ulangi sampai" agar robot otomatis berbelok saat ada belokan kiri!',
  },

  // LEVEL 7: Kondisi Jika Jalan ke Kanan
  {
    id: 7,
    title: 'Sensor Belok Kanan',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 4, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 0],
      [0, 0, 3, 0, 0, 4, 0, 0],
      [0, 0, 1, 0, 0, 1, 0, 0],
      [0, 0, 1, 4, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 4,
    optimalBlocks: 4,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
      { type: 'IF_PATH', pathDir: 'RIGHT' },
    ],
    tip: 'Gunakan sensor "jika jalan ke kanan ↻" di dalam perulangan agar robot berbelok kanan otomatis!',
  },

  // LEVEL 8: Kombinasi Dua Sensor (Kiri & Kanan)
  {
    id: 8,
    title: 'Dua Sensor Sekaligus',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 4, 1, 1, 3, 0],
      [0, 1, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 4, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 4, 0, 0, 0],
      [0, 2, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 6,
    optimalBlocks: 6,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
      { type: 'IF_PATH', pathDir: 'LEFT' },
      { type: 'IF_PATH', pathDir: 'RIGHT' },
    ],
    tip: 'Pasang dua blok sensor sekaligus (jika jalan ke kiri & jika jalan ke kanan) di dalam "ulangi sampai"!',
  },

  // LEVEL 9: Percabangan Jika - Lainnya (If-Else)
  {
    id: 9,
    title: 'Logika Jika - Lainnya',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 4, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 4, 0, 0, 0, 0, 4, 0],
      [0, 1, 1, 1, 3, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 2, 1, 4, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 4,
    optimalBlocks: 4,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
      { type: 'IF_ELSE_PATH', pathDir: 'AHEAD' },
    ],
    tip: 'Jika ada jalan ke depan -> bergerak maju. Lainnya (jika buntu) -> belok kiri ↺!',
  },

  // LEVEL 10: Labirin Pamungkas Programmer Cilik
  {
    id: 10,
    title: 'Labirin Master Algoritma',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 4, 1, 1, 0, 0, 0],
      [1, 0, 0, 0, 1, 0, 0, 0],
      [1, 0, 0, 0, 4, 1, 1, 0],
      [1, 4, 1, 0, 0, 0, 1, 0],
      [0, 0, 1, 0, 0, 0, 4, 0],
      [2, 1, 1, 0, 3, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 6,
    optimalBlocks: 6,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
      { type: 'REPEAT_UNTIL_GOAL' },
      { type: 'IF_PATH', pathDir: 'LEFT' },
      { type: 'IF_PATH', pathDir: 'RIGHT' },
      { type: 'IF_ELSE_PATH', pathDir: 'AHEAD' },
    ],
    tip: 'Tantangan terakhir! Gunakan strategi algoritma terbaikmu untuk memandu Robot menembus labirin ini!',
  },
];
