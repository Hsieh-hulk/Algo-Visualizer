import type { ArrayElement, Frame } from '../../types';

// 線性搜尋 - 產生歷史影格 (Tape Pattern)
// target: 要搜尋的目標值
export const linearSearch = (initialArray: ArrayElement[], target: number): Frame[] => {
  const frames: Frame[] = [];
  const arr = initialArray.map(item => ({ ...item }));
  const n = arr.length;

  // 將陣列排為 default 初始狀態
  const pushFrame = (activeLine: number | null, variables?: Record<string, string | number>, description?: string) => {
    frames.push({
      array: arr.map(item => ({ ...item })),
      activeLine,
      variables,
      description
    });
  };

  pushFrame(1, { target, n }, `開始線性搜尋。目標尋找數值：${target}。`);

  for (let i = 0; i < n; i++) {
    pushFrame(2, { i, n, target }, `目前掃描到索引 ${i}。`);

    // 標記正在比較的元素
    arr[i].state = 'comparing';
    pushFrame(3, { i, 'arr[i]': arr[i].value, target }, `檢查索引 ${i} 的數值 ${arr[i].value} 是否等於目標 ${target}。`);

    if (arr[i].value === target) {
      // 找到目標，標記為 pivot（高亮）表示找到
      arr[i].state = 'pivot';
      pushFrame(4, { i, result: arr[i].value }, `找到目標！目標位於索引 ${i}。`);
      return frames;
    }

    // 未找到，恢復狀態
    arr[i].state = 'sorted'; // 已掃描過的用 sorted 顏色標示
    pushFrame(null, { i, target }, `數值不符，繼續檢查下一個元素。`);
  }

  // 搜尋失敗 - 全部變暗
  pushFrame(5, { target, result: 'NOT FOUND' }, `已掃描完所有元素，無法找到目標 ${target}。`);

  return frames;
};
