import type { ArrayElement, Frame } from '../../types';

// 二分搜尋 - 產生歷史影格 (Tape Pattern)
// 注意：此演算法要求陣列必須先排序好
// target: 要搜尋的目標值
export const binarySearch = (initialArray: ArrayElement[], target: number): Frame[] => {
  const frames: Frame[] = [];
  
// 由於二分搜尋必須在排序過的陣列上執行，我們在 useVisualizer 處理了自動排序動畫
  // 這裡只使用解構賦值複製陣列，避免修改到原始陣列
  const arr = [...initialArray].map(item => ({ ...item, state: 'default' as import('../../types').ElementState }));
  const n = arr.length;

  const pushFrame = (activeLine: number | null, variables?: Record<string, string | number>, description?: string) => {
    frames.push({
      array: arr.map(item => ({ ...item })),
      activeLine,
      variables,
      description
    });
  };

  // 1. 進入函式
  pushFrame(1, { target, n }, `開始二分搜尋。目標尋找數值：${target}。`);

  // 2. 初始化 low 與 high (對應 pseudoCode step 2)
  let low = 0;
  let high = n - 1;
  pushFrame(2, { low, high, target }, `初始化搜尋範圍：從索引 ${low} 到 ${high}。`);

  while (low <= high) {
    // 3. 檢查迴圈條件 (對應 pseudoCode step 3)
    // 更新狀態：顯示目前搜尋範圍
    for (let i = 0; i < n; i++) {
      if (i < low || i > high) {
        arr[i].state = 'default'; // 範圍外變暗
      } else {
        arr[i].state = 'comparing'; // 範圍內高亮
      }
    }
    pushFrame(3, { low, high, target }, `目前搜尋範圍：索引 ${low} 到 ${high}。`);

    // 計算中間點
    const mid = Math.floor((low + high) / 2);
    
    // 高亮中間點 (pivot)
    arr[mid].state = 'pivot';
    // 這裡推一個 null frame 用於顯示 mid 被選中的過渡
    pushFrame(null, { low, high, mid, target }, `計算出中間點(mid) 為索引 ${mid}。`);

    // 4. 檢查是否找到目標 (對應 pseudoCode step 4)
    pushFrame(4, { low, high, mid, 'arr[mid]': arr[mid].value, target }, `檢查中間點數值 ${arr[mid].value} 是否等於目標 ${target}。`);

    if (arr[mid].value === target) {
      // 成功找到目標！
      for (let i = 0; i < n; i++) {
        if (i !== mid) arr[i].state = 'default';
      }
      arr[mid].state = 'pivot';
      pushFrame(4, { mid, result: arr[mid].value }, `找到目標！目標位於索引 ${mid}。`); // 停在找到的那一行
      return frames;
    } else if (arr[mid].value < target) {
      // 5. 目標在右半部 (對應 pseudoCode step 5)
      pushFrame(5, { low, high, mid, 'arr[mid]': arr[mid].value, target }, `因為 ${arr[mid].value} 小於目標 ${target}，目標必在右半部。更新左邊界(low)為 ${mid + 1}。`);
      
      // 更新 low 之前，先將左半部（包含 mid）標記為排除狀態
      for (let i = low; i <= mid; i++) arr[i].state = 'default';
      low = mid + 1;
    } else {
      // 6. 目標在左半部 (對應 pseudoCode step 6)
      pushFrame(6, { low, high, mid, 'arr[mid]': arr[mid].value, target }, `因為 ${arr[mid].value} 大於目標 ${target}，目標必在左半部。更新右邊界(high)為 ${mid - 1}。`);
      
      // 更新 high 之前，先將右半部（包含 mid）標記為排除狀態
      for (let i = mid; i <= high; i++) arr[i].state = 'default';
      high = mid - 1;
    }
  }

  // 7. 搜尋結束，未找到 (對應 pseudoCode step 7)
  for (let i = 0; i < n; i++) arr[i].state = 'default';
  pushFrame(7, { target, result: 'NOT FOUND' }, `搜尋範圍已耗盡，無法在陣列中找到目標 ${target}。`);

  return frames;
};

