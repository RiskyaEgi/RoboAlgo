import {
  Direction,
  DroneWall,
  ExecutionSpeed,
  GameMode,
  PathDirection,
  RobotSkinId,
} from '@/types/game';

/** Node pohon blok generik untuk workspace Labirin maupun Drone */
export interface TreeBlockNode {
  id: string;
  type?: string;
  children?: this[];
  elseChildren?: this[];
}

export interface TreeTargetSlot {
  parentId: string | null;
  branch: 'children' | 'elseChildren';
  index?: number;
}

/** Cari koordinat sel pertama pada grid yang bernilai targetVal */
export function findCell(grid: number[][], targetVal: number): { row: number; col: number } {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === targetVal) {
        return { row: r, col: c };
      }
    }
  }
  return { row: 4, col: 2 };
}

/** Hitung jumlah kemunculan nilai tertentu pada grid */
export function countGridValue(grid: number[][], val: number): number {
  let count = 0;
  for (const row of grid) {
    for (const cell of row) {
      if (cell === val) count += 1;
    }
  }
  return count;
}

export function turnLeftDir(dir: Direction): Direction {
  switch (dir) {
    case 'UP':
      return 'LEFT';
    case 'LEFT':
      return 'DOWN';
    case 'DOWN':
      return 'RIGHT';
    case 'RIGHT':
      return 'UP';
  }
}

export function turnRightDir(dir: Direction): Direction {
  switch (dir) {
    case 'UP':
      return 'RIGHT';
    case 'RIGHT':
      return 'DOWN';
    case 'DOWN':
      return 'LEFT';
    case 'LEFT':
      return 'UP';
  }
}

export function stepCoord(row: number, col: number, dir: Direction): { row: number; col: number } {
  switch (dir) {
    case 'UP':
      return { row: row - 1, col };
    case 'RIGHT':
      return { row, col: col + 1 };
    case 'DOWN':
      return { row: row + 1, col };
    case 'LEFT':
      return { row, col: col - 1 };
  }
}

/** Periksa apakah terdapat jalan terbuka pada arah relatif terhadap posisi robot */
export function hasPathOnGrid(
  grid: number[][],
  r: number,
  c: number,
  facing: Direction,
  relDir: PathDirection
): boolean {
  let checkDir = facing;
  if (relDir === 'LEFT') checkDir = turnLeftDir(facing);
  else if (relDir === 'RIGHT') checkDir = turnRightDir(facing);

  const next = stepCoord(r, c, checkDir);
  if (
    next.row < 0 ||
    next.row >= grid.length ||
    next.col < 0 ||
    next.col >= grid[0].length
  ) {
    return false;
  }
  return grid[next.row][next.col] !== 0;
}

/** Hitung total seluruh blok termasuk yang bersarang di dalam cabang */
export function countTreeBlocks<T extends TreeBlockNode>(list: T[]): number {
  let total = 0;
  for (const item of list) {
    total += 1;
    if (item.children) total += countTreeBlocks(item.children);
    if (item.elseChildren) total += countTreeBlocks(item.elseChildren);
  }
  return total;
}

function insertAtArrayIndex<T>(arr: T[], item: T, index?: number): T[] {
  if (index === undefined || index < 0 || index >= arr.length) {
    return [...arr, item];
  }
  const copy = [...arr];
  copy.splice(index, 0, item);
  return copy;
}

/** Sisipkan blok baru ke root atau slot cabang tertentu (mendukung posisi indeks spesifik) */
export function insertTreeBlock<T extends TreeBlockNode>(
  list: T[],
  newBlock: T,
  slot: TreeTargetSlot
): T[] {
  if (!slot.parentId) {
    return insertAtArrayIndex(list, newBlock, slot.index);
  }

  return list.map((item) => {
    if (item.id === slot.parentId) {
      if (slot.branch === 'elseChildren') {
        return {
          ...item,
          elseChildren: insertAtArrayIndex(item.elseChildren || [], newBlock, slot.index),
        };
      }
      return {
        ...item,
        children: insertAtArrayIndex(item.children || [], newBlock, slot.index),
      };
    }

    return {
      ...item,
      children: item.children ? insertTreeBlock(item.children, newBlock, slot) : item.children,
      elseChildren: item.elseChildren
        ? insertTreeBlock(item.elseChildren, newBlock, slot)
        : item.elseChildren,
    };
  });
}

/** Cari node blok beserta informasi lokasi parent, branch, dan indeksnya */
export function findTreeBlockLocation<T extends TreeBlockNode>(
  list: T[],
  blockId: string,
  parentId: string | null = null,
  branch: 'children' | 'elseChildren' = 'children'
): { node: T; parentId: string | null; branch: 'children' | 'elseChildren'; index: number } | null {
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (item.id === blockId) {
      return { node: item, parentId, branch, index: i };
    }
    if (item.children) {
      const found = findTreeBlockLocation(item.children, blockId, item.id, 'children');
      if (found) return found;
    }
    if (item.elseChildren) {
      const found = findTreeBlockLocation(item.elseChildren, blockId, item.id, 'elseChildren');
      if (found) return found;
    }
  }
  return null;
}

/** Periksa apakah targetId berada di dalam sub-pohon node (mencegah blok dimasukkan ke dalam dirinya sendiri) */
export function containsBlockId<T extends TreeBlockNode>(
  node: T,
  targetId: string | null
): boolean {
  if (!targetId) return false;
  if (node.id === targetId) return true;
  if (node.children && node.children.some((c) => containsBlockId(c, targetId))) return true;
  if (node.elseChildren && node.elseChildren.some((c) => containsBlockId(c, targetId))) return true;
  return false;
}

/** Periksa apakah slot berada di dalam blok REPEAT_UNTIL_GOAL */
export function isInsideRepeatLoop<T extends TreeBlockNode>(
  list: T[],
  targetParentId: string | null
): boolean {
  if (!targetParentId) return false;
  for (const item of list) {
    if (item.type === 'REPEAT_UNTIL_GOAL' && containsBlockId(item, targetParentId)) {
      return true;
    }
    if (item.children && isInsideRepeatLoop(item.children, targetParentId)) return true;
    if (item.elseChildren && isInsideRepeatLoop(item.elseChildren, targetParentId)) return true;
  }
  return false;
}

/**
 * Pindahkan blok yang sudah ada di workspace ke posisi / slot baru mana pun
 * dengan mengoreksi pergeseran indeks apabila berpindah di dalam array yang sama.
 */
export function relocateTreeBlock<T extends TreeBlockNode>(
  list: T[],
  draggedId: string,
  targetSlot: TreeTargetSlot
): T[] {
  const loc = findTreeBlockLocation(list, draggedId);
  if (!loc) return list;

  // Cegah memindahkan blok kontainer ke dalam dirinya sendiri atau anaknya
  if (containsBlockId(loc.node, targetSlot.parentId)) {
    return list;
  }

  // Cegah memasukkan REPEAT_UNTIL_GOAL ke dalam REPEAT_UNTIL_GOAL lain
  if (
    loc.node.type === 'REPEAT_UNTIL_GOAL' &&
    isInsideRepeatLoop(list, targetSlot.parentId)
  ) {
    return list;
  }

  let adjustedIndex = targetSlot.index;
  const isSameList =
    loc.parentId === targetSlot.parentId && loc.branch === targetSlot.branch;

  if (isSameList && adjustedIndex !== undefined) {
    // Jika dipindah tepat ke posisinya sendiri, tidak ada perubahan
    if (adjustedIndex === loc.index || adjustedIndex === loc.index + 1) {
      return list;
    }
    // Jika elemen asal berada sebelum targetIndex, penghapusan menggeser indeks turun 1
    if (loc.index < adjustedIndex) {
      adjustedIndex -= 1;
    }
  }

  const withoutDragged = removeTreeBlock(list, draggedId);
  return insertTreeBlock(withoutDragged, loc.node, {
    ...targetSlot,
    index: adjustedIndex,
  });
}

/** Perbarui properti blok berdasarkan ID secara rekursif */
export function updateTreeBlock<T extends TreeBlockNode>(
  list: T[],
  blockId: string,
  updater: (node: T) => T
): T[] {
  return list.map((item) => {
    if (item.id === blockId) {
      return updater(item);
    }
    return {
      ...item,
      children: item.children ? updateTreeBlock(item.children, blockId, updater) : item.children,
      elseChildren: item.elseChildren
        ? updateTreeBlock(item.elseChildren, blockId, updater)
        : item.elseChildren,
    };
  });
}

/** Geser urutan blok naik atau turun di dalam daftar atau cabang */
export function moveTreeBlock<T extends TreeBlockNode>(
  list: T[],
  blockId: string,
  direction: 'up' | 'down'
): T[] {
  const idx = list.findIndex((b) => b.id === blockId);
  if (idx !== -1) {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return list;
    const copy = [...list];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    return copy;
  }

  return list.map((item) => ({
    ...item,
    children: item.children ? moveTreeBlock(item.children, blockId, direction) : item.children,
    elseChildren: item.elseChildren
      ? moveTreeBlock(item.elseChildren, blockId, direction)
      : item.elseChildren,
  }));
}

/** Hapus blok berdasarkan ID secara rekursif */
export function removeTreeBlock<T extends TreeBlockNode>(list: T[], blockId: string): T[] {
  return list
    .filter((item) => item.id !== blockId)
    .map((item) => ({
      ...item,
      children: item.children ? removeTreeBlock(item.children, blockId) : item.children,
      elseChildren: item.elseChildren
        ? removeTreeBlock(item.elseChildren, blockId)
        : item.elseChildren,
    }));
}

/** Jarak titik (px, py) ke segmen garis dinding laser */
export function distToSegment(px: number, py: number, w: DroneWall): number {
  const dx = w.x2 - w.x1;
  const dy = w.y2 - w.y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - w.x1, py - w.y1);
  let t = ((px - w.x1) * dx + (py - w.y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = w.x1 + t * dx;
  const projY = w.y1 + t * dy;
  return Math.hypot(px - projX, py - projY);
}

export const STORAGE_KEYS = {
  MAZE_STARS: 'roboalgo_stars',
  MAZE3D_STARS: 'roboalgo_3d_stars',
  MATH_STARS: 'roboalgo_math_stars',
  DRONE_STARS: 'roboalgo_drone_stars',
  GRID_PROGRAMS: 'roboalgo_saved_programs',
  DRONE_PROGRAMS: 'roboalgo_saved_drone_programs',
  HINTS_USED: 'roboalgo_hints_used',
  SESSION: 'roboalgo_session',
} as const;

export interface SavedSessionState {
  mode: GameMode;
  lastLevelIdxByMode: Record<GameMode, number>;
  skin: RobotSkinId;
  speed: ExecutionSpeed;
}

export const DEFAULT_SESSION_STATE: SavedSessionState = {
  mode: 'maze',
  lastLevelIdxByMode: {
    maze: 0,
    maze3d: 0,
    math: 0,
    drone: 0,
  },
  skin: 'boti',
  speed: 'normal',
};

/** Muat objek JSON dari localStorage secara aman */
export function loadJsonFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Simpan objek JSON ke localStorage secara aman */
export function saveJsonToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

/** Hapus seluruh progres, bintang, susunan blok, dan sesi permainan dari localStorage */
export function clearAllRoboAlgoStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  } catch {
    // ignore storage errors
  }
}

/** Muat data bintang tersimpan dari localStorage secara aman */
export function loadStarsFromStorage(key: string): Record<number, number> {
  return loadJsonFromStorage<Record<number, number>>(key, {});
}

/** Simpan perolehan bintang terbaik ke localStorage secara aman */
export function saveBestStarsToStorage(
  key: string,
  levelId: number,
  stars: number,
  setter: React.Dispatch<React.SetStateAction<Record<number, number>>>
) {
  setter((prev) => {
    const best = Math.max(prev[levelId] || 0, stars);
    const updated = { ...prev, [levelId]: best };
    saveJsonToStorage(key, updated);
    return updated;
  });
}
