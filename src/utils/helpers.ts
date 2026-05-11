import type { ArrayElement } from '../types';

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
  return Array.from({ length: size }, (_, i) => ({
    value: getRandomInt(10, 100),
    id: `id-${i}-${Date.now()}-${Math.random()}`,
    state: 'default',
  }));
};
