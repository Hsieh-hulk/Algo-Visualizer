import React, { useState, useRef, useEffect } from 'react';
import { Activity, HardDrive, Info } from 'lucide-react';
import type { GridNode, NodeType, AlgorithmType } from '../types';

interface GridCanvasProps {
  grid: GridNode[][];
  setGrid: (grid: GridNode[][]) => void;
  isSorting: boolean; // 為了兼容之前的命名，這裡其實代表 isPlaying
  framesLength: number;
  algorithm: AlgorithmType;
}

// 圖論尋路演算法複雜度、描述與生活應用的對照資料
const complexities: Partial<Record<AlgorithmType, { time: string; space: string; desc: string; app: string }>> = {
  'BFS': { 
    time: 'O(V + E)', 
    space: 'O(V)', 
    desc: '廣度優先搜尋，像水波一樣向外擴散，保證在無權圖中找到最短路徑。',
    app: '社交網路 (Facebook/LinkedIn) 二度人脈搜尋、網路爬蟲抓取。' 
  },
  'DFS': { 
    time: 'O(V + E)', 
    space: 'O(V)', 
    desc: '深度優先搜尋，沿著一條路徑深入到底，找不到才回溯。不保證最短路徑。',
    app: '迷宮路徑生成演算法、編譯器的程式碼相依性分析、棋類遊戲電腦模擬。' 
  },
  'Dijkstra': { 
    time: 'O(E log V)', 
    space: 'O(V)', 
    desc: '找出單點到所有其他節點的最短路徑，適用於有非負權重的圖。',
    app: '地圖導航軟體 (Google Maps) 路線規劃、電腦網路的 OSPF 路由協定。' 
  },
  'A*': { 
    time: 'O(E)', 
    space: 'O(V)', 
    desc: '結合貪婪最佳優先搜尋與 Dijkstra，利用啟發式函數(Heuristic)大幅減少搜尋空間。',
    app: '戰略遊戲 (英雄聯盟 LOL、星海爭霸) 角色點擊尋路、掃地機器人自主避障。' 
  },
};

// 直接操作 DOM 修改特定格子的 CSS class，藉此在滑鼠塗抹牆壁時達到 0 延遲
const setDOMCellType = (element: HTMLElement, newType: NodeType) => {
  // 移除可能存在的各狀態樣式，確保樣式乾淨
  element.classList.remove(
    'bg-panel/50', 'hover:bg-white/10',
    'bg-textMain',
    'bg-primary', 'shadow-neon-primary', 'z-10', 'scale-110',
    'bg-secondary', 'shadow-neon-secondary',
    'bg-neonPurple',
    'bg-primary/30',
    'bg-yellow-400', 'shadow-[0_0_10px_#fefe33]'
  );

  // 根據新型態加上對應的 class
  if (newType === 'empty') {
    element.classList.add('bg-panel/50', 'hover:bg-white/10');
  } else if (newType === 'wall') {
    element.classList.add('bg-textMain');
  } else if (newType === 'start') {
    element.classList.add('bg-primary', 'shadow-neon-primary', 'z-10', 'scale-110');
  } else if (newType === 'end') {
    element.classList.add('bg-secondary', 'shadow-neon-secondary', 'z-10', 'scale-110');
  } else if (newType === 'visited') {
    element.classList.add('bg-neonPurple');
  } else if (newType === 'exploring') {
    element.classList.add('bg-primary/30');
  } else if (newType === 'path') {
    element.classList.add('bg-yellow-400', 'shadow-[0_0_10px_#fefe33]', 'z-10', 'scale-110');
  }
};

// 使用 React.memo 包裝的單一網格節點元件
// 只有在 NodeType (type 屬性) 改變時才會重繪，這將極大地提升大陣列的渲染效能
const GridNodeCell = React.memo(({ row, col, type }: { row: number; col: number; type: NodeType }) => {
  return (
    <div
      data-row={row}
      data-col={col}
      className={`
        transition-colors duration-150 cursor-crosshair w-full h-full touch-none select-none
        ${type === 'empty' ? 'bg-panel/50 hover:bg-white/10' : ''}
        ${type === 'wall' ? 'bg-textMain' : ''}
        ${type === 'start' ? 'bg-primary shadow-neon-primary z-10 scale-110' : ''}
        ${type === 'end' ? 'bg-secondary shadow-neon-secondary z-10 scale-110' : ''}
        ${type === 'visited' ? 'bg-neonPurple' : ''}
        ${type === 'exploring' ? 'bg-primary/30' : ''}
        ${type === 'path' ? 'bg-yellow-400 shadow-[0_0_10px_#fefe33] z-10 scale-110' : ''}
      `}
    />
  );
});

GridNodeCell.displayName = 'GridNodeCell';

export const GridCanvas = ({ grid, setGrid, isSorting, framesLength, algorithm }: GridCanvasProps) => {
  const [isMousePressed, setIsMousePressed] = useState(false);
  const [dragType, setDragType] = useState<'wall' | 'empty' | 'start' | 'end' | null>(null);

  // 用於同步追蹤最新 React grid 狀態的 Ref，避免閉包快取舊狀態
  const gridStateRef = useRef<GridNode[][]>(grid);
  useEffect(() => {
    gridStateRef.current = grid;
  }, [grid]);

  // 本次拖曳塗抹牆壁過程中的臨時修改對象，用於滑鼠放開時一次性同步到 React 狀態
  const localGridRef = useRef<GridNode[][] | null>(null);
  const hasEditedRef = useRef(false);

  // === 處理行動端觸控事件以防止預設滾動並支援拖曳塗抹 ===
  // 建立事件處理器的 Ref，每次 render 時同步最新閉包，確保監聽器呼叫時讀取到最新的 state 與 props
  const handleMouseDownRef = useRef(handleMouseDown);
  const handleMouseEnterRef = useRef(handleMouseEnter);
  const handleMouseUpRef = useRef(handleMouseUp);

  useEffect(() => {
    handleMouseDownRef.current = handleMouseDown;
    handleMouseEnterRef.current = handleMouseEnter;
    handleMouseUpRef.current = handleMouseUp;
  }); // 無依賴項，每次 render 後同步更新

  // 用於綁定觸控事件的 DOM Ref
  const gridRef = useRef<HTMLDivElement>(null);
  // 快取上一次觸控的節點座標，避免在同一個格子內高頻率重複觸發 handleMouseEnter
  const lastTouchCellRef = useRef<{ row: number; col: number } | null>(null);

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    // 處理觸控開始
    const handleTouchStart = (e: TouchEvent) => {
      // 若正在播放演算法或有播放影格，不允許編輯
      if (isSorting || framesLength > 0) return;

      // 阻止移動端預設行為（例如頁面滾動與縮放），徹底解決網頁大小與位置跑版
      if (e.cancelable) {
        e.preventDefault();
      }

      const touch = e.touches[0];
      // 根據座標獲取對應的 DOM 節點
      const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement;
      if (!target) return;

      const rowAttr = target.getAttribute('data-row');
      const colAttr = target.getAttribute('data-col');
      if (rowAttr !== null && colAttr !== null) {
        const row = parseInt(rowAttr, 10);
        const col = parseInt(colAttr, 10);
        lastTouchCellRef.current = { row, col };
        handleMouseDownRef.current(row, col, target);
      }
    };

    // 處理觸控移動
    const handleTouchMove = (e: TouchEvent) => {
      if (isSorting || framesLength > 0) return;

      // 阻止拖曳時頁面產生滾動與視窗拉扯
      if (e.cancelable) {
        e.preventDefault();
      }

      const touch = e.touches[0];
      const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement;
      if (!target) return;

      const rowAttr = target.getAttribute('data-row');
      const colAttr = target.getAttribute('data-col');
      if (rowAttr !== null && colAttr !== null) {
        const row = parseInt(rowAttr, 10);
        const col = parseInt(colAttr, 10);

        // 如果仍在同一個格子上，跳過重複調用以提升效能
        if (
          lastTouchCellRef.current &&
          lastTouchCellRef.current.row === row &&
          lastTouchCellRef.current.col === col
        ) {
          return;
        }

        lastTouchCellRef.current = { row, col };
        handleMouseEnterRef.current(row, col, target);
      }
    };

    // 處理觸控結束
    const handleTouchEnd = (e: TouchEvent) => {
      if (isSorting || framesLength > 0) return;

      if (e.cancelable) {
        e.preventDefault();
      }

      lastTouchCellRef.current = null;
      handleMouseUpRef.current();
    };

    // 綁定原生觸控事件，設定 passive: false 以允許呼叫 preventDefault() 來阻止頁面滾動與縮放
    gridEl.addEventListener('touchstart', handleTouchStart, { passive: false });
    gridEl.addEventListener('touchmove', handleTouchMove, { passive: false });
    gridEl.addEventListener('touchend', handleTouchEnd, { passive: false });
    gridEl.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    return () => {
      gridEl.removeEventListener('touchstart', handleTouchStart);
      gridEl.removeEventListener('touchmove', handleTouchMove);
      gridEl.removeEventListener('touchend', handleTouchEnd);
      gridEl.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [isSorting, framesLength]); // 依賴 isSorting 與 framesLength 以在播放狀態變更時更新

  if (!grid || grid.length === 0) return null;

  function handleMouseDown(row: number, col: number, targetElement: HTMLElement) {
    if (isSorting || framesLength > 0) return;
    const node = gridStateRef.current[row][col];
    setIsMousePressed(true);
    hasEditedRef.current = false;

    // 複製一份 grid 到 localGridRef 供拖曳過程使用
    localGridRef.current = gridStateRef.current.map(r => [...r]);

    if (node.type === 'start') {
      setDragType('start');
    } else if (node.type === 'end') {
      setDragType('end');
    } else {
      const newType = node.type === 'wall' ? 'empty' : 'wall';
      setDragType(newType);
      
      // 直接操作 DOM 修改外觀，達成 0 延遲響應
      setDOMCellType(targetElement, newType);

      // 同步到 localGrid
      if (localGridRef.current) {
        localGridRef.current[row] = [...localGridRef.current[row]];
        localGridRef.current[row][col] = { ...localGridRef.current[row][col], type: newType };
      }
      hasEditedRef.current = true;
    }
  }

  function handleMouseEnter(row: number, col: number, targetElement: HTMLElement) {
    if (!isMousePressed || isSorting || framesLength > 0 || !dragType) return;

    if (dragType === 'start' || dragType === 'end') {
      // 拖曳起訖點涉及清除原位置與防呆，由於動作單一且頻率低，使用原本 React state 同步流程
      const targetNode = gridStateRef.current[row][col];
      if (targetNode.type !== 'empty' && targetNode.type !== 'visited' && targetNode.type !== 'exploring') return;

      const newGrid = gridStateRef.current.map(r => [...r]);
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
      const targetNode = gridStateRef.current[row][col];
      if (targetNode.type !== 'start' && targetNode.type !== 'end') {
        if (targetNode.type === dragType) return; // 狀態一致則不重複更新

        // 直接更新 DOM
        setDOMCellType(targetElement, dragType);

        // 同步到 localGrid 副本
        if (localGridRef.current) {
          localGridRef.current[row] = [...localGridRef.current[row]];
          localGridRef.current[row][col] = { ...localGridRef.current[row][col], type: dragType };
        }
        hasEditedRef.current = true;
      }
    }
  }

  function handleMouseUp() {
    setIsMousePressed(false);
    setDragType(null);
    
    // 滑鼠放開時，一次性將塗抹的牆壁狀態 Commit 回 React state，避開高頻 React render 卡頓
    if (hasEditedRef.current && localGridRef.current) {
      setGrid(localGridRef.current);
    }
    localGridRef.current = null;
    hasEditedRef.current = false;
  }

  // 事件委派：處理父層容器的 MouseDown 事件
  const handleParentMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const rowAttr = target.getAttribute('data-row');
    const colAttr = target.getAttribute('data-col');
    if (rowAttr !== null && colAttr !== null) {
      const row = parseInt(rowAttr, 10);
      const col = parseInt(colAttr, 10);
      handleMouseDown(row, col, target);
    }
  };

  // 事件委派：處理父層容器的 MouseOver 事件 (適用於塗抹牆壁與拖曳起訖點)
  const handleParentMouseOver = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const rowAttr = target.getAttribute('data-row');
    const colAttr = target.getAttribute('data-col');
    if (rowAttr !== null && colAttr !== null) {
      const row = parseInt(rowAttr, 10);
      const col = parseInt(colAttr, 10);
      handleMouseEnter(row, col, target);
    }
  };

  return (
    <div
      className="flex-1 min-h-0 w-full bg-black/40 rounded-2xl border border-white/5 p-4 flex flex-col overflow-hidden relative shadow-inner select-none"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* 複雜度標示 (Header) */}
      <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 z-20 relative mb-4">
        <h2 className="text-textMain/50 text-sm font-bold uppercase tracking-widest m-0 flex items-center gap-2 group relative cursor-help">
          {algorithm}
          <Info className="w-4 h-4 text-textMain/40 group-hover:text-primary transition-colors" />
          
          {/* 懸浮詳細資訊框 (Tooltip)：顯示演算法描述與生活實際應用 */}
          <div className="absolute left-0 top-full mt-2 w-72 p-3.5 bg-panel/95 backdrop-blur-md border border-white/10 rounded-lg text-xs text-textMain/90 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 normal-case tracking-normal font-normal flex flex-col gap-2">
            <p className="leading-relaxed">{complexities[algorithm]?.desc}</p>
            {complexities[algorithm]?.app && (
              <div className="border-t border-white/10 pt-2 mt-1">
                <span className="text-primary font-bold">生活應用：</span>
                <span className="text-textMain/80">{complexities[algorithm]?.app}</span>
              </div>
            )}
          </div>
        </h2>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-textMain/80 text-xs">
            <Activity className="w-4 h-4 text-primary" />
            <span>時間：</span>
            <span className="font-mono font-bold text-primary tracking-wide text-sm">{complexities[algorithm]?.time}</span>
          </div>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-2 text-textMain/80 text-xs">
            <HardDrive className="w-4 h-4 text-secondary" />
            <span>空間：</span>
            <span className="font-mono font-bold text-secondary tracking-wide text-sm">{complexities[algorithm]?.space}</span>
          </div>
        </div>
      </div>

      {/* 網格容器 */}
      <div className="flex-1 w-full relative z-10 p-2 overflow-hidden touch-none select-none">
        <div
          ref={gridRef}
          className="absolute inset-2 grid gap-px bg-white/20 border border-white/20 touch-none select-none"
          style={{
            gridTemplateRows: `repeat(${grid.length}, minmax(0, 1fr))`,
            gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`
          }}
          onMouseDown={handleParentMouseDown}
          onMouseOver={handleParentMouseOver}
        >
          {grid.map((row) =>
            row.map((node) => (
              <GridNodeCell
                key={node.id}
                row={node.row}
                col={node.col}
                type={node.type}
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
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-neonPurple border border-neonPurple"></div> 已走訪</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-yellow-400"></div> 最短路徑</div>
      </div>
    </div>
  );
};
