'use client';

import React, { useState, useEffect, useRef } from 'react';
import { BlockItem, PathDirection, ToolboxEntry, TurnDirection } from '@/types/game';
import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  Repeat,
  GitBranch,
  ChevronUp,
  ChevronDown,
  Undo2,
  GripVertical,
} from 'lucide-react';
import { sound } from '@/lib/audio';

export interface TargetSlot {
  parentId: string | null; // null = root workspace
  branch: 'children' | 'elseChildren';
  index?: number;
}

interface CodePanelProps {
  blocks: BlockItem[];
  activeBlockId: string | null;
  targetSlot: TargetSlot;
  onSelectTargetSlot: (slot: TargetSlot) => void;
  onDropNewBlock: (entry: ToolboxEntry, slot: TargetSlot) => void;
  onRelocateBlock: (draggedId: string, slot: TargetSlot) => void;
  onUpdateBlock: (
    blockId: string,
    updates: { turnDir?: TurnDirection; pathDir?: PathDirection }
  ) => void;
  onMoveBlock: (blockId: string, direction: 'up' | 'down') => void;
  onRemoveBlock: (blockId: string) => void;
  onClearAll: () => void;
  onUndo: () => void;
  canUndo: boolean;
  disabled: boolean;
  usedBlocksCount: number;
  remainingBlocks: number;
  maxBlocks: number;
  optimalBlocks: number;
}

export const CodePanel: React.FC<CodePanelProps> = ({
  blocks,
  activeBlockId,
  targetSlot,
  onSelectTargetSlot,
  onDropNewBlock,
  onRelocateBlock,
  onUpdateBlock,
  onMoveBlock,
  onRemoveBlock,
  onClearAll,
  onUndo,
  canUndo,
  disabled,
  usedBlocksCount,
  remainingBlocks,
  maxBlocks,
  optimalBlocks,
}) => {
  const [isTrashHovered, setIsTrashHovered] = useState(false);
  const [dragOverSlotKey, setDragOverSlotKey] = useState<string | null>(null);
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [hoverInsert, setHoverInsert] = useState<{
    blockId: string;
    position: 'before' | 'after';
  } | null>(null);

  const blockRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Always clear drag indicators whenever any drag operation ends anywhere
  useEffect(() => {
    const clearAllDragStates = () => {
      setDraggingBlockId(null);
      setHoverInsert(null);
      setDragOverSlotKey(null);
      setIsTrashHovered(false);
    };
    window.addEventListener('dragend', clearAllDragStates);
    window.addEventListener('drop', clearAllDragStates);
    return () => {
      window.removeEventListener('dragend', clearAllDragStates);
      window.removeEventListener('drop', clearAllDragStates);
    };
  }, []);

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
    e.dataTransfer.setData('application/blockly-existing', blockId);
    e.dataTransfer.effectAllowed = 'move';

    if (useWrapperImage && blockRefs.current[blockId]) {
      e.dataTransfer.setDragImage(blockRefs.current[blockId]!, 24, 16);
    }

    // Defer state update slightly so drag ghost captures full opacity
    requestAnimationFrame(() => {
      setDraggingBlockId(blockId);
    });
  };

  const clearDragVisuals = () => {
    setDraggingBlockId(null);
    setDragOverSlotKey(null);
    setHoverInsert(null);
    setIsTrashHovered(false);
  };

  const handleDropOnSlot = (e: React.DragEvent, slot: TargetSlot) => {
    e.preventDefault();
    e.stopPropagation();
    clearDragVisuals();
    if (disabled) return;

    const existingId = e.dataTransfer.getData('application/blockly-existing');
    if (existingId) {
      if (existingId === slot.parentId) return;
      sound.playClick();
      onRelocateBlock(existingId, slot);
      return;
    }

    const rawNew = e.dataTransfer.getData('application/blockly-new');
    if (rawNew) {
      try {
        const entry = JSON.parse(rawNew) as ToolboxEntry;
        sound.playClick();
        onDropNewBlock(entry, slot);
      } catch {
        // ignore invalid json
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

    const existingId = e.dataTransfer.getData('application/blockly-existing');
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
            title="Geser ke atas"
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
            title="Geser ke bawah"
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
          title="Hapus blok"
          className="px-1.5 py-0.5 hover:bg-rose-500/80 rounded text-xs font-bold leading-none transition cursor-pointer"
        >
          ×
        </button>
      </div>
    );
  };

  const renderBlockList = (
    list: BlockItem[],
    parentBgColor: string,
    parentId: string | null,
    branch: 'children' | 'elseChildren'
  ) => {
    return (
      <div className="flex flex-col items-start">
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

          // 1. MOVE_FORWARD (Leaf Block)
          if (block.type === 'MOVE_FORWARD') {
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
                  <div className="w-full min-w-[160px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}

                <div
                  draggable={!disabled}
                  onDragStart={(e) => handleDragStartExisting(e, block.id)}
                  onDragEnd={clearDragVisuals}
                  onClick={(e) => e.stopPropagation()}
                  title="Tarik untuk memindahkan posisi blok"
                  className={`group relative inline-flex items-center gap-1.5 bg-gradient-to-b from-violet-500 to-purple-600 text-white font-semibold text-sm px-2.5 py-2 rounded-lg border border-purple-800 shadow-xs select-none transition-all ${
                    idx > 0 ? '-mt-[1px]' : ''
                  } ${highlightClass} ${
                    disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div
                    className="absolute -top-[4px] left-4 w-4 h-[4px] rounded-b-xs"
                    style={{ backgroundColor: idx === 0 ? parentBgColor : '#9333ea' }}
                  />
                  <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-purple-600 border-b border-x border-purple-800 rounded-b-xs z-10" />

                  <GripVertical className="w-3.5 h-3.5 text-purple-200/80 shrink-0" />
                  <ArrowUp className="w-4 h-4 text-purple-100 shrink-0" />
                  <span>bergerak maju</span>

                  {renderBlockActions(block.id, idx, list.length)}
                </div>

                {showInsertAfter && (
                  <div className="w-full min-w-[160px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}
              </div>
            );
          }

          // 2. TURN (Leaf Block)
          if (block.type === 'TURN') {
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
                  <div className="w-full min-w-[170px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}

                <div
                  draggable={!disabled}
                  onDragStart={(e) => handleDragStartExisting(e, block.id)}
                  onDragEnd={clearDragVisuals}
                  onClick={(e) => e.stopPropagation()}
                  title="Tarik untuk memindahkan posisi blok"
                  className={`group relative inline-flex items-center gap-1.5 bg-gradient-to-b from-violet-500 to-purple-600 text-white font-semibold text-sm px-2.5 py-1.5 rounded-lg border border-purple-800 shadow-xs select-none transition-all ${
                    idx > 0 ? '-mt-[1px]' : ''
                  } ${highlightClass} ${
                    disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div
                    className="absolute -top-[4px] left-4 w-4 h-[4px] rounded-b-xs"
                    style={{ backgroundColor: idx === 0 ? parentBgColor : '#9333ea' }}
                  />
                  <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-purple-600 border-b border-x border-purple-800 rounded-b-xs z-10" />

                  <GripVertical className="w-3.5 h-3.5 text-purple-200/80 shrink-0" />
                  {block.turnDir === 'RIGHT' ? (
                    <CornerUpRight className="w-4 h-4 text-purple-100 shrink-0" />
                  ) : (
                    <CornerUpLeft className="w-4 h-4 text-purple-100 shrink-0" />
                  )}
                  <span>belok</span>
                  <select
                    disabled={disabled}
                    value={block.turnDir || 'LEFT'}
                    onMouseDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      sound.playClick();
                      onUpdateBlock(block.id, {
                        turnDir: e.target.value as TurnDirection,
                      });
                    }}
                    className="bg-purple-200/95 text-slate-900 font-bold text-xs px-2 py-0.5 rounded-md border border-purple-800/50 focus:outline-none cursor-pointer"
                  >
                    <option value="LEFT">kiri ↺</option>
                    <option value="RIGHT">kanan ↻</option>
                  </select>

                  {renderBlockActions(block.id, idx, list.length)}
                </div>

                {showInsertAfter && (
                  <div className="w-full min-w-[170px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}
              </div>
            );
          }

          // 3. REPEAT_UNTIL_GOAL (Container C-Block: Header = drag/before, Middle = inside, Bottom = after)
          if (block.type === 'REPEAT_UNTIL_GOAL') {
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
                  className={`group relative bg-gradient-to-b from-emerald-500 to-green-600 text-white font-semibold text-sm rounded-lg border border-emerald-800 shadow-xs select-none transition-all ${
                    idx > 0 ? '-mt-[1px]' : ''
                  } ${highlightClass}`}
                >
                  <div
                    className="absolute -top-[4px] left-4 w-4 h-[4px] rounded-b-xs"
                    style={{ backgroundColor: idx === 0 ? parentBgColor : '#16a34a' }}
                  />

                  {/* Draggable Header Bar (Dropping on header inserts BEFORE this C-block) */}
                  <div
                    draggable={!disabled}
                    onDragStart={(e) => handleDragStartExisting(e, block.id, true)}
                    onDragEnd={clearDragVisuals}
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'before')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'before')}
                    title="Tarik bagian atas ini untuk memindahkan blok ulangi"
                    className={`px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                      disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="w-3.5 h-3.5 text-emerald-200/80 shrink-0" />
                      <Repeat className="w-4 h-4 text-emerald-100 shrink-0" />
                      <span>ulangi sampai</span>
                      <span className="text-sm leading-none">📍</span>
                    </div>
                    {renderBlockActions(block.id, idx, list.length)}
                  </div>

                  {/* Entire Middle Row accepts drops INSIDE children */}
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
                      className="px-2.5 py-2 text-xs flex items-start text-emerald-50 cursor-pointer"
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
                          : 'border-emerald-800'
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
                          {/* Spacious bottom drop strip inside non-empty loop */}
                          <div
                            className={`w-full mt-1.5 py-1 px-2 rounded border border-dashed text-[10px] transition ${
                              isDragOver
                                ? 'border-amber-400 bg-amber-100/70 text-amber-900 font-bold'
                                : 'border-slate-200 text-slate-400'
                            }`}
                          >
                            + Tarik / klik untuk tambah di dalam ulangi
                          </div>
                        </>
                      ) : (
                        <div className="text-[11px] text-slate-400 italic px-1.5 py-1.5">
                          {isDragOver
                            ? '📥 Lepas di sini untuk memasukkan blok!'
                            : isSlotSelected
                            ? '✨ Target aktif: klik/tarik blok ke sini!'
                            : 'Tarik blok ke sini atau klik'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Clamp (Dropping here inserts AFTER this C-block) */}
                  <div
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'after')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'after')}
                    className="h-4 bg-green-600 rounded-b-lg"
                  />
                </div>

                {showInsertAfter && (
                  <div className="w-full min-w-[220px] h-1.5 bg-amber-400 rounded-full my-0.5 shadow-[0_0_8px_#f59e0b] z-30 pointer-events-none" />
                )}
              </div>
            );
          }

          // 4. IF_PATH (Container C-Block)
          if (block.type === 'IF_PATH') {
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
                  className={`group relative bg-gradient-to-b from-sky-500 to-blue-600 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-xs select-none transition-all ${
                    idx > 0 ? '-mt-[1px]' : ''
                  } ${highlightClass}`}
                >
                  <div
                    className="absolute -top-[4px] left-4 w-4 h-[4px] rounded-b-xs"
                    style={{ backgroundColor: idx === 0 ? parentBgColor : '#2563eb' }}
                  />
                  <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-blue-600 border-b border-x border-blue-800 rounded-b-xs z-10" />

                  <div
                    draggable={!disabled}
                    onDragStart={(e) => handleDragStartExisting(e, block.id, true)}
                    onDragEnd={clearDragVisuals}
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'before')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'before')}
                    title="Tarik bagian atas ini untuk memindahkan blok jika"
                    className={`px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                      disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <GripVertical className="w-3.5 h-3.5 text-sky-200/80 shrink-0" />
                      <GitBranch className="w-4 h-4 text-sky-100 shrink-0" />
                      <span>jika jalan</span>
                      <select
                        disabled={disabled}
                        value={block.pathDir || 'LEFT'}
                        onMouseDown={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          sound.playClick();
                          onUpdateBlock(block.id, {
                            pathDir: e.target.value as PathDirection,
                          });
                        }}
                        className="bg-sky-200/95 text-slate-900 font-bold text-xs px-1.5 py-0.5 rounded-md border border-blue-800/50 focus:outline-none cursor-pointer"
                      >
                        <option value="AHEAD">ke depan</option>
                        <option value="LEFT">ke kiri ↺</option>
                        <option value="RIGHT">ke kanan ↻</option>
                      </select>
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
                            ? '📥 Lepas di sini untuk memasukkan blok!'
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

          // 5. IF_ELSE_PATH (Double Container C-Block)
          if (block.type === 'IF_ELSE_PATH') {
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
                  className={`group relative bg-gradient-to-b from-sky-500 to-blue-600 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-xs select-none transition-all ${
                    idx > 0 ? '-mt-[1px]' : ''
                  } ${highlightClass}`}
                >
                  <div
                    className="absolute -top-[4px] left-4 w-4 h-[4px] rounded-b-xs"
                    style={{ backgroundColor: idx === 0 ? parentBgColor : '#2563eb' }}
                  />
                  <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-blue-600 border-b border-x border-blue-800 rounded-b-xs z-10" />

                  <div
                    draggable={!disabled}
                    onDragStart={(e) => handleDragStartExisting(e, block.id, true)}
                    onDragEnd={clearDragVisuals}
                    onDragOver={(e) => handleEdgeDragOver(e, block.id, 'before')}
                    onDrop={(e) => handlePositionDrop(e, parentId, branch, idx, 'before')}
                    title="Tarik bagian atas ini untuk memindahkan blok jika-lainnya"
                    className={`px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                      disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <GripVertical className="w-3.5 h-3.5 text-sky-200/80 shrink-0" />
                      <GitBranch className="w-4 h-4 text-sky-100 shrink-0" />
                      <span>jika jalan</span>
                      <select
                        disabled={disabled}
                        value={block.pathDir || 'AHEAD'}
                        onMouseDown={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          sound.playClick();
                          onUpdateBlock(block.id, {
                            pathDir: e.target.value as PathDirection,
                          });
                        }}
                        className="bg-sky-200/95 text-slate-900 font-bold text-xs px-1.5 py-0.5 rounded-md border border-blue-800/50 focus:outline-none cursor-pointer"
                      >
                        <option value="AHEAD">ke depan</option>
                        <option value="LEFT">ke kiri ↺</option>
                        <option value="RIGHT">ke kanan ↻</option>
                      </select>
                    </div>

                    {renderBlockActions(block.id, idx, list.length)}
                  </div>

                  {/* Slot 1: kerjakan */}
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

                  {/* Slot 2: lainnya */}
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
      className="flex-1 bg-white relative p-5 sm:p-6 min-h-[460px] flex flex-col justify-between overflow-auto select-none"
      style={{
        backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Workspace Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-slate-100">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Area Susun Algoritma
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
            title="Batalkan perubahan terakhir (Undo)"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none shadow-2xs transition cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Batal</span>
          </button>

          {Number.isFinite(maxBlocks) ? (
            <div className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-2xs">
              Sisa Blok:{' '}
              <span
                className={`font-black ${
                  remainingBlocks === 0 ? 'text-rose-600' : 'text-violet-700'
                }`}
              >
                {remainingBlocks}
              </span>
            </div>
          ) : (
            <div className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-2xs">
              Blok: <span className="text-violet-700 font-black">{usedBlocksCount}</span>
              <span className="text-slate-400 mx-1">/</span>
              <span>Target ⭐: ≤{optimalBlocks}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Stacked Blocks Area */}
      <div className="flex-1 pt-2 relative">
        {blocks.length === 0 ? (
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-400 bg-white/90 border-2 border-dashed border-slate-300 rounded-xl px-4 py-3 shadow-2xs">
            <span>🤖 Klik atau tarik blok perintah dari kiri ke sini...</span>
          </div>
        ) : (
          renderBlockList(blocks, '#ffffff', null, 'children')
        )}
      </div>

      {/* Bottom Footer + Trash Can */}
      <div className="flex items-end justify-between gap-3 mt-4">
        <div className="text-[11px] text-slate-400 font-medium">
          {blocks.length > 0 && (
            <span>
              💡 Tarik blok untuk memindah urutan, memasukkannya ke kotak putih{' '}
              <strong className="text-slate-500">kerjakan</strong>, atau menariknya keluar ke kanvas titik-titik.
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
          title={
            blocks.length > 0
              ? 'Tarik blok ke sini untuk menghapus, atau klik untuk bersihkan semua'
              : 'Tempat Sampah'
          }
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
  );
};
