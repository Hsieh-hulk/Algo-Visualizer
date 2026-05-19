import type { ArrayElement, Frame } from '../../types';

// 基數排序 - 產生歷史影格 (Tape Pattern)
export const radixSort = (initialArray: ArrayElement[]): Frame[] => {
  const frames: Frame[] = [];
  const arr = initialArray.map(item => ({ ...item }));
  const n = arr.length;

  // 紀錄當前影格的內部函數，支援變數傳遞
  const pushFrame = (activeLine: number | null, variables?: Record<string, string | number>) => {
    frames.push({
      array: arr.map(item => ({ ...item })),
      activeLine,
      variables
    });
  };

  pushFrame(1, { n });

  // 找出陣列中的最大值，決定要排序的位數
  let maxVal = arr[0].value;
  for (let i = 1; i < n; i++) {
    if (arr[i].value > maxVal) maxVal = arr[i].value;
  }

  pushFrame(2, { maxVal, n });

  // 從個位數開始，對每個位數進行計數排序
  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    pushFrame(3, { exp, maxVal, n });

    pushFrame(4, { exp, maxVal, n });

    pushFrame(6, { exp, maxVal, n });

    pushFrame(7, { exp, maxVal, n });
    const output: ArrayElement[] = new Array(n);
    const count = new Array(10).fill(0);
    
    pushFrame(8, { exp, maxVal, n });
    // 計算每個位數出現的次數
    for (let i = 0; i < n; i++) {
      arr[i].state = 'comparing';
      pushFrame(null, { exp, i, n });
      
      pushFrame(9, { exp, i, n, 'arr[i]': arr[i].value });
      const digit = Math.floor(arr[i].value / exp) % 10;
      count[digit]++;
      
      arr[i].state = 'default';
    }

    pushFrame(10, { exp, n });
    // 計算前綴和，決定元素的實際位置
    for (let i = 1; i < 10; i++) {
      pushFrame(11, { exp, n, i });
      count[i] += count[i - 1];
    }

    pushFrame(12, { exp, n });
    // 由後往前遍歷原陣列，將元素放入 output
    for (let i = n - 1; i >= 0; i--) {
      const digit = Math.floor(arr[i].value / exp) % 10;
      
      arr[i].state = 'swapping';
      pushFrame(null, { exp, i, n, digit });
      
      pushFrame(13, { exp, i, n, digit });
      output[count[digit] - 1] = { ...arr[i] }; // 確保複製元素
      
      pushFrame(14, { exp, i, n, digit });
      count[digit]--;
      
      arr[i].state = 'default';
    }

    pushFrame(15, { exp, n });
    // 將 output 複製回原陣列
    for (let i = 0; i < n; i++) {
      arr[i] = { ...output[i] };
      arr[i].state = 'pivot'; // 短暫高亮
      pushFrame(null, { exp, i, n });
      arr[i].state = 'default';
    }

    pushFrame(5, { exp, n });
  }

  // 確保最後所有元素都是 sorted 狀態
  for (let i = 0; i < n; i++) {
    arr[i].state = 'sorted';
  }
  pushFrame(null);

  return frames;
};
