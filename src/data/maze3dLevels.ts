import { MazeLevel } from '@/types/game';

export const MAZE3D_LEVELS: MazeLevel[] = [
  // LEVEL 1: Koridor 3D Pertama
  {
    id: 1,
    title: 'Gerbang Kastil 3D',
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 2, 1, 4, 3, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: Infinity,
    optimalBlocks: 3,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
    ],
    tip: 'Selamat datang di Labirin 3D! Kamu bisa memutar kamera 3D di atas papan, lalu jalankan Robot melewati lorong menuju portal!',
  },

  // LEVEL 2: Sudut Tembok 3D
  {
    id: 2,
    title: 'Menara Sudut 3D',
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 0, 0],
      [0, 0, 0, 4, 0, 0],
      [0, 2, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: Infinity,
    optimalBlocks: 5,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'TURN', turnDir: 'LEFT' },
      { type: 'TURN', turnDir: 'RIGHT' },
    ],
    tip: 'Maju di lorong lantai bercahaya, lalu belok kiri ke atas menuju portal menara 3D!',
  },

  // LEVEL 3: Perulangan Lorong Panjang 3D
  {
    id: 3,
    title: 'Lorong Panjang Kristal',
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 2, 1, 4, 4, 3],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
    startDir: 'RIGHT',
    maxBlocks: 2,
    optimalBlocks: 2,
    toolbox: [
      { type: 'MOVE_FORWARD' },
      { type: 'REPEAT_UNTIL_GOAL' },
    ],
    tip: 'Gunakan blok "ulangi sampai" hanya dengan 2 blok untuk meluncur melewati dinding 3D!',
  },

  // LEVEL 4: Tangga Benteng 3D
  {
    id: 4,
    title: 'Tangga Benteng 3D',
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 3, 0],
      [0, 0, 0, 4, 1, 0],
      [0, 0, 4, 1, 0, 0],
      [0, 2, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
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
    tip: 'Susun pola tangga di dalam "ulangi sampai": maju, belok kiri, maju, belok kanan!',
  },

  // LEVEL 5: Mengitari Pilar Tengah 3D
  {
    id: 5,
    title: 'Pilar Tengah Bercahaya',
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 1, 4, 1, 1, 0],
      [0, 1, 0, 0, 1, 0],
      [0, 3, 0, 0, 4, 0],
      [0, 2, 1, 4, 1, 0],
      [0, 0, 0, 0, 0, 0],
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
    tip: 'Gunakan sensor "jika jalan ke kiri ↺" di dalam perulangan untuk mengitari pilar batu 3D!',
  },

  // LEVEL 6: Belok Kanan Benteng 3D
  {
    id: 6,
    title: 'Putaran Kanan 3D',
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 2, 1, 4, 1, 0],
      [0, 0, 0, 0, 1, 0],
      [0, 3, 0, 0, 4, 0],
      [0, 1, 4, 1, 1, 0],
      [0, 0, 0, 0, 0, 0],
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
    tip: 'Kali ini jalan selalu berbelok ke kanan! Pasang sensor "jika jalan ke kanan ↻".',
  },

  // LEVEL 7: Zig-Zag Dua Sensor (7×7)
  {
    id: 7,
    title: 'Terowongan Zig-Zag 3D',
    grid: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 4, 1, 3, 0],
      [0, 1, 0, 0, 0, 0, 0],
      [0, 4, 1, 4, 1, 0, 0],
      [0, 0, 0, 0, 1, 0, 0],
      [0, 2, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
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
    tip: 'Arena 7×7! Pasang dua blok sensor sekaligus (jalan ke kiri & jalan ke kanan) di dalam loop!',
  },

  // LEVEL 8: Spiral Kastil 3D (7×7)
  {
    id: 8,
    title: 'Spiral Kastil 3D',
    grid: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 1, 4, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 1, 0],
      [0, 1, 0, 3, 4, 1, 0],
      [0, 1, 0, 0, 0, 0, 0],
      [0, 2, 1, 4, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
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
    tip: 'Gunakan blok "jika jalan ke depan -> maju, lainnya -> belok kiri" untuk menelusuri spiral 3D!',
  },

  // LEVEL 9: Percabangan Ganda 3D (7×7)
  {
    id: 9,
    title: 'Benteng Kembar 3D',
    grid: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 4, 1, 1, 0],
      [0, 1, 0, 0, 0, 1, 0],
      [0, 4, 0, 3, 0, 1, 0],
      [0, 1, 0, 1, 0, 4, 0],
      [0, 2, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0],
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
    tip: 'Putar kamera 3D jika perlu melihat celah dinding! Padukan sensor kiri & kanan untuk menuju pusat benteng.',
  },

  // LEVEL 10: Labirin 3D Pamungkas (7×7)
  {
    id: 10,
    title: 'Master Labirin 3D',
    grid: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 1, 4, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 1, 0],
      [0, 1, 1, 4, 0, 1, 0],
      [0, 0, 0, 1, 0, 4, 0],
      [0, 2, 1, 1, 0, 3, 0],
      [0, 0, 0, 0, 0, 0, 0],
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
    tip: 'Misi terakhir Labirin 3D! Bawa Robot 3D melewati seluruh lorong kristal menuju portal akhir!',
  },
];
