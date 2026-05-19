import type { ArrayElement, ArrayMode, GridNode, GridMode } from '../types';

export const visualizerControls = {
  isPaused: false,
  isSorting: false,
  speed: 50,
  stepTrigger: false,
};

let skipCounter = 0;

// 延遲函數，用於控制動畫速度，支援暫停功能與動態跳幀（合併渲染）
export const sleep = async (ms: number) => {
  // 效能優化：如果延遲極小 (<= 10ms) 且未暫停，啟動跳幀機制
  if (ms <= 10 && !visualizerControls.isPaused && !visualizerControls.stepTrigger) {
    skipCounter++;
    // 延遲越小，合併的步數越多
    const skipFrames = ms <= 2 ? 15 : ms <= 5 ? 5 : 2;
    
    if (skipCounter % skipFrames !== 0) {
      // 提早 resolve，不產生宏任務(Macro-task)
      // 這樣可以讓 React 把這段期間內高頻的 setState 合併為一次渲染
      return;
    }
  }

  // 如果沒有暫停，才執行正常的動畫延遲
  if (!visualizerControls.isPaused) {
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
  }
  
  // 若處於暫停狀態且仍在排序中，則持續等待
  while (visualizerControls.isPaused && visualizerControls.isSorting) {
    if (visualizerControls.stepTrigger) {
      visualizerControls.stepTrigger = false;
      break; // 單步執行：打破暫停迴圈一次，然後下次進來時會繼續被暫停
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
};

// 產生隨機整數
export const getRandomInt = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// 產生隨機陣列
export const generateRandomArray = (size: number): ArrayElement[] => {
  return generateArray(size, 'Random');
};

// 根據指定模式產生陣列
export const generateArray = (size: number, mode: ArrayMode = 'Random', allowDuplicates: boolean = true): ArrayElement[] => {
  let values: number[] = [];
  
  if (mode === 'Random') {
    if (allowDuplicates) {
      for (let i = 0; i < size; i++) values.push(getRandomInt(1, 100));
    } else {
      // 產生不重複數值 (從 1~100 取 size 個)
      const pool = Array.from({ length: 100 }, (_, i) => i + 1);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      values = pool.slice(0, size);
    }
  } else if (mode === 'Reversed') {
    const step = 99 / Math.max(1, size - 1);
    for (let i = 0; i < size; i++) values.push(Math.round(100 - i * step));
  } else if (mode === 'Nearly Sorted') {
    const step = 99 / Math.max(1, size - 1);
    for (let i = 0; i < size; i++) values.push(Math.round(1 + i * step));
    // 隨機交換幾個元素製造微小混亂
    const swaps = Math.max(1, Math.floor(size * 0.1));
    for (let i = 0; i < swaps; i++) {
      const idx1 = getRandomInt(0, size - 1);
      const idx2 = getRandomInt(0, size - 1);
      const temp = values[idx1];
      values[idx1] = values[idx2];
      values[idx2] = temp;
    }
  } else if (mode === 'Few Unique') {
    const uniques = [20, 50, 80];
    for (let i = 0; i < size; i++) {
      values.push(uniques[getRandomInt(0, uniques.length - 1)]);
    }
  }

  // 若不允許重複，確保 Reversed 與 Nearly Sorted 也不會有小數點進位導致的重複
  if (!allowDuplicates && mode !== 'Random' && mode !== 'Few Unique') {
    const uniqueSet = new Set(values);
    if (uniqueSet.size < size) {
      const pool = Array.from({ length: 100 }, (_, i) => i + 1).filter(n => !uniqueSet.has(n));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      let arr = Array.from(uniqueSet);
      while (arr.length < size && pool.length > 0) {
        arr.push(pool.pop()!);
      }
      
      if (mode === 'Reversed') {
        arr.sort((a, b) => b - a);
      } else if (mode === 'Nearly Sorted') {
        arr.sort((a, b) => a - b);
        const swaps = Math.max(1, Math.floor(size * 0.1));
        for (let i = 0; i < swaps; i++) {
          const idx1 = getRandomInt(0, size - 1);
          const idx2 = getRandomInt(0, size - 1);
          const temp = arr[idx1];
          arr[idx1] = arr[idx2];
          arr[idx2] = temp;
        }
      }
      values = arr;
    }
  }

  return values.map((val, i) => ({
    value: val,
    id: `id-${i}-${Date.now()}-${Math.random()}`,
    state: 'default',
  }));
};

export const GRID_ROWS = 20;
export const GRID_COLS = 40;
export const DEFAULT_START = { row: 9, col: 5 };
export const DEFAULT_END = { row: 9, col: 34 };

// 產生初始網格
export const generateGrid = (mode: GridMode = 'Empty'): GridNode[][] => {
  const grid: GridNode[][] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    const currentRow: GridNode[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      let type: GridNode['type'] = 'empty';
      
      if (row === DEFAULT_START.row && col === DEFAULT_START.col) {
        type = 'start';
      } else if (row === DEFAULT_END.row && col === DEFAULT_END.col) {
        type = 'end';
      } else if (mode === 'Random Walls' && Math.random() < 0.3) {
        type = 'wall';
      }
      
      // 可以後續擴充遞迴迷宮演算法
      
      currentRow.push({
        row,
        col,
        type,
        id: `grid-${row}-${col}`
      });
    }
    grid.push(currentRow);
  }
  return grid;
};
