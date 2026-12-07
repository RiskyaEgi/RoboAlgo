'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BlockItem,
  Direction,
  DroneBlock,
  DroneCondition,
  DroneLevel,
  ExecutionSpeed,
  GameMode,
  MazeLevel,
  PathDirection,
  RobotSkinId,
  ToolboxEntry,
  TurnDirection,
} from '@/types/game';
import { MAZE_LEVELS } from '@/data/levels';
import { MATH_LEVELS } from '@/data/mathLevels';
import { DRONE_LEVELS } from '@/data/droneLevels';
import { MAZE3D_LEVELS } from '@/data/maze3dLevels';
import { sound } from '@/lib/audio';
import {
  clearAllRoboAlgoStorage,
  countGridValue,
  countTreeBlocks,
  DEFAULT_SESSION_STATE,
  distToSegment,
  findCell,
  hasPathOnGrid,
  insertTreeBlock,
  isInsideRepeatLoop,
  loadJsonFromStorage,
  loadStarsFromStorage,
  moveTreeBlock,
  relocateTreeBlock,
  removeTreeBlock,
  saveBestStarsToStorage,
  SavedSessionState,
  saveJsonToStorage,
  stepCoord,
  STORAGE_KEYS,
  turnLeftDir,
  turnRightDir,
  updateTreeBlock,
} from '@/lib/gameHelpers';
import { Navbar, ActivePageView } from '@/components/Navbar';
import { DeveloperProfileView } from '@/components/DeveloperProfileView';
import { GameRulesView } from '@/components/GameRulesView';
import { GameBoard } from '@/components/GameBoard';
import { Maze3DBoard } from '@/components/Maze3DBoard';
import { BlockPalette } from '@/components/BlockPalette';
import { CodePanel, TargetSlot } from '@/components/CodePanel';
import { DroneBoard } from '@/components/DroneBoard';
import { DroneWorkspace, DroneTargetSlot } from '@/components/DroneWorkspace';
import { SuccessModal } from '@/components/SuccessModal';
import { ResetAllModal } from '@/components/ResetAllModal';
import { Play, RotateCcw, Gauge, Lightbulb, Lock } from 'lucide-react';

const MAX_HINTS_PER_LEVEL = 2;

export default function Home() {
  const [activeView, setActiveView] = useState<ActivePageView>('game');
  const [mode, setMode] = useState<GameMode>('maze');
  const gridLevelsList =
    mode === 'math'
      ? MATH_LEVELS
      : mode === 'maze3d'
        ? MAZE3D_LEVELS
        : MAZE_LEVELS;

  const [currentLevelIdx, setCurrentLevelIdx] = useState<number>(0);
  const currentLevel: MazeLevel = gridLevelsList[currentLevelIdx] || gridLevelsList[0];
  const currentDroneLevel: DroneLevel = DRONE_LEVELS[currentLevelIdx] || DRONE_LEVELS[0];

  const startCoord = findCell(currentLevel.grid, 2);
  const goalCoord = findCell(currentLevel.grid, 3);
  const totalChipsInLevel = countGridValue(currentLevel.grid, 4);

  // Robot & Grid Board State (Maze, Maze3D, & Math)
  const [robotPos, setRobotPos] = useState<{ row: number; col: number }>(startCoord);
  const [robotDir, setRobotDir] = useState<Direction>(currentLevel.startDir);
  const [bumpDir, setBumpDir] = useState<Direction | null>(null);
  const [skin, setSkin] = useState<RobotSkinId>('boti');
  const [visitedCells, setVisitedCells] = useState<string[]>([
    `${startCoord.row},${startCoord.col}`,
  ]);
  const [collectedChips, setCollectedChips] = useState<string[]>([]);
  const [currentEnergy, setCurrentEnergy] = useState<number>(currentLevel.startEnergy ?? 0);
  const [mathEquation, setMathEquation] = useState<string>('');

  // Drone State (Drone Terbang Mode)
  const [dronePos, setDronePos] = useState<{ x: number; y: number }>(currentDroneLevel.start);
  const [droneAngle, setDroneAngle] = useState<number>(45);
  const [droneHasChip, setDroneHasChip] = useState<boolean>(false);
  const [droneTrail, setDroneTrail] = useState<{ x: number; y: number }[]>([
    currentDroneLevel.start,
  ]);
  const [droneBlocks, setDroneBlocks] = useState<DroneBlock[]>([]);
  const [droneHistory, setDroneHistory] = useState<DroneBlock[][]>([]);
  const [droneTargetSlot, setDroneTargetSlot] = useState<DroneTargetSlot>({
    parentId: null,
    branch: 'children',
  });

  // Workspace Blocks + Undo History (Maze, Maze3D, & Math)
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [history, setHistory] = useState<BlockItem[][]>([]);
  const [targetSlot, setTargetSlot] = useState<TargetSlot>({
    parentId: null,
    branch: 'children',
  });

  // Shared Execution & Progression State
  const [speed, setSpeed] = useState<ExecutionSpeed>('normal');
  const [status, setStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState<boolean>(false);
  const [earnedStarsModal, setEarnedStarsModal] = useState<number>(1);
  // 2-Way Solution System (Cara Mudah vs Cara Cepat)
  const [lastRunDurationSec, setLastRunDurationSec] = useState<number>(0);
  const [lastStepsMoved, setLastStepsMoved] = useState<number>(0);
  const [isTurboRunning, setIsTurboRunning] = useState<boolean>(false);
  const [mazeStars, setMazeStars] = useState<Record<number, number>>({});
  const [maze3dStars, setMaze3dStars] = useState<Record<number, number>>({});
  const [mathStars, setMathStars] = useState<Record<number, number>>({});
  const [droneStars, setDroneStars] = useState<Record<number, number>>({});

  // Saved Programs & Session State (Persisted Across Reloads & Level Switches)
  const [lastLevelIdxByMode, setLastLevelIdxByMode] = useState<Record<GameMode, number>>(
    DEFAULT_SESSION_STATE.lastLevelIdxByMode
  );
  const [savedGridPrograms, setSavedGridPrograms] = useState<Record<string, BlockItem[]>>({});
  const [savedDronePrograms, setSavedDronePrograms] = useState<Record<number, DroneBlock[]>>({});
  const [isResetAllModalOpen, setIsResetAllModalOpen] = useState<boolean>(false);

  // Limited Debugging Hint System
  const [hintsUsedMap, setHintsUsedMap] = useState<Record<string, number>>({});
  const [activeHintText, setActiveHintText] = useState<string | null>(null);

  const cancelExecutionRef = useRef<boolean>(false);

  const resetRobotOnly = useCallback((lvl: MazeLevel, droneLvl: DroneLevel) => {
    cancelExecutionRef.current = true;
    const start = findCell(lvl.grid, 2);
    setRobotPos(start);
    setRobotDir(lvl.startDir);
    setBumpDir(null);
    setVisitedCells([`${start.row},${start.col}`]);
    setCollectedChips([]);
    setCurrentEnergy(lvl.startEnergy ?? 0);
    setMathEquation('');

    setDronePos(droneLvl.start);
    setDroneAngle(45);
    setDroneHasChip(false);
    setDroneTrail([droneLvl.start]);

    setStatus('idle');
    setActiveBlockId(null);
    setFeedbackMsg(null);
    setActiveHintText(null);
    setIsSuccessModalOpen(false);
  }, []);

  // Hydrate saved stars, block programs, hints, and last active session after mount
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setMazeStars(loadStarsFromStorage(STORAGE_KEYS.MAZE_STARS));
      setMaze3dStars(loadStarsFromStorage(STORAGE_KEYS.MAZE3D_STARS));
      setMathStars(loadStarsFromStorage(STORAGE_KEYS.MATH_STARS));
      setDroneStars(loadStarsFromStorage(STORAGE_KEYS.DRONE_STARS));

      const loadedGridProgs = loadJsonFromStorage<Record<string, BlockItem[]>>(
        STORAGE_KEYS.GRID_PROGRAMS,
        {}
      );
      const loadedDroneProgs = loadJsonFromStorage<Record<number, DroneBlock[]>>(
        STORAGE_KEYS.DRONE_PROGRAMS,
        {}
      );
      const loadedHints = loadJsonFromStorage<Record<string, number>>(
        STORAGE_KEYS.HINTS_USED,
        {}
      );
      const loadedSession = loadJsonFromStorage<SavedSessionState>(
        STORAGE_KEYS.SESSION,
        DEFAULT_SESSION_STATE
      );

      setSavedGridPrograms(loadedGridProgs);
      setSavedDronePrograms(loadedDroneProgs);
      setHintsUsedMap(loadedHints);

      const restoredMode: GameMode = loadedSession.mode || 'maze';
      const restoredLastMap: Record<GameMode, number> = {
        ...DEFAULT_SESSION_STATE.lastLevelIdxByMode,
        ...(loadedSession.lastLevelIdxByMode || {}),
      };
      const rawIdx = restoredLastMap[restoredMode] ?? 0;
      const safeIdx = Math.max(0, Math.min(9, rawIdx));

      const targetGridList =
        restoredMode === 'math'
          ? MATH_LEVELS
          : restoredMode === 'maze3d'
            ? MAZE3D_LEVELS
            : MAZE_LEVELS;
      const targetGridLvl = targetGridList[safeIdx] || targetGridList[0];
      const targetDroneLvl = DRONE_LEVELS[safeIdx] || DRONE_LEVELS[0];

      setMode(restoredMode);
      setLastLevelIdxByMode(restoredLastMap);
      setCurrentLevelIdx(safeIdx);
      if (loadedSession.skin) setSkin(loadedSession.skin);
      if (loadedSession.speed) setSpeed(loadedSession.speed);
      sound.setBgmMode(restoredMode);

      resetRobotOnly(targetGridLvl, targetDroneLvl);
      setBlocks(loadedGridProgs[`${restoredMode}-${targetGridLvl.id}`] || []);
      setDroneBlocks(loadedDroneProgs[targetDroneLvl.id] || []);
    });
    return () => {
      cancelled = true;
    };
  }, [resetRobotOnly]);

  const persistSession = (partial: Partial<SavedSessionState>) => {
    const nextSession: SavedSessionState = {
      mode,
      lastLevelIdxByMode,
      skin,
      speed,
      ...partial,
    };
    saveJsonToStorage(STORAGE_KEYS.SESSION, nextSession);
  };

  const persistGridProgram = (targetMode: GameMode, levelId: number, nextBlocks: BlockItem[]) => {
    const progKey = `${targetMode}-${levelId}`;
    setSavedGridPrograms((prev) => {
      const updated = { ...prev, [progKey]: nextBlocks };
      saveJsonToStorage(STORAGE_KEYS.GRID_PROGRAMS, updated);
      return updated;
    });
  };

  const persistDroneProgram = (levelId: number, nextBlocks: DroneBlock[]) => {
    setSavedDronePrograms((prev) => {
      const updated = { ...prev, [levelId]: nextBlocks };
      saveJsonToStorage(STORAGE_KEYS.DRONE_PROGRAMS, updated);
      return updated;
    });
  };

  const updateBlocksWithHistory = (updater: (prev: BlockItem[]) => BlockItem[]) => {
    const next = updater(blocks);
    setHistory((h) => [...h.slice(-19), blocks]);
    setBlocks(next);
    persistGridProgram(mode, currentLevel.id, next);
  };

  const updateDroneBlocksWithHistory = (updater: (prev: DroneBlock[]) => DroneBlock[]) => {
    const next = updater(droneBlocks);
    setDroneHistory((h) => [...h.slice(-19), droneBlocks]);
    setDroneBlocks(next);
    persistDroneProgram(currentDroneLevel.id, next);
  };

  const handleUndo = () => {
    if (mode === 'drone') {
      if (droneHistory.length === 0) return;
      const previous = droneHistory[droneHistory.length - 1];
      setDroneHistory((h) => h.slice(0, -1));
      setDroneBlocks(previous);
      persistDroneProgram(currentDroneLevel.id, previous);
      return;
    }
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBlocks(previous);
    persistGridProgram(mode, currentLevel.id, previous);
  };

  const handleChangeMode = (newMode: GameMode) => {
    if (newMode === mode) return;
    sound.setBgmMode(newMode);
    const targetGridList =
      newMode === 'math'
        ? MATH_LEVELS
        : newMode === 'maze3d'
          ? MAZE3D_LEVELS
          : MAZE_LEVELS;
    const savedIdx = Math.max(0, Math.min(9, lastLevelIdxByMode[newMode] ?? 0));
    const nextGridLvl = targetGridList[savedIdx] || targetGridList[0];
    const nextDroneLvl = DRONE_LEVELS[savedIdx] || DRONE_LEVELS[0];

    setMode(newMode);
    setCurrentLevelIdx(savedIdx);
    persistSession({ mode: newMode });
    resetRobotOnly(nextGridLvl, nextDroneLvl);
    setBlocks(savedGridPrograms[`${newMode}-${nextGridLvl.id}`] || []);
    setHistory([]);
    setDroneBlocks(savedDronePrograms[nextDroneLvl.id] || []);
    setDroneHistory([]);
    setTargetSlot({ parentId: null, branch: 'children' });
    setDroneTargetSlot({ parentId: null, branch: 'children' });
  };

  const handleSelectLevel = (levelId: number) => {
    const idx = levelId - 1;
    if (idx < 0 || idx >= 10) return;
    const nextGridLvl = gridLevelsList[idx] || gridLevelsList[0];
    const nextDroneLvl = DRONE_LEVELS[idx] || DRONE_LEVELS[0];
    const nextLastMap = { ...lastLevelIdxByMode, [mode]: idx };

    setCurrentLevelIdx(idx);
    setLastLevelIdxByMode(nextLastMap);
    persistSession({ lastLevelIdxByMode: nextLastMap });
    resetRobotOnly(nextGridLvl, nextDroneLvl);
    setBlocks(savedGridPrograms[`${mode}-${nextGridLvl.id}`] || []);
    setHistory([]);
    setDroneBlocks(savedDronePrograms[nextDroneLvl.id] || []);
    setDroneHistory([]);
    setTargetSlot({ parentId: null, branch: 'children' });
    setDroneTargetSlot({ parentId: null, branch: 'children' });
  };

  const handleResetAllGames = () => {
    clearAllRoboAlgoStorage();
    setMazeStars({});
    setMaze3dStars({});
    setMathStars({});
    setDroneStars({});
    setSavedGridPrograms({});
    setSavedDronePrograms({});
    setHintsUsedMap({});
    setLastLevelIdxByMode(DEFAULT_SESSION_STATE.lastLevelIdxByMode);
    setMode('maze');
    setCurrentLevelIdx(0);
    sound.setBgmMode('maze');
    resetRobotOnly(MAZE_LEVELS[0], DRONE_LEVELS[0]);
    setBlocks([]);
    setHistory([]);
    setDroneBlocks([]);
    setDroneHistory([]);
    setTargetSlot({ parentId: null, branch: 'children' });
    setDroneTargetSlot({ parentId: null, branch: 'children' });
    setIsResetAllModalOpen(false);
    setActiveView('game');
  };

  const usedBlocksCount =
    mode === 'drone' ? countTreeBlocks(droneBlocks) : countTreeBlocks(blocks);
  const remainingBlocks =
    mode === 'drone'
      ? Infinity
      : Number.isFinite(currentLevel.maxBlocks)
        ? Math.max(0, currentLevel.maxBlocks - usedBlocksCount)
        : Infinity;

  // ================= GRID BLOCK HANDLERS =================
  const insertBlockAtSlot = (entry: ToolboxEntry, slot: TargetSlot) => {
    if (remainingBlocks <= 0) return;

    // Cegah bersarangnya "ulangi sampai" di dalam "ulangi sampai" lain
    const effectiveSlot: TargetSlot =
      entry.type === 'REPEAT_UNTIL_GOAL' && isInsideRepeatLoop(blocks, slot.parentId)
        ? { parentId: null, branch: 'children' }
        : slot;

    const newId = `blk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const newBlock: BlockItem = {
      id: newId,
      type: entry.type,
      turnDir: entry.turnDir,
      pathDir: entry.pathDir,
      children:
        entry.type === 'REPEAT_UNTIL_GOAL' ||
          entry.type === 'IF_PATH' ||
          entry.type === 'IF_ELSE_PATH'
          ? []
          : undefined,
      elseChildren: entry.type === 'IF_ELSE_PATH' ? [] : undefined,
    };

    updateBlocksWithHistory((prev) => insertTreeBlock(prev, newBlock, effectiveSlot));

    if (
      entry.type === 'REPEAT_UNTIL_GOAL' ||
      entry.type === 'IF_PATH' ||
      entry.type === 'IF_ELSE_PATH'
    ) {
      setTargetSlot({ parentId: newId, branch: 'children' });
    }
  };

  const handleRelocateBlock = (draggedId: string, slot: TargetSlot) => {
    updateBlocksWithHistory((prev) => relocateTreeBlock(prev, draggedId, slot));
  };

  const handleUpdateBlock = (
    blockId: string,
    updates: { turnDir?: TurnDirection; pathDir?: PathDirection }
  ) => {
    updateBlocksWithHistory((prev) =>
      updateTreeBlock(prev, blockId, (item) => ({ ...item, ...updates }))
    );
  };

  const handleMoveBlock = (blockId: string, direction: 'up' | 'down') => {
    updateBlocksWithHistory((prev) => moveTreeBlock(prev, blockId, direction));
  };

  const handleRemoveBlock = (blockId: string) => {
    updateBlocksWithHistory((prev) => removeTreeBlock(prev, blockId));
    if (targetSlot.parentId === blockId) {
      setTargetSlot({ parentId: null, branch: 'children' });
    }
  };

  // ================= DRONE BLOCK HANDLERS =================
  const handleAddDroneBlock = (
    type: 'HEADING' | 'IF' | 'IF_ELSE',
    slot: DroneTargetSlot,
    initialAngle?: number
  ) => {
    const newId = `drn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const defaultCond = currentDroneLevel.availableConds[0] || 'NO_CHIP';
    const newBlock: DroneBlock = {
      id: newId,
      type,
      angle: type === 'HEADING' ? initialAngle ?? 45 : undefined,
      condition:
        type === 'IF' || type === 'IF_ELSE'
          ? { type: defaultCond, value: defaultCond === 'NO_CHIP' ? undefined : 50 }
          : undefined,
      children: type === 'IF' || type === 'IF_ELSE' ? [] : undefined,
      elseChildren: type === 'IF_ELSE' ? [] : undefined,
    };

    updateDroneBlocksWithHistory((prev) => insertTreeBlock(prev, newBlock, slot));

    if (type === 'IF' || type === 'IF_ELSE') {
      setDroneTargetSlot({ parentId: newId, branch: 'children' });
    }
  };

  const handleRelocateDroneBlock = (draggedId: string, slot: DroneTargetSlot) => {
    updateDroneBlocksWithHistory((prev) => relocateTreeBlock(prev, draggedId, slot));
  };

  const handleUpdateDroneAngle = (blockId: string, angle: number) => {
    updateDroneBlocksWithHistory((prev) =>
      updateTreeBlock(prev, blockId, (item) => ({ ...item, angle }))
    );
  };

  const handleUpdateDroneCond = (blockId: string, cond: DroneCondition) => {
    updateDroneBlocksWithHistory((prev) =>
      updateTreeBlock(prev, blockId, (item) => ({ ...item, condition: cond }))
    );
  };

  const handleMoveDroneBlock = (blockId: string, dir: 'up' | 'down') => {
    updateDroneBlocksWithHistory((prev) => moveTreeBlock(prev, blockId, dir));
  };

  const handleRemoveDroneBlock = (blockId: string) => {
    updateDroneBlocksWithHistory((prev) => removeTreeBlock(prev, blockId));
    if (droneTargetSlot.parentId === blockId) {
      setDroneTargetSlot({ parentId: null, branch: 'children' });
    }
  };

  // ================= EXECUTION ENGINES =================
  const runDroneProgram = async () => {
    if (droneBlocks.length === 0) {
      setFeedbackMsg('Susun blok "arah" atau "jika" di kanvas sebelah kanan terlebih dahulu!');
      return;
    }

    let curX = currentDroneLevel.start.x;
    let curY = currentDroneLevel.start.y;
    let curHasChip = false;
    const localTrail = [{ x: curX, y: curY }];

    setDronePos({ x: curX, y: curY });
    setDroneHasChip(false);
    setDroneTrail(localTrail);
    setFeedbackMsg(null);
    setActiveHintText(null);
    setStatus('running');
    cancelExecutionRef.current = false;

    // Cara Cepat: blok ringkas (≤ target optimal) -> Drone terbang dengan Laju Cepat
    const isTurboCandidate =
      usedBlocksCount > 0 && usedBlocksCount <= currentDroneLevel.optimalBlocks;
    setIsTurboRunning(isTurboCandidate);
    const runStartedAt = performance.now();

    const evalDroneHeading = (
      list: DroneBlock[],
      x: number,
      y: number,
      hasChip: boolean
    ): { angle: number; blockId: string } | null => {
      for (const blk of list) {
        if (blk.type === 'HEADING') {
          return { angle: blk.angle ?? 45, blockId: blk.id };
        }
        if (blk.type === 'IF' || blk.type === 'IF_ELSE') {
          const c = blk.condition || { type: 'NO_CHIP', value: 50 };
          let condTrue = false;
          if (c.type === 'NO_CHIP') condTrue = !hasChip;
          else if (c.type === 'X_LT') condTrue = x < (c.value ?? 50);
          else if (c.type === 'X_GT') condTrue = x > (c.value ?? 50);
          else if (c.type === 'Y_LT') condTrue = y < (c.value ?? 50);
          else if (c.type === 'Y_GT') condTrue = y > (c.value ?? 50);

          if (condTrue && blk.children) {
            const res = evalDroneHeading(blk.children, x, y, hasChip);
            if (res) return res;
          } else if (!condTrue && blk.type === 'IF_ELSE' && blk.elseChildren) {
            const res = evalDroneHeading(blk.elseChildren, x, y, hasChip);
            if (res) return res;
          }
        }
      }
      return null;
    };

    const tickDelay = isTurboCandidate
      ? speed === 'slow'
        ? 45
        : speed === 'normal'
          ? 25
          : 12
      : speed === 'slow'
        ? 75
        : speed === 'normal'
          ? 42
          : 20;
    const STEP_DIST = 1.6;
    let ticks = 0;
    let passedGoalWithoutChip = false;

    while (ticks < 220 && !cancelExecutionRef.current) {
      ticks += 1;
      const decision = evalDroneHeading(droneBlocks, curX, curY, curHasChip);

      if (!decision) {
        sound.playFail();
        setStatus('failed');
        setActiveBlockId(null);
        setFeedbackMsg(
          'Drone bingung mau terbang ke mana! Pastikan semua cabang "jika/lainnya" punya blok "arah".'
        );
        return;
      }

      setActiveBlockId(decision.blockId);
      setDroneAngle(decision.angle);

      const rad = (decision.angle * Math.PI) / 180;
      curX += STEP_DIST * Math.cos(rad);
      curY += STEP_DIST * Math.sin(rad);

      if (ticks % 2 === 0) {
        localTrail.push({ x: curX, y: curY });
        setDroneTrail([...localTrail]);
      }
      setDronePos({ x: curX, y: curY });

      if (curX < 2 || curX > 98 || curY < 2 || curY > 98) {
        sound.playFail();
        setStatus('failed');
        setActiveBlockId(null);
        setFeedbackMsg(
          passedGoalWithoutChip && !curHasChip
            ? 'Drone melewati tujuan 🎯, tapi Chip Energi ⚡ belum diambil! Ambil Chip terlebih dahulu.'
            : 'Ups! Drone terbang keluar batas area langit. Perbaiki sudut arahnya!'
        );
        return;
      }

      for (const w of currentDroneLevel.walls) {
        if (distToSegment(curX, curY, w) < 2.6) {
          sound.playFail();
          setStatus('failed');
          setActiveBlockId(null);
          setFeedbackMsg(
            'Bzzzt! Drone menabrak tembok laser! Gunakan kondisi koordinat (x atau y) untuk memutarinya.'
          );
          return;
        }
      }

      if (currentDroneLevel.chip && !curHasChip) {
        const dChip = Math.hypot(
          curX - currentDroneLevel.chip.x,
          curY - currentDroneLevel.chip.y
        );
        if (dChip < 6.5) {
          curHasChip = true;
          setDroneHasChip(true);
          sound.playCollect();
        }
      }

      const dGoal = Math.hypot(curX - currentDroneLevel.goal.x, curY - currentDroneLevel.goal.y);
      if (dGoal < 7.2) {
        if (currentDroneLevel.chip && !curHasChip) {
          passedGoalWithoutChip = true;
        } else {
          setActiveBlockId(null);
          setStatus('success');
          const stars = usedBlocksCount <= currentDroneLevel.optimalBlocks ? 3 : 2;
          setLastRunDurationSec((performance.now() - runStartedAt) / 1000);
          setLastStepsMoved(0);
          setEarnedStarsModal(stars);
          saveBestStarsToStorage('roboalgo_drone_stars', currentDroneLevel.id, stars, setDroneStars);
          setIsSuccessModalOpen(true);
          return;
        }
      }

      await new Promise((res) => setTimeout(res, tickDelay));
    }

    if (cancelExecutionRef.current) return;
    sound.playFail();
    setStatus('failed');
    setActiveBlockId(null);
    setFeedbackMsg(
      passedGoalWithoutChip && !curHasChip
        ? 'Drone sempat melewati tujuan 🎯, tapi Chip Energi ⚡ belum diambil! Ambil Chip terlebih dahulu.'
        : 'Waktu terbang habis! Drone belum sampai ke tujuan 🎯.'
    );
  };

  const handleRunProgram = async () => {
    if (mode === 'drone') {
      await runDroneProgram();
      return;
    }

    if (blocks.length === 0) {
      setFeedbackMsg('Susun blok perintah terlebih dahulu di area kanvas sebelah kanan!');
      return;
    }

    const start = findCell(currentLevel.grid, 2);
    let curRow = start.row;
    let curCol = start.col;
    let curDir = currentLevel.startDir;
    const localVisited = [`${curRow},${curCol}`];
    const localChips: string[] = [];
    let curEnergy = currentLevel.startEnergy ?? 0;
    const eqParts: string[] = [`${curEnergy}`];

    setRobotPos({ row: curRow, col: curCol });
    setRobotDir(curDir);
    setBumpDir(null);
    setVisitedCells(localVisited);
    setCollectedChips([]);
    setCurrentEnergy(curEnergy);
    setFeedbackMsg(null);
    setActiveHintText(null);
    setStatus('running');
    cancelExecutionRef.current = false;

    // Cara Cepat: blok ringkas (≤ target optimal) -> Robot melaju dengan Laju Cepat
    const isTurboCandidate =
      usedBlocksCount > 0 && usedBlocksCount <= currentLevel.optimalBlocks;
    setIsTurboRunning(isTurboCandidate);
    const runStartedAt = performance.now();
    let moveStepsCount = 0;

    let reachedGoal = false;
    let hasFailed = false;
    let failReason = '';
    let stepCounter = 0;

    const speedDelayMap: Record<ExecutionSpeed, number> = isTurboCandidate
      ? { slow: 360, normal: 200, fast: 100 }
      : { slow: 620, normal: 360, fast: 170 };
    const STEP_DELAY = speedDelayMap[speed];

    const evalBlockSequence = async (seq: BlockItem[]): Promise<void> => {
      for (const blk of seq) {
        if (cancelExecutionRef.current || reachedGoal || hasFailed) return;

        stepCounter += 1;
        if (stepCounter > 150) {
          hasFailed = true;
          failReason =
            'Robot berulang terlalu lama! Periksa kembali blok di dalam "ulangi sampai".';
          return;
        }

        setActiveBlockId(blk.id);

        if (blk.type === 'MOVE_FORWARD') {
          if (!hasPathOnGrid(currentLevel.grid, curRow, curCol, curDir, 'AHEAD')) {
            sound.playFail();
            setBumpDir(curDir);
            await new Promise((res) => setTimeout(res, 350));
            setBumpDir(null);
            hasFailed = true;
            failReason =
              'Ups! Robot menabrak dinding labirin. Periksa kembali arah belok atau langkahmu!';
            return;
          }

          const next = stepCoord(curRow, curCol, curDir);
          moveStepsCount += 1;
          curRow = next.row;
          curCol = next.col;
          const cellKey = `${curRow},${curCol}`;

          if (!localVisited.includes(cellKey)) {
            localVisited.push(cellKey);
            setVisitedCells([...localVisited]);
          }

          if (
            (mode === 'maze' || mode === 'maze3d') &&
            currentLevel.grid[curRow][curCol] === 4 &&
            !localChips.includes(cellKey)
          ) {
            localChips.push(cellKey);
            setCollectedChips([...localChips]);
            sound.playCollect();
          } else if (
            mode === 'math' &&
            currentLevel.mathTiles &&
            currentLevel.mathTiles[cellKey] &&
            !localChips.includes(cellKey)
          ) {
            const mOp = currentLevel.mathTiles[cellKey];
            localChips.push(cellKey);
            setCollectedChips([...localChips]);

            if (mOp.op === '+') {
              curEnergy += mOp.value;
              eqParts.push(`+ ${mOp.value}`);
            } else if (mOp.op === '-') {
              curEnergy -= mOp.value;
              eqParts.push(`- ${mOp.value}`);
            } else if (mOp.op === '*') {
              curEnergy *= mOp.value;
              eqParts.push(`× ${mOp.value}`);
            } else if (mOp.op === '/') {
              curEnergy = Math.floor(curEnergy / mOp.value);
              eqParts.push(`÷ ${mOp.value}`);
            }
            setCurrentEnergy(curEnergy);
            sound.playCollect();
          } else {
            sound.playStep();
          }

          setRobotPos({ row: curRow, col: curCol });
          await new Promise((res) => setTimeout(res, STEP_DELAY));

          if (curRow === goalCoord.row && curCol === goalCoord.col) {
            reachedGoal = true;
            return;
          }
        } else if (blk.type === 'TURN') {
          curDir = blk.turnDir === 'RIGHT' ? turnRightDir(curDir) : turnLeftDir(curDir);
          sound.playTurn();
          setRobotDir(curDir);
          await new Promise((res) => setTimeout(res, STEP_DELAY));
        } else if (blk.type === 'IF_PATH') {
          await new Promise((res) => setTimeout(res, Math.round(STEP_DELAY * 0.4)));
          const cond = hasPathOnGrid(
            currentLevel.grid,
            curRow,
            curCol,
            curDir,
            blk.pathDir || 'LEFT'
          );
          if (cond && blk.children && blk.children.length > 0) {
            await evalBlockSequence(blk.children);
          }
        } else if (blk.type === 'IF_ELSE_PATH') {
          await new Promise((res) => setTimeout(res, Math.round(STEP_DELAY * 0.4)));
          const cond = hasPathOnGrid(
            currentLevel.grid,
            curRow,
            curCol,
            curDir,
            blk.pathDir || 'AHEAD'
          );
          if (cond) {
            if (blk.children && blk.children.length > 0) {
              await evalBlockSequence(blk.children);
            }
          } else {
            if (blk.elseChildren && blk.elseChildren.length > 0) {
              await evalBlockSequence(blk.elseChildren);
            }
          }
        } else if (blk.type === 'REPEAT_UNTIL_GOAL') {
          if (!blk.children || blk.children.length === 0) {
            hasFailed = true;
            failReason =
              'Blok "ulangi sampai" masih kosong! Masukkan blok perintah ke bagian "kerjakan".';
            return;
          }
          while (!reachedGoal && !hasFailed && !cancelExecutionRef.current) {
            setActiveBlockId(blk.id);
            await evalBlockSequence(blk.children);
            if (curRow === goalCoord.row && curCol === goalCoord.col) {
              reachedGoal = true;
              break;
            }
          }
        }
      }
    };

    await evalBlockSequence(blocks);

    if (cancelExecutionRef.current) return;
    setActiveBlockId(null);

    const isAtGoal = reachedGoal || (curRow === goalCoord.row && curCol === goalCoord.col);

    if (isAtGoal) {
      if (mode === 'math' && curEnergy !== (currentLevel.targetEnergy ?? 0)) {
        sound.playFail();
        setStatus('failed');
        const target = currentLevel.targetEnergy ?? 0;
        const diffMsg =
          curEnergy < target
            ? `Energi Robot baru ${curEnergy}, masih kurang ${target - curEnergy} lagi agar pas ${target}!`
            : `Energi Robot kelebihan (${curEnergy}), padahal gerbang butuh tepat ${target}!`;
        setFeedbackMsg(`${diffMsg} Coba pilih jalur angka yang berbeda.`);
        return;
      }

      let stars = 1;
      if (mode === 'maze' || mode === 'maze3d') {
        if (localChips.length >= totalChipsInLevel) stars += 1;
      } else {
        stars += 1;
        setMathEquation(`${eqParts.join(' ')} = ${curEnergy} ✅`);
      }

      const withinOptimalSteps =
        mode !== 'math' || moveStepsCount <= (currentLevel.optimalSteps ?? Infinity);
      if (usedBlocksCount <= currentLevel.optimalBlocks && withinOptimalSteps) {
        stars += 1;
      }

      setLastRunDurationSec((performance.now() - runStartedAt) / 1000);
      setLastStepsMoved(moveStepsCount);
      setStatus('success');
      setEarnedStarsModal(stars);

      if (mode === 'maze') {
        saveBestStarsToStorage('roboalgo_stars', currentLevel.id, stars, setMazeStars);
      } else if (mode === 'maze3d') {
        saveBestStarsToStorage('roboalgo_3d_stars', currentLevel.id, stars, setMaze3dStars);
      } else {
        saveBestStarsToStorage('roboalgo_math_stars', currentLevel.id, stars, setMathStars);
      }

      setIsSuccessModalOpen(true);
    } else {
      sound.playFail();
      setStatus('failed');
      setFeedbackMsg(
        failReason ||
        'Robot belum sampai ke titik tujuan. Tambahkan atau perbaiki blok programmu!'
      );
    }
  };

  const cycleSpeed = () => {
    sound.playClick();
    const nextSpeed: ExecutionSpeed =
      speed === 'slow' ? 'normal' : speed === 'normal' ? 'fast' : 'slow';
    setSpeed(nextSpeed);
    persistSession({ speed: nextSpeed });
  };

  const activeStarsMap =
    mode === 'maze'
      ? mazeStars
      : mode === 'maze3d'
        ? maze3dStars
        : mode === 'math'
          ? mathStars
          : droneStars;
  const activeLevelObj = mode === 'drone' ? currentDroneLevel : currentLevel;

  const hintKey = `${mode}-${activeLevelObj.id}`;
  const hintsUsed = hintsUsedMap[hintKey] || 0;
  const hintsRemaining = Math.max(0, MAX_HINTS_PER_LEVEL - hintsUsed);

  const handleRequestDebugHint = () => {
    if (hintsRemaining <= 0) return;
    sound.playClick();

    const nextHintStep = hintsUsed + 1;
    let hintText = '';

    if (nextHintStep === 1) {
      if (mode === 'drone') {
        if (currentDroneLevel.chip && !droneHasChip) {
          const dx = currentDroneLevel.chip.x - dronePos.x;
          const dy = currentDroneLevel.chip.y - dronePos.y;
          const approxDeg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
          const normDeg = ((approxDeg % 360) + 360) % 360;
          hintText = `Panduan 1 (Lokasi): Drone belum mengambil Chip ⚡ di (${currentDroneLevel.chip.x}, ${currentDroneLevel.chip.y}). Dari posisi (${Math.round(dronePos.x)}, ${Math.round(dronePos.y)}), arahkan sudut mendekati ${normDeg}°!`;
        } else {
          const dx = currentDroneLevel.goal.x - dronePos.x;
          const dy = currentDroneLevel.goal.y - dronePos.y;
          const approxDeg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
          const normDeg = ((approxDeg % 360) + 360) % 360;
          hintText = `Panduan 1 (Arah Tujuan): Dari posisi (${Math.round(dronePos.x)}, ${Math.round(dronePos.y)}), titik tujuan 🎯 berada di arah sekitar ${normDeg}°. Periksa kondisi x atau y agar Drone berbelok sebelum menabrak!`;
        }
      } else if (
        mode === 'math' &&
        robotPos.row === goalCoord.row &&
        robotPos.col === goalCoord.col
      ) {
        const target = currentLevel.targetEnergy ?? 0;
        hintText = `Panduan 1 (Hitungan): Energimu saat ini ${currentEnergy}, sedangkan gerbang butuh ${target}. Coba periksa persimpangan sebelumnya dan pilih baterai angka yang membuat hasilnya tepat ${target}!`;
      } else {
        const openAhead = hasPathOnGrid(currentLevel.grid, robotPos.row, robotPos.col, robotDir, 'AHEAD');
        const openLeft = hasPathOnGrid(currentLevel.grid, robotPos.row, robotPos.col, robotDir, 'LEFT');
        const openRight = hasPathOnGrid(currentLevel.grid, robotPos.row, robotPos.col, robotDir, 'RIGHT');

        const openDirs: string[] = [];
        if (openAhead) openDirs.push('Depan (bergerak maju)');
        if (openLeft) openDirs.push('Kiri (belok kiri ↺)');
        if (openRight) openDirs.push('Kanan (belok kanan ↻)');

        if (openDirs.length > 0) {
          hintText = `Panduan 1 (Posisi Berhenti): Dari titik berhentinya Robot, jalur yang masih terbuka ada di arah: ${openDirs.join(' atau ')}. Perbaiki blok perintah di sekitar langkah tersebut!`;
        } else {
          hintText =
            'Panduan 1: Robot berhenti di jalan buntu. Periksa kembali urutan belok kiri/kanan pada blokmu sebelum mencapai titik ini!';
        }
      }
    } else {
      hintText = `Panduan 2 (Strategi Optimal): ${activeLevelObj.tip} (Usahakan menggunakan ≤ ${activeLevelObj.optimalBlocks} blok perintah).`;
    }

    setHintsUsedMap((prev) => {
      const updated = { ...prev, [hintKey]: nextHintStep };
      saveJsonToStorage(STORAGE_KEYS.HINTS_USED, updated);
      return updated;
    });
    setActiveHintText(hintText);
  };

  const sumStars = (map: Record<number, number>) =>
    Object.values(map).reduce((acc, val) => acc + val, 0);
  const totalStarsAllModes =
    sumStars(mazeStars) + sumStars(maze3dStars) + sumStars(mathStars) + sumStars(droneStars);
  const savedProgramsCount =
    Object.values(savedGridPrograms).filter((arr) => arr.length > 0).length +
    Object.values(savedDronePrograms).filter((arr) => arr.length > 0).length;

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex flex-col font-sans text-slate-800">
      <Navbar
        mode={mode}
        onChangeMode={handleChangeMode}
        activeView={activeView}
        onChangeView={(view) => {
          if (view !== 'game' && status === 'running') {
            resetRobotOnly(currentLevel, currentDroneLevel);
          }
          setActiveView(view);
        }}
        currentLevelId={activeLevelObj.id}
        totalLevels={10}
        levelStars={activeStarsMap}
        onSelectLevel={handleSelectLevel}
        skin={skin}
        onChangeSkin={(newSkin) => {
          setSkin(newSkin);
          persistSession({ skin: newSkin });
        }}
        onOpenResetAll={() => setIsResetAllModalOpen(true)}
      />

      {activeView === 'rules' ? (
        <GameRulesView onBack={() => setActiveView('game')} />
      ) : activeView === 'profile' ? (
        <DeveloperProfileView onBack={() => setActiveView('game')} />
      ) : (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row gap-5 items-start">
          {/* Left Column: Game Arena + Controls + Tip */}
          <div className="w-full md:w-[390px] lg:w-[445px] shrink-0 flex flex-col items-center md:items-end gap-3.5">
            {mode === 'drone' ? (
              <DroneBoard
                dronePos={dronePos}
                droneAngle={droneAngle}
                hasChip={droneHasChip}
                chipPos={currentDroneLevel.chip}
                goalPos={currentDroneLevel.goal}
                walls={currentDroneLevel.walls}
                trail={droneTrail}
                status={status}
                skin={skin}
              />
            ) : mode === 'maze3d' ? (
              <Maze3DBoard
                grid={currentLevel.grid}
                robotRow={robotPos.row}
                robotCol={robotPos.col}
                robotDir={robotDir}
                status={status}
                bumpDir={bumpDir}
                skin={skin}
                visitedCells={visitedCells}
                collectedChips={collectedChips}
              />
            ) : (
              <GameBoard
                mode={mode}
                grid={currentLevel.grid}
                robotRow={robotPos.row}
                robotCol={robotPos.col}
                robotDir={robotDir}
                status={status}
                bumpDir={bumpDir}
                skin={skin}
                visitedCells={visitedCells}
                collectedChips={collectedChips}
                mathTiles={currentLevel.mathTiles}
                currentEnergy={currentEnergy}
                targetEnergy={currentLevel.targetEnergy}
              />
            )}

            {/* Controls Row */}
            <div className="w-full flex items-center justify-between gap-2">
              <button
                onClick={cycleSpeed}
                disabled={status === 'running'}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 shadow-2xs disabled:opacity-50 transition cursor-pointer"
                title="Ubah kecepatan"
              >
                <Gauge className="w-3.5 h-3.5 text-slate-500" />
                <span>
                  {speed === 'slow' && 'Pelan 🐢'}
                  {speed === 'normal' && 'Normal 🚶'}
                  {speed === 'fast' && 'Cepat ⚡'}
                </span>
              </button>

              {status === 'running' && isTurboRunning && (
                <span
                  className="flex items-center gap-1 px-2.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-300 border border-amber-500 text-amber-950 font-extrabold text-[11px] shadow-2xs animate-pulse whitespace-nowrap"
                  title="Cara Cepat: algoritmamu ringkas, Robot melaju lebih cepat!"
                >
                  ⚡ Laju Cepat!
                </span>
              )}

              {status === 'idle' ? (
                <button
                  onClick={() => {
                    sound.playClick();
                    handleRunProgram();
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 active:scale-95 text-white font-bold text-sm sm:text-base rounded-xl shadow-md shadow-rose-200 border border-red-700 transition cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Jalankan Program</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    sound.playClick();
                    resetRobotOnly(currentLevel, currentDroneLevel);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 active:scale-95 text-white font-bold text-sm sm:text-base rounded-xl shadow-md border border-slate-900 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Posisi</span>
                </button>
              )}
            </div>

            {/* Speech Bubble Tip + Limited Debugging Hint */}
            <div
              className={`w-full rounded-2xl p-3.5 border text-xs sm:text-sm leading-relaxed flex flex-col gap-2.5 shadow-xs transition-colors ${feedbackMsg
                  ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : 'bg-white border-slate-200 text-slate-700'
                }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-violet-100 border border-violet-300 flex items-center justify-center text-lg shrink-0 shadow-2xs">
                  {mode === 'math'
                    ? '🧮'
                    : mode === 'drone'
                      ? '🚁'
                      : mode === 'maze3d'
                        ? '🧊'
                        : '🧑‍💻'}
                </div>
                <div className="flex-1">
                  <span
                    className={`font-extrabold block text-xs mb-0.5 ${feedbackMsg
                        ? 'text-rose-700'
                        : mode === 'math'
                          ? 'text-emerald-700'
                          : mode === 'drone'
                            ? 'text-sky-700'
                            : mode === 'maze3d'
                              ? 'text-indigo-700'
                              : 'text-violet-700'
                      }`}
                  >
                    {feedbackMsg
                      ? 'Pesan Debugging:'
                      : `Misi ${mode === 'math'
                        ? 'Matematika '
                        : mode === 'drone'
                          ? 'Drone '
                          : mode === 'maze3d'
                            ? 'Labirin 3D '
                            : ''
                      }Level ${activeLevelObj.id}: ${activeLevelObj.title}`}
                  </span>
                  <p className="font-medium">{feedbackMsg || activeLevelObj.tip}</p>
                </div>
              </div>

              {!feedbackMsg && (activeLevelObj.easyTip || activeLevelObj.fastTip) && (
                <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-200/80 text-[11px] sm:text-xs leading-relaxed">
                  {activeLevelObj.easyTip && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5 text-emerald-950">
                      <span className="font-extrabold text-emerald-700">🟢 Cara Mudah: </span>
                      <span className="font-medium">{activeLevelObj.easyTip}</span>
                    </div>
                  )}
                  {activeLevelObj.fastTip && (
                    <div className="bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-1.5 text-amber-950">
                      <span className="font-extrabold text-amber-700">⚡ Cara Cepat (3⭐): </span>
                      <span className="font-medium">{activeLevelObj.fastTip}</span>
                    </div>
                  )}
                </div>
              )}

              {status === 'failed' && (
                <div className="pt-2 border-t border-rose-200/80 flex flex-col gap-2">
                  {activeHintText && (
                    <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-xs text-amber-950 font-semibold flex items-start gap-2 animate-in fade-in duration-200">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{activeHintText}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-rose-700/80">
                      Butuh panduan memperbaiki kode?
                    </span>
                    {hintsRemaining > 0 ? (
                      <button
                        onClick={handleRequestDebugHint}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-amber-950 font-extrabold text-xs rounded-xl border border-amber-500 shadow-2xs active:scale-95 transition cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>
                          Minta Panduan ({hintsRemaining}/{MAX_HINTS_PER_LEVEL})
                        </span>
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 px-2.5 py-1 bg-slate-200 text-slate-600 font-bold text-[11px] rounded-xl border border-slate-300">
                        <Lock className="w-3 h-3" />
                        <span>Batas Panduan Habis (0/{MAX_HINTS_PER_LEVEL})</span>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Area: Workspace */}
          {mode === 'drone' ? (
            <DroneWorkspace
              blocks={droneBlocks}
              availableBlocks={currentDroneLevel.availableBlocks}
              availableConds={currentDroneLevel.availableConds}
              activeBlockId={activeBlockId}
              targetSlot={droneTargetSlot}
              onSelectTargetSlot={setDroneTargetSlot}
              onAddBlock={handleAddDroneBlock}
              onRelocateBlock={handleRelocateDroneBlock}
              onUpdateAngle={handleUpdateDroneAngle}
              onUpdateCond={handleUpdateDroneCond}
              onMoveBlock={handleMoveDroneBlock}
              onRemoveBlock={handleRemoveDroneBlock}
              onClearAll={() => {
                updateDroneBlocksWithHistory(() => []);
                setDroneTargetSlot({ parentId: null, branch: 'children' });
              }}
              onUndo={handleUndo}
              canUndo={droneHistory.length > 0}
              disabled={status === 'running'}
              usedBlocksCount={usedBlocksCount}
              optimalBlocks={currentDroneLevel.optimalBlocks}
            />
          ) : (
            <div className="flex-1 w-full min-h-[540px] border border-slate-300 rounded-2xl bg-white shadow-sm flex flex-col md:flex-row overflow-hidden">
              <BlockPalette
                toolbox={currentLevel.toolbox}
                onAddBlock={(entry) => insertBlockAtSlot(entry, targetSlot)}
                onRemoveExistingBlock={handleRemoveBlock}
                disabled={status === 'running'}
                remainingBlocks={remainingBlocks}
              />

              <CodePanel
                blocks={blocks}
                activeBlockId={activeBlockId}
                targetSlot={targetSlot}
                onSelectTargetSlot={(slot) => setTargetSlot(slot)}
                onDropNewBlock={(entry, slot) => insertBlockAtSlot(entry, slot)}
                onRelocateBlock={handleRelocateBlock}
                onUpdateBlock={handleUpdateBlock}
                onMoveBlock={handleMoveBlock}
                onRemoveBlock={handleRemoveBlock}
                onClearAll={() => {
                  updateBlocksWithHistory(() => []);
                  setTargetSlot({ parentId: null, branch: 'children' });
                }}
                onUndo={handleUndo}
                canUndo={history.length > 0}
                disabled={status === 'running'}
                usedBlocksCount={usedBlocksCount}
                remainingBlocks={remainingBlocks}
                maxBlocks={currentLevel.maxBlocks}
                optimalBlocks={currentLevel.optimalBlocks}
              />
            </div>
          )}
        </main>
      )}

      <SuccessModal
        isOpen={isSuccessModalOpen}
        mode={mode}
        levelId={activeLevelObj.id}
        isLastLevel={currentLevelIdx >= 9}
        blocks={blocks}
        droneBlocks={droneBlocks}
        starsEarned={earnedStarsModal}
        chipsCollected={collectedChips.length}
        totalChips={totalChipsInLevel}
        usedBlocksCount={usedBlocksCount}
        optimalBlocks={activeLevelObj.optimalBlocks}
        mathEquation={mathEquation}
        isFastWay={earnedStarsModal >= 3}
        durationSeconds={lastRunDurationSec}
        fastTip={activeLevelObj.fastTip}
        stepsMoved={mode === 'math' ? lastStepsMoved : undefined}
        optimalSteps={mode === 'math' ? currentLevel.optimalSteps : undefined}
        onStay={() => {
          resetRobotOnly(currentLevel, currentDroneLevel);
        }}
        onNextLevel={() => {
          const nextIdx = currentLevelIdx < 9 ? currentLevelIdx + 1 : 0;
          handleSelectLevel(nextIdx + 1);
        }}
      />

      <ResetAllModal
        isOpen={isResetAllModalOpen}
        totalStarsAllModes={totalStarsAllModes}
        savedProgramsCount={savedProgramsCount}
        onCancel={() => setIsResetAllModalOpen(false)}
        onConfirmReset={handleResetAllGames}
      />
    </div>
  );
}
