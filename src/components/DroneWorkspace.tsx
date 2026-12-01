'use client';

import React, { useState, useEffect, useRef } from 'react';
import { DroneBlock, DroneCondType, DroneCondition } from '@/types/game';
import {
  Compass,
  GitBranch,
  Undo2,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Trash2,
} from 'lucide-react';
import { sound } from '@/lib/audio';

export interface DroneTargetSlot {
  parentId: string | null;
  branch: 'children' | 'elseChildren';
  index?: number;
}

interface DroneWorkspaceProps {
  blocks: DroneBlock[];
  availableBlocks: ('HEADING' | 'IF' | 'IF_ELSE')[];
  availableConds: DroneCondType[];
  activeBlockId: string | null;
  targetSlot: DroneTargetSlot;
  onSelectTargetSlot: (slot: DroneTargetSlot) => void;
  onAddBlock: (
    type: 'HEADING' | 'IF' | 'IF_ELSE',
    slot: DroneTargetSlot,
    initialAngle?: number
  ) => void;
  onRelocateBlock: (draggedId: string, slot: DroneTargetSlot) => void;
  onUpdateAngle: (blockId: string, angle: number) => void;
  onUpdateCond: (blockId: string, cond: DroneCondition) => void;
  onMoveBlock: (blockId: string, dir: 'up' | 'down') => void;
  onRemoveBlock: (blockId: string) => void;
  onClearAll: () => void;
  onUndo: () => void;
  canUndo: boolean;
  disabled: boolean;
  usedBlocksCount: number;
  optimalBlocks: number;
}

const COMPASS_ANGLES = [
  { deg: 90, label: '90° ⬆️', x: 50, y: 12 },
  { deg: 45, label: '45° ↗️', x: 77, y: 23 },
  { deg: 0, label: '0° ➡️', x: 88, y: 50 },
  { deg: 315, label: '315° ↘️', x: 77, y: 77 },
  { deg: 270, label: '270° ⬇️', x: 50, y: 88 },
  { deg: 225, label: '225° ↙️', x: 23, y: 77 },
  { deg: 180, label: '180° ⬅️', x: 12, y: 50 },
  { deg: 135, label: '135° ↖️', x: 23, y: 23 },
];

export const DroneWorkspace: React.FC<DroneWorkspaceProps> = ({
  blocks,
  availableBlocks,
  availableConds,
  activeBlockId,
  targetSlot,
  onSelectTargetSlot,
  onAddBlock,
  onRelocateBlock,
  onUpdateAngle,
  onUpdateCond,
  onMoveBlock,
  onRemoveBlock,
  onClearAll,
  onUndo,
  canUndo,
  disabled,
  usedBlocksCount,
  optimalBlocks,
}) => {
  const [openAnglePickerId, setOpenAnglePickerId] = useState<string | null>(null);
  const [paletteAngle, setPaletteAngle] = useState<number>(45);
  const [dragOverSlotKey, setDragOverSlotKey] = useState<string | null>(null);
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [isTrashHovered, setIsTrashHovered] = useState<boolean>(false);
  const [isPaletteReturnOver, setIsPaletteReturnOver] = useState<boolean>(false);
  const [hoverInsert, setHoverInsert] = useState<{
    blockId: string;
    position: 'before' | 'after';
  } | null>(null);

  const blockRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const clearAllDragStates = () => {
      setDraggingBlockId(null);
      setHoverInsert(null);
      setDragOverSlotKey(null);
      setIsTrashHovered(false);
      setIsPaletteReturnOver(false);
    };
    window.addEventListener('dragend', clearAllDragStates);
    window.addEventListener('drop', clearAllDragStates);
    return () => {
      window.removeEventListener('dragend', clearAllDragStates);
      window.removeEventListener('drop', clearAllDragStates);
    };
  }, []);

  const clearDragVisuals = () => {
    setDraggingBlockId(null);
    setDragOverSlotKey(null);
    setHoverInsert(null);
    setIsTrashHovered(false);
    setIsPaletteReturnOver(false);
  };

  const handleDragStartNew = (
    e: React.DragEvent,
    type: 'HEADING' | 'IF' | 'IF_ELSE'
  ) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData(
      'application/drone-new',
      JSON.stringify({ type, angle: type === 'HEADING' ? paletteAngle : undefined })
    );
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragStartExisting = (
    e: React.DragEvent,
    blockId: string,
    useWrapperImage = false
  ) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    e.stopPropagation();
    e.dataTransfer.setData('application/drone-existing', blockId);
    e.dataTransfer.effectAllowed = 'move';

    if (useWrapperImage && blockRefs.current[blockId]) {
      e.dataTransfer.setDragImage(blockRefs.current[blockId]!, 24, 16);
    }

    requestAnimationFrame(() => {
      setDraggingBlockId(blockId);
    });
  };

  const handleDropOnSlot = (e: React.DragEvent, slot: DroneTargetSlot) => {
    e.preventDefault();
    e.stopPropagation();
    clearDragVisuals();
    if (disabled) return;

    const existingId = e.dataTransfer.getData('application/drone-existing');
    if (existingId) {
      if (existingId === slot.parentId) return;
      sound.playClick();
      onRelocateBlock(existingId, slot);
      return;
    }

    const rawNew = e.dataTransfer.getData('application/drone-new');
    if (rawNew) {
      try {
        const parsed = JSON.parse(rawNew) as {
          type: 'HEADING' | 'IF' | 'IF_ELSE';
          angle?: number;
        };
        sound.playClick();
        onAddBlock(parsed.type, slot, parsed.angle);
      } catch {
        // ignore invalid payload
      }
    }
  };

  const handleLeafDragOver = (e: React.DragEvent, blockId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled || draggingBlockId === blockId) return;
    setDragOverSlotKey(null);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const relY = e.clientY - rect.top;
    const position = relY < rect.height / 2 ? 'before' : 'after';
    if (hoverInsert?.blockId !== blockId || hoverInsert?.position !== position) {
      setHoverInsert({ blockId, position });
    }
  };

  const handleEdgeDragOver = (
    e: React.DragEvent,
    blockId: string,
    position: 'before' | 'after'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled || draggingBlockId === blockId) return;
    setDragOverSlotKey(null);
    if (hoverInsert?.blockId !== blockId || hoverInsert?.position !== position) {
      setHoverInsert({ blockId, position });
    }
  };

  const handlePositionDrop = (
    e: React.DragEvent,
    parentId: string | null,
    branch: 'children' | 'elseChildren',
    idx: number,
    position: 'before' | 'after'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const targetIdx = position === 'before' ? idx : idx + 1;
    handleDropOnSlot(e, { parentId, branch, index: targetIdx });
  };

  const handleDropOnTrash = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    clearDragVisuals();
    if (disabled) return;

    const existingId = e.dataTransfer.getData('application/drone-existing');
    if (existingId) {
      sound.playClick();
      onRemoveBlock(existingId);
    }
  };

  const renderBlockActions = (blockId: string, idx: number, total: number) => {
    if (disabled) return null;
    return (
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="flex items-center gap-0.5 ml-1.5 opacity-85 group-hover:opacity-100 transition"
      >
        {idx > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              onMoveBlock(blockId, 'up');
            }}
            className="p-0.5 hover:bg-black/20 rounded text-white/90 cursor-pointer"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        )}
        {idx < total - 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              onMoveBlock(blockId, 'down');
            }}
            className="p-0.5 hover:bg-black/20 rounded text-white/90 cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playClick();
            onRemoveBlock(blockId);
          }}
          className="px-1.5 py-0.5 hover:bg-rose-500/80 rounded text-xs font-bold leading-none transition cursor-pointer"
        >
          ×
        </button>
      </div>
    );
  };

  const renderConditionSelector = (block: DroneBlock) => {
    const cond = block.condition || { type: availableConds[0] || 'NO_CHIP', value: 50 };
    const needsValue = cond.type !== 'NO_CHIP';

    return (
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="flex items-center gap-1 flex-wrap"
      >
        <select
          disabled={disabled}
          value={cond.type}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            sound.playClick();
            const newType = e.target.value as DroneCondType;
            onUpdateCond(block.id, {
              type: newType,
              value: newType === 'NO_CHIP' ? undefined : cond.value || 50,
            });
          }}
          className="bg-sky-200/95 text-slate-900 font-bold text-xs px-1.5 py-0.5 rounded-md border border-blue-800/50 focus:outline-none cursor-pointer"
        >
          {availableConds.includes('NO_CHIP') && (
            <option value="NO_CHIP">tidak punya Chip ⚡</option>
          )}
          {availableConds.includes('X_LT') && <option value="X_LT">x &lt;</option>}
          {availableConds.includes('X_GT') && <option value="X_GT">x &gt;</option>}
          {availableConds.includes('Y_LT') && <option value="Y_LT">y &lt;</option>}
          {availableConds.includes('Y_GT') && <option value="Y_GT">y &gt;</option>}
        </select>

        {needsValue && (
          <select
            disabled={disabled}
            value={cond.value ?? 50}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              sound.playClick();
              onUpdateCond(block.id, {
                type: cond.type,
                value: Number(e.target.value),
              });
            }}
            className="bg-white text-slate-900 font-black text-xs px-1.5 py-0.5 rounded-md border border-blue-800/50 focus:outline-none cursor-pointer"
          >
            {[20, 35, 50, 65, 80].map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        )}
      </div>
    );
  };

  const renderBlockList = (
    list: DroneBlock[],
    parentBgColor: string,
    parentId: string | null,
    branch: 'children' | 'elseChildren'
  ) => {
    return (
      <div className="flex flex-col items-start gap-0.5">
        {list.map((block, idx) => {
          const isExecutingThis = activeBlockId === block.id;
          const isBeingDragged = draggingBlockId === block.id;
          const highlightClass = isExecutingThis
            ? 'ring-4 ring-amber-300 brightness-110 z-20 scale-[1.02]'
            : isBeingDragged
            ? 'opacity-40 scale-[0.98]'
            : '';

          const showInsertBefore =
            hoverInsert?.blockId === block.id && hoverInsert.position === 'before';
          const showInsertAfter =
            hoverInsert?.blockId === block.id && hoverInsert.position === 'after';

          // 1. HEADING ("arah [45°]") - Leaf Block
          if (block.type === 'HEADING') {
            const angle = block.angle ?? 45;
            const isPickerOpen = openAnglePickerId === block.id;

            return (
              <div
                key={block.id}
                onDragOver={(e) => handleLeafDragOver(e, block.id)}
                onDrop={(e) =>
                  handlePositionDrop(
                    e,
                    parentId,
                    branch,
                    idx,
                    hoverInsert?.blockId === block.id ? hoverInsert.position : 'after'
                  )
                }
                className="relative flex flex-col items-start"
              >
                {showInsertBefore && (
                  <div className="w-full min-w-[150px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}

                <div
                  draggable={!disabled}
                  onDragStart={(e) => handleDragStartExisting(e, block.id)}
                  onDragEnd={clearDragVisuals}
                  onClick={(e) => e.stopPropagation()}
                  title="Tarik untuk memindahkan posisi blok"
                  className={`group relative inline-flex items-center gap-1.5 bg-gradient-to-b from-violet-500 to-purple-600 text-white font-semibold text-sm px-2.5 py-2 rounded-lg border border-purple-800 shadow-xs select-none transition-all ${highlightClass} ${
                    disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div
                    className="absolute -top-[4px] left-4 w-4 h-[4px] rounded-b-xs"
                    style={{ backgroundColor: idx === 0 ? parentBgColor : '#9333ea' }}
                  />

                  <GripVertical className="w-3.5 h-3.5 text-purple-200/80 shrink-0" />
                  <Compass className="w-4 h-4 text-purple-100 shrink-0" />
                  <span>arah</span>

                  <button
                    type="button"
                    disabled={disabled}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => {
                      sound.playClick();
                      setOpenAnglePickerId(isPickerOpen ? null : block.id);
                    }}
                    className="bg-purple-200 hover:bg-white text-slate-900 font-black text-xs px-2.5 py-0.5 rounded-md border border-purple-900/40 cursor-pointer transition"
                  >
                    {angle}°
                  </button>

                  {renderBlockActions(block.id, idx, list.length)}

                  {isPickerOpen && !disabled && (
                    <div
                      onMouseDown={(e) => e.stopPropagation()}
                      className="absolute top-full left-0 mt-2 z-50 bg-white rounded-2xl border-2 border-purple-400 p-3 shadow-2xl w-56 text-slate-800"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-black text-purple-800 uppercase">
                          Pilih Arah Terbang
                        </span>
                        <button
                          type="button"
                          onClick={() => setOpenAnglePickerId(null)}
                          className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          Tutup
                        </button>
                      </div>

                      <div className="relative w-44 h-44 mx-auto rounded-full bg-slate-50 border-2 border-purple-200">
                        <div
                          className="absolute left-1/2 top-1/2 w-12 h-1 bg-purple-600 origin-left rounded-full transition-transform duration-150"
                          style={{
                            transform: `translateY(-50%) rotate(${-angle}deg)`,
                          }}
                        />
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-purple-700" />

                        {COMPASS_ANGLES.map((item) => (
                          <button
                            type="button"
                            key={item.deg}
                            onClick={() => {
                              sound.playClick();
                              onUpdateAngle(block.id, item.deg);
                              setOpenAnglePickerId(null);
                            }}
                            style={{
                              left: `${item.x}%`,
                              top: `${item.y}%`,
                            }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-full text-[10px] font-black border transition cursor-pointer ${
                              angle === item.deg
                                ? 'bg-purple-600 text-white border-purple-800 scale-110 shadow'
                                : 'bg-white hover:bg-purple-100 text-slate-700 border-slate-300'
                            }`}
                          >
                            {item.deg}°
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {showInsertAfter && (
                  <div className="w-full min-w-[150px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}
              </div>
            );
          }

          // 2. IF ("jika [kondisi] / kerjakan") - Container Block
          if (block.type === 'IF') {
            const slotKey = `${block.id}-children`;
            const isSlotSelected =
              targetSlot.parentId === block.id && targetSlot.branch === 'children';
            const isDragOver = dragOverSlotKey === slotKey;

            return (
              <div key={block.id} className="relative flex flex-col items-start">
                {showInsertBefore && (
                  <div className="w-full min-w-[220px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}

                <div
                  ref={(el) => {
                    blockRefs.current[block.id] = el;
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className={`group relative bg-gradient-to-b from-sky-500 to-blue-600 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-xs select-none transition-all ${highlightClass}`}
                >
                  <div
                    draggable={!disabled}
                    onDragStart={(e) => handleDragStartExisting(e, block.id, true)}
                    onDragEnd={clearDragVisuals}
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'before')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'before')}
                    className={`px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                      disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <GripVertical className="w-3.5 h-3.5 text-sky-200/80 shrink-0" />
                      <GitBranch className="w-4 h-4 text-sky-100 shrink-0" />
                      <span>jika</span>
                      {renderConditionSelector(block)}
                    </div>
                    {renderBlockActions(block.id, idx, list.length)}
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (draggingBlockId === block.id) return;
                      setHoverInsert(null);
                      setDragOverSlotKey(slotKey);
                    }}
                    onDrop={(e) =>
                      handleDropOnSlot(e, { parentId: block.id, branch: 'children' })
                    }
                    className="flex items-stretch"
                  >
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        onSelectTargetSlot({ parentId: block.id, branch: 'children' });
                      }}
                      className="px-2.5 py-2 text-xs flex items-start text-sky-50 cursor-pointer"
                    >
                      kerjakan
                    </div>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        onSelectTargetSlot({ parentId: block.id, branch: 'children' });
                      }}
                      className={`flex-1 bg-white text-slate-800 min-w-[180px] min-h-[46px] p-2 rounded-l-lg border-l-2 border-y-2 transition cursor-pointer flex flex-col items-start ${
                        isSlotSelected || isDragOver
                          ? 'border-amber-400 ring-2 ring-amber-300/70 bg-amber-50/40'
                          : 'border-blue-800'
                      }`}
                    >
                      {block.children && block.children.length > 0 ? (
                        <>
                          {renderBlockList(
                            block.children,
                            '#ffffff',
                            block.id,
                            'children'
                          )}
                          <div
                            className={`w-full mt-1.5 py-1 px-2 rounded border border-dashed text-[10px] transition ${
                              isDragOver
                                ? 'border-amber-400 bg-amber-100/70 text-amber-900 font-bold'
                                : 'border-slate-200 text-slate-400'
                            }`}
                          >
                            + Tarik / klik untuk tambah di sini
                          </div>
                        </>
                      ) : (
                        <div className="text-[11px] text-slate-400 italic px-1.5 py-1.5">
                          {isDragOver
                            ? '📥 Lepas di sini!'
                            : isSlotSelected
                            ? '✨ Target aktif: klik/tarik blok ke sini!'
                            : 'Tarik blok ke sini atau klik'}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'after')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'after')}
                    className="h-4 bg-blue-600 rounded-b-lg"
                  />
                </div>

                {showInsertAfter && (
                  <div className="w-full min-w-[220px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}
              </div>
            );
          }

          // 3. IF_ELSE ("jika [kondisi] / kerjakan / lainnya")
          if (block.type === 'IF_ELSE') {
            const slotKeyDo = `${block.id}-children`;
            const slotKeyElse = `${block.id}-elseChildren`;
            const isDoSelected =
              targetSlot.parentId === block.id && targetSlot.branch === 'children';
            const isElseSelected =
              targetSlot.parentId === block.id && targetSlot.branch === 'elseChildren';
            const isDoDragOver = dragOverSlotKey === slotKeyDo;
            const isElseDragOver = dragOverSlotKey === slotKeyElse;

            return (
              <div key={block.id} className="relative flex flex-col items-start">
                {showInsertBefore && (
                  <div className="w-full min-w-[220px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}

                <div
                  ref={(el) => {
                    blockRefs.current[block.id] = el;
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className={`group relative bg-gradient-to-b from-sky-500 to-blue-600 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-xs select-none transition-all ${highlightClass}`}
                >
                  <div
                    draggable={!disabled}
                    onDragStart={(e) => handleDragStartExisting(e, block.id, true)}
                    onDragEnd={clearDragVisuals}
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'before')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'before')}
                    className={`px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                      disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <GripVertical className="w-3.5 h-3.5 text-sky-200/80 shrink-0" />
                      <GitBranch className="w-4 h-4 text-sky-100 shrink-0" />
                      <span>jika</span>
                      {renderConditionSelector(block)}
                    </div>
                    {renderBlockActions(block.id, idx, list.length)}
                  </div>

                  {/* kerjakan */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (draggingBlockId === block.id) return;
                      setHoverInsert(null);
                      setDragOverSlotKey(slotKeyDo);
                    }}
                    onDrop={(e) =>
                      handleDropOnSlot(e, { parentId: block.id, branch: 'children' })
                    }
                    className="flex items-stretch"
                  >
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        onSelectTargetSlot({ parentId: block.id, branch: 'children' });
                      }}
                      className="px-2.5 py-2 text-xs flex items-start w-16 text-sky-50 cursor-pointer"
                    >
                      kerjakan
                    </div>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        onSelectTargetSlot({ parentId: block.id, branch: 'children' });
                      }}
                      className={`flex-1 bg-white text-slate-800 min-w-[180px] min-h-[46px] p-2 rounded-l-lg border-l-2 border-y-2 transition cursor-pointer flex flex-col items-start ${
                        isDoSelected || isDoDragOver
                          ? 'border-amber-400 ring-2 ring-amber-300/70 bg-amber-50/40'
                          : 'border-blue-800'
                      }`}
                    >
                      {block.children && block.children.length > 0 ? (
                        <>
                          {renderBlockList(
                            block.children,
                            '#ffffff',
                            block.id,
                            'children'
                          )}
                          <div
                            className={`w-full mt-1.5 py-1 px-2 rounded border border-dashed text-[10px] transition ${
                              isDoDragOver
                                ? 'border-amber-400 bg-amber-100/70 text-amber-900 font-bold'
                                : 'border-slate-200 text-slate-400'
                            }`}
                          >
                            + Tarik / klik untuk tambah di &quot;kerjakan&quot;
                          </div>
                        </>
                      ) : (
                        <div className="text-[11px] text-slate-400 italic px-1.5 py-1.5">
                          {isDoDragOver
                            ? '📥 Lepas di sini!'
                            : isDoSelected
                            ? '✨ Target aktif: klik/tarik blok ke sini!'
                            : 'Tarik blok ke sini atau klik'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* lainnya */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (draggingBlockId === block.id) return;
                      setHoverInsert(null);
                      setDragOverSlotKey(slotKeyElse);
                    }}
                    onDrop={(e) =>
                      handleDropOnSlot(e, { parentId: block.id, branch: 'elseChildren' })
                    }
                    className="flex items-stretch mt-1"
                  >
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        onSelectTargetSlot({ parentId: block.id, branch: 'elseChildren' });
                      }}
                      className="px-2.5 py-2 text-xs flex items-start w-16 text-sky-50 cursor-pointer"
                    >
                      lainnya
                    </div>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        onSelectTargetSlot({ parentId: block.id, branch: 'elseChildren' });
                      }}
                      className={`flex-1 bg-white text-slate-800 min-w-[180px] min-h-[46px] p-2 rounded-l-lg border-l-2 border-y-2 transition cursor-pointer flex flex-col items-start ${
                        isElseSelected || isElseDragOver
                          ? 'border-amber-400 ring-2 ring-amber-300/70 bg-amber-50/40'
                          : 'border-blue-800'
                      }`}
                    >
                      {block.elseChildren && block.elseChildren.length > 0 ? (
                        <>
                          {renderBlockList(
                            block.elseChildren,
                            '#ffffff',
                            block.id,
                            'elseChildren'
                          )}
                          <div
                            className={`w-full mt-1.5 py-1 px-2 rounded border border-dashed text-[10px] transition ${
                              isElseDragOver
                                ? 'border-amber-400 bg-amber-100/70 text-amber-900 font-bold'
                                : 'border-slate-200 text-slate-400'
                            }`}
                          >
                            + Tarik / klik untuk tambah di &quot;lainnya&quot;
                          </div>
                        </>
                      ) : (
                        <div className="text-[11px] text-slate-400 italic px-1.5 py-1.5">
                          {isElseDragOver
                            ? '📥 Lepas di sini!'
                            : isElseSelected
                            ? '✨ Target aktif: klik/tarik blok ke sini!'
                            : 'Tarik blok ke sini atau klik'}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'after')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'after')}
                    className="h-4 bg-blue-600 rounded-b-lg"
                  />
                </div>

                {showInsertAfter && (
                  <div className="w-full min-w-[220px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}
              </div>
            );
          }

          return null;
        })}
      </div>
    );
  };

  return (
    <div className="flex-1 w-full min-h-[540px] border border-slate-300 rounded-2xl bg-white shadow-sm flex flex-col md:flex-row overflow-hidden">
      {/* Left Toolbox Palette */}
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('application/drone-existing')) {
            e.preventDefault();
            setIsPaletteReturnOver(true);
          }
        }}
        onDragLeave={() => setIsPaletteReturnOver(false)}
        onDrop={handleDropOnTrash}
        className={`w-full md:w-[240px] lg:w-[260px] border-b md:border-b-0 md:border-r border-slate-200 p-4 flex flex-col gap-4 select-none shrink-0 transition-colors ${
          isPaletteReturnOver ? 'bg-rose-50/90 border-rose-300' : 'bg-slate-100/95'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Balok Terbang
          </span>
          <span className="text-[10px] font-semibold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">
            Klik / Tarik
          </span>
        </div>

        {isPaletteReturnOver && (
          <div className="bg-rose-100 border-2 border-dashed border-rose-400 rounded-xl p-2.5 text-xs font-bold text-rose-700 flex items-center justify-center gap-1.5 animate-pulse">
            <Trash2 className="w-4 h-4" />
            <span>Lepas di sini untuk hapus</span>
          </div>
        )}

        <div className="flex flex-col gap-4 items-start">
          {availableBlocks.includes('HEADING') && (
            <div
              draggable={!disabled}
              onDragStart={(e) => handleDragStartNew(e, 'HEADING')}
              onDragEnd={clearDragVisuals}
              onClick={() => {
                if (disabled) return;
                sound.playClick();
                onAddBlock('HEADING', targetSlot, paletteAngle);
              }}
              className={`relative inline-flex items-center gap-2 bg-gradient-to-b from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold text-sm px-3.5 py-2 rounded-lg border border-purple-800 shadow-sm transition active:scale-95 ${
                disabled
                  ? 'opacity-45 cursor-not-allowed'
                  : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <Compass className="w-4 h-4 text-purple-100" />
              <span>arah</span>
              <span
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  sound.playClick();
                  const next = (paletteAngle + 45) % 360;
                  setPaletteAngle(next);
                }}
                title="Klik untuk ubah sudut awal"
                className="bg-purple-200 hover:bg-white text-slate-900 font-black text-xs px-2 py-0.5 rounded-md border border-purple-900/40 cursor-pointer"
              >
                {paletteAngle}°
              </span>
            </div>
          )}

          {availableBlocks.includes('IF') && (
            <div
              draggable={!disabled}
              onDragStart={(e) => handleDragStartNew(e, 'IF')}
              onDragEnd={clearDragVisuals}
              onClick={() => {
                if (disabled) return;
                sound.playClick();
                onAddBlock('IF', targetSlot);
              }}
              className={`relative bg-gradient-to-b from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-sm transition active:scale-95 text-left ${
                disabled
                  ? 'opacity-45 cursor-not-allowed'
                  : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <div className="px-3 py-1.5 flex items-center gap-1.5">
                <GitBranch className="w-4 h-4 text-sky-100" />
                <span>jika ...</span>
              </div>
              <div className="flex items-center">
                <span className="text-xs px-2.5 py-1.5 text-sky-50">kerjakan</span>
                <div className="flex-1 bg-slate-100 h-5 rounded-l-md border-l border-y border-blue-800 ml-1 min-w-[70px]" />
              </div>
              <div className="h-2.5" />
            </div>
          )}

          {availableBlocks.includes('IF_ELSE') && (
            <div
              draggable={!disabled}
              onDragStart={(e) => handleDragStartNew(e, 'IF_ELSE')}
              onDragEnd={clearDragVisuals}
              onClick={() => {
                if (disabled) return;
                sound.playClick();
                onAddBlock('IF_ELSE', targetSlot);
              }}
              className={`relative bg-gradient-to-b from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-sm transition active:scale-95 text-left ${
                disabled
                  ? 'opacity-45 cursor-not-allowed'
                  : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <div className="px-3 py-1.5 flex items-center gap-1.5">
                <GitBranch className="w-4 h-4 text-sky-100" />
                <span>jika ...</span>
              </div>
              <div className="flex items-center">
                <span className="text-xs px-2.5 py-1.5 text-sky-50 w-16">kerjakan</span>
                <div className="flex-1 bg-slate-100 h-5 rounded-l-md border-l border-y border-blue-800 ml-1 min-w-[65px]" />
              </div>
              <div className="flex items-center mt-0.5">
                <span className="text-xs px-2.5 py-1.5 text-sky-50 w-16">lainnya</span>
                <div className="flex-1 bg-slate-100 h-5 rounded-l-md border-l border-y border-blue-800 ml-1 min-w-[65px]" />
              </div>
              <div className="h-2.5" />
            </div>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed">
          🧭 <strong>Tips Sudut:</strong> 0° = Kanan, 90° = Atas, 180° = Kiri, 270° = Bawah.
        </div>
      </div>

      {/* Right Dot-Grid Workspace */}
      <div
        onClick={() => onSelectTargetSlot({ parentId: null, branch: 'children' })}
        onDragOver={(e) => {
          e.preventDefault();
          setHoverInsert(null);
          setDragOverSlotKey('root');
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setDragOverSlotKey(null);
        }}
        onDrop={(e) => handleDropOnSlot(e, { parentId: null, branch: 'children' })}
        className={`flex-1 bg-white relative p-5 sm:p-6 min-h-[460px] flex flex-col justify-between overflow-auto select-none transition-colors ${
          dragOverSlotKey === 'root' ? 'bg-sky-50/40' : ''
        }`}
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Area Susun Terbang
            </span>
            {targetSlot.parentId !== null && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sound.playClick();
                  onSelectTargetSlot({ parentId: null, branch: 'children' });
                }}
                className="text-[11px] font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 px-2.5 py-0.5 rounded-full border border-amber-300 transition cursor-pointer"
              >
                Target: di dalam blok • Klik untuk kembali ke utama
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canUndo || disabled}
              onClick={(e) => {
                e.stopPropagation();
                sound.playClick();
                onUndo();
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 shadow-2xs transition cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>

            <div className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-2xs">
              Blok: <span className="text-sky-700 font-black">{usedBlocksCount}</span>
              <span className="text-slate-400 mx-1">/</span>
              <span>Target ⭐: ≤{optimalBlocks}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 pt-2 relative">
          {blocks.length === 0 ? (
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-400 bg-white/90 border-2 border-dashed border-slate-300 rounded-xl px-4 py-3 shadow-2xs">
              <span>🚁 Klik atau seret balok dari kiri ke sini untuk menerbangkan Drone!</span>
            </div>
          ) : (
            renderBlockList(blocks, '#ffffff', null, 'children')
          )}
        </div>

        <div className="flex items-end justify-between gap-3 mt-4">
          <div className="text-[11px] text-slate-400 font-medium">
            {blocks.length > 0 && (
              <span>
                💡 Tarik blok untuk memindah urutan, memasukkannya ke kotak{' '}
                <strong className="text-slate-500">kerjakan / lainnya</strong>, atau menariknya keluar.
              </span>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setHoverInsert(null);
              setIsTrashHovered(true);
            }}
            onDragLeave={() => setIsTrashHovered(false)}
            onDrop={handleDropOnTrash}
            onClick={(e) => {
              e.stopPropagation();
              if (blocks.length > 0 && !disabled) {
                sound.playClick();
                onClearAll();
              }
            }}
            title="Seret blok ke sini untuk menghapus, atau klik untuk bersihkan semua"
            className={`shrink-0 p-2 rounded-xl transition-all duration-200 flex flex-col items-center cursor-pointer ${
              isTrashHovered
                ? 'scale-125 text-rose-500 bg-rose-50'
                : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50'
            }`}
          >
            <svg viewBox="0 0 48 56" className="w-11 h-12 fill-current">
              <g
                className="transition-transform duration-200 origin-bottom-left"
                style={{
                  transform: isTrashHovered ? 'rotate(-20deg) translateY(-4px)' : 'rotate(0deg)',
                }}
              >
                <rect x="16" y="4" width="16" height="4" rx="2" />
                <rect x="6" y="8" width="36" height="6" rx="2" />
              </g>
              <path d="M10 18h28l-2.5 32a4 4 0 0 1-4 3.6h-15a4 4 0 0 1-4-3.6L10 18z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
