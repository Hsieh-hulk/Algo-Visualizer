import type { ArrayElement, Frame } from '../../types';

// 氣泡排序 - 產生歷史影格 (Tape Pattern)
export const bubbleSort = (initialArray: ArrayElement[]): Frame[] => {
  const frames: Frame[] = [];
  const arr = initialArray.map(item => ({ ...item }));
  const n = arr.length;

  const pushFrame = (activeLine: number | null, variables?: Record<string, string | number>, description?: string) => {
    frames.push({
      array: arr.map(item => ({ ...item })),
      activeLine,
      variables,
      description
    });
  };

  for (let i = 0; i < n; i++) {
    pushFrame(1, { i, n }, `開始第 ${i + 1} 趟排序。此趟將會把剩餘未排序部分的最大值「浮」到最右側。`);

    for (let j = 0; j < n - i - 1; j++) {
      pushFrame(2, { i, j, n }, `內層迴圈：準備比較相鄰的兩個元素（索引 ${j} 與 ${j + 1}）。`);

      // 標記正在比較的元素
      arr[j].state = 'comparing';
      arr[j + 1].state = 'comparing';
      pushFrame(3, { i, j, 'arr[j]': arr[j].value, 'arr[j+1]': arr[j+1].value }, `比較數值 ${arr[j].value} 與 ${arr[j+1].value}，若左邊大於右邊則交換。`);

      if (arr[j].value > arr[j + 1].value) {
        // 交換元素位置
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        pushFrame(4, { i, j, temp: temp.value }, `發生交換！因為 ${arr[j+1].value} 大於 ${arr[j].value}，將它們位置互換。`);
      }

      // 恢復預設狀態
      arr[j].state = 'default';
      arr[j + 1].state = 'default';
    }
    
    // 內層迴圈結束，最後一個元素已經排序好
    arr[n - i - 1].state = 'sorted';
    pushFrame(5, { i }, `第 ${i + 1} 趟結束，目前最大數值 ${arr[n - i - 1].value} 已就定位。`);
  }

  // 確保最後所有元素都是 sorted 狀態
  for (let i = 0; i < n; i++) {
    arr[i].state = 'sorted';
  }
  pushFrame(null, undefined, `排序完成！陣列已完全排序。`);

  return frames;
};
