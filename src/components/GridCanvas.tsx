import { useState } from 'react';
import type { GridNode } from '../types';

interface GridCanvasProps {
  grid: GridNode[][];
  setGrid: (grid: GridNode[][]) => void;
  isSorting: boolean; // 為了兼容之前的命名，這裡其實代表 isPlaying
  framesLength: number;
}

export const GridCanvas = ({ grid, setGrid, isSorting, framesLength }: GridCanvasProps) => {
  const [isMousePressed, setIsMousePressed] = useState(false);
  const [dragType, setDragType] = useState<'wall' | 'empty' | 'start' | 'end' | null>(null);

  if (!grid || grid.length === 0) return null;

  const handleMouseDown = (row: number, col: number) => {
    if (isSorting || framesLength > 0) return;
    const node = grid[row][col];
    setIsMousePressed(true);

    if (node.type === 'start') {
      setDragType('start');
    } else if (node.type === 'end') {
      setDragType('end');
    } else {
      const newType = node.type === 'wall' ? 'empty' : 'wall';
      setDragType(newType);
      updateGrid(row, col, newType);
    }
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (!isMousePressed || isSorting || framesLength > 0 || !dragType) return;

    if (dragType === 'start' || dragType === 'end') {
      const targetNode = grid[row][col];
      // 確保目標不是牆或其他特殊點
      if (targetNode.type !== 'empty' && targetNode.type !== 'visited' && targetNode.type !== 'exploring') return;

      const newGrid = [...grid];
      // 清除舊的 start/end
      for (let r = 0; r < newGrid.length; r++) {
        for (let c = 0; c < newGrid[0].length; c++) {
          if (newGrid[r][c].type === dragType) {
            newGrid[r] = [...newGrid[r]];
            newGrid[r][c] = { ...newGrid[r][c], type: 'empty' };
          }
        }
      }
      // 設定新的 start/end
      newGrid[row] = [...newGrid[row]];
      newGrid[row][col] = { ...newGrid[row][col], type: dragType };
      setGrid(newGrid);
    } else {
      const targetNode = grid[row][col];
      if (targetNode.type !== 'start' && targetNode.type !== 'end') {
        updateGrid(row, col, dragType);
      }
    }
  };

  const handleMouseUp = () => {
    setIsMousePressed(false);
    setDragType(null);
  };

  const updateGrid = (row: number, col: number, type: 'wall' | 'empty') => {
    const newGrid = [...grid];
    newGrid[row] = [...newGrid[row]];
    newGrid[row][col] = { ...newGrid[row][col], type };
    setGrid(newGrid);
  };

  return (
    <div
      className="flex-1 min-h-0 w-full bg-black/40 rounded-2xl border border-white/5 p-4 flex flex-col overflow-hidden relative shadow-inner select-none"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* 網格容器 */}
      <div className="flex-1 w-full relative z-10 p-2 overflow-hidden">
        <div
          className="absolute inset-2 grid gap-px bg-white/20 border border-white/20"
          style={{
            gridTemplateRows: `repeat(${grid.length}, minmax(0, 1fr))`,
            gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`
          }}
        >
          {grid.map((row, rIdx) =>
            row.map((node, cIdx) => (
              <div
                key={node.id}
                onMouseDown={() => handleMouseDown(rIdx, cIdx)}
                onMouseEnter={() => handleMouseEnter(rIdx, cIdx)}
                className={`
                  transition-colors duration-150 cursor-crosshair w-full h-full
                  ${node.type === 'empty' ? 'bg-panel/50 hover:bg-white/10' : ''}
                  ${node.type === 'wall' ? 'bg-textMain' : ''}
                  ${node.type === 'start' ? 'bg-primary shadow-[0_0_10px_rgba(var(--color-primary),1)] z-10 scale-110' : ''}
                  ${node.type === 'end' ? 'bg-secondary shadow-[0_0_10px_rgba(var(--color-secondary),1)] z-10 scale-110' : ''}
                  ${node.type === 'visited' ? 'bg-cyan-500/70' : ''}
                  ${node.type === 'exploring' ? 'bg-yellow-400/90' : ''}
                  ${node.type === 'path' ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,1)] z-10 scale-110' : ''}
                `}
              />
            ))
          )}
        </div>
      </div>

      {/* 操作提示 */}
      <div className="mt-4 flex flex-wrap gap-4 justify-center text-xs text-textMain/60 z-10">
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-panel/50 border border-white/20"></div> 空白</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-textMain"></div> 牆壁 (可拖曳塗抹)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary"></div> 起點 (可拖曳)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-secondary"></div> 終點 (可拖曳)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-cyan-500/70"></div> 已走訪</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-yellow-400"></div> 最短路徑</div>
      </div>
    </div>
  );
};
