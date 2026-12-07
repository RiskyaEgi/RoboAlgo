export type GameMode = 'maze' | 'math' | 'drone' | 'maze3d';

export type Direction = 'UP' | 'RIGHT' | 'DOWN' | 'LEFT';

export type TurnDirection = 'LEFT' | 'RIGHT';
export type PathDirection = 'AHEAD' | 'LEFT' | 'RIGHT';

export type BlockType =
  | 'MOVE_FORWARD'
  | 'TURN'
  | 'REPEAT_UNTIL_GOAL'
  | 'IF_PATH'
  | 'IF_ELSE_PATH';

export interface BlockItem {
  id: string;
  type: BlockType;
  turnDir?: TurnDirection;
  pathDir?: PathDirection;
  children?: BlockItem[];     // Blok di dalam slot "kerjakan"
  elseChildren?: BlockItem[]; // Blok di dalam slot "lainnya" (khusus IF_ELSE_PATH)
}

export interface ToolboxEntry {
  type: BlockType;
  turnDir?: TurnDirection;
  pathDir?: PathDirection;
}

export interface MathOp {
  op: '+' | '-' | '*' | '/';
  value: number;
}

export interface MazeLevel {
  id: number;
  title: string;
  // 0 = Tembok/Luar Jalur, 1 = Jalan, 2 = Titik Start, 3 = Titik Tujuan, 4 = Chip Energi (Mode Labirin)
  grid: number[][];
  startDir: Direction;
  maxBlocks: number;     // Batas maksimal blok (Infinity jika bebas)
  optimalBlocks: number; // Target blok paling efisien untuk meraih 3 Bintang
  toolbox: ToolboxEntry[];
  tip: string;
  easyTip?: string;      // Panduan Cara 1: Cara Mudah
  fastTip?: string;      // Panduan Cara 2: Cara Cepat & Efisien
  optimalSteps?: number; // Jumlah langkah pada jalur tercepat
  // Khusus Mode Misi Matematika (SD Kelas 5)
  startEnergy?: number;
  targetEnergy?: number;
  mathTiles?: Record<string, MathOp>; // key: "row,col"
}

export type RobotSkinId = 'boti' | 'astro' | 'mecha';
export type ExecutionSpeed = 'slow' | 'normal' | 'fast';

// ================= MODE DRONE TERBANG (BLOCKLY BIRD INSPIRED) =================
export type DroneCondType = 'NO_CHIP' | 'X_LT' | 'X_GT' | 'Y_LT' | 'Y_GT';

export interface DroneCondition {
  type: DroneCondType;
  value?: number; // misal 50 untuk x < 50
}

export interface DroneBlock {
  id: string;
  type: 'HEADING' | 'IF' | 'IF_ELSE';
  angle?: number;
  condition?: DroneCondition;
  children?: DroneBlock[];
  elseChildren?: DroneBlock[];
}

export interface DroneWall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DroneLevel {
  id: number;
  title: string;
  start: { x: number; y: number };
  chip: { x: number; y: number } | null;
  goal: { x: number; y: number };
  walls: DroneWall[];
  availableBlocks: ('HEADING' | 'IF' | 'IF_ELSE')[];
  availableConds: DroneCondType[];
  optimalBlocks: number;
  tip: string;
  easyTip?: string;
  fastTip?: string;
}
