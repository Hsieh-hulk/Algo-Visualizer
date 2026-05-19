import type { ArrayElement, Frame } from '../../types';

// 插入排序 - 產生歷史影格 (Tape Pattern)
export const insertionSort = (initialArray: ArrayElement[]): Frame[] => {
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
  arr[0].state = 'sorted';
  pushFrame(null, { n });

  // 外層迴圈，從第二個元素開始插入
  for (let i = 1; i < n; i++) {
    pushFrame(2, { i, n });

    pushFrame(3, { i, n });
    let j = i;
    // 標記目前要插入的元素
    arr[j].state = 'comparing';
    pushFrame(null, { i, j, n });

    // 內層迴圈，將元素往前移動到正確位置
    while (j > 0 && arr[j - 1].value > arr[j].value) {
      pushFrame(4, { i, j, n, 'arr[j-1]': arr[j - 1].value, 'arr[j]': arr[j].value });

      pushFrame(5, { i, j, n });
      // 交換
      const temp = arr[j];
      arr[j] = arr[j - 1];
      arr[j - 1] = temp;

      // 更新狀態以顯示動畫
      arr[j].state = 'sorted';
      arr[j - 1].state = 'comparing';
      pushFrame(null, { i, j, n });

      pushFrame(6, { i, j, n });
      j--;
    }

    pushFrame(7, { i, j, n });
    // 插入完成，將該元素標記為已排序
    arr[j].state = 'sorted';
    pushFrame(null, { i, j, n });
  }

  // 確保最後所有元素都是 sorted 狀態
  for (let i = 0; i < n; i++) {
    arr[i].state = 'sorted';
  }
  pushFrame(null);

  return frames;
};
