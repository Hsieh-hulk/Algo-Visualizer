import type { ArrayElement, Frame } from '../../types';

// 堆積排序 - 產生歷史影格 (Tape Pattern)
export const heapSort = (initialArray: ArrayElement[]): Frame[] => {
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

  // 調整為最大堆積 (Max Heap)
  const heapify = (n: number, i: number) => {
    pushFrame(6, { n, i });

    pushFrame(7, { n, i });
    let largest = i; // 初始化最大值為根節點

    pushFrame(8, { n, i, largest });
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    pushFrame(9, { n, i, largest, left, right });
    if (left < n) {
      // 標記左子節點與目前最大節點進行比較
      arr[left].state = 'comparing';
      arr[largest].state = 'comparing';
      pushFrame(null, { n, i, largest, left, right, 'arr[left]': arr[left].value, 'arr[largest]': arr[largest].value });
      
      if (arr[left].value > arr[largest].value) {
        pushFrame(10, { n, i, largest: left, left, right });
        largest = left;
      }
      // 恢復預設狀態
      arr[left].state = 'default';
      arr[largest].state = 'default';
    }

    pushFrame(11, { n, i, largest, left, right });
    if (right < n) {
      // 標記右子節點與目前最大節點進行比較
      arr[right].state = 'comparing';
      arr[largest].state = 'comparing';
      pushFrame(null, { n, i, largest, left, right, 'arr[right]': arr[right].value, 'arr[largest]': arr[largest].value });
      
      if (arr[right].value > arr[largest].value) {
        pushFrame(12, { n, i, largest: right, left, right });
        largest = right;
      }
      // 恢復預設狀態
      arr[right].state = 'default';
      arr[largest].state = 'default';
    }

    pushFrame(13, { n, i, largest });
    if (largest !== i) {
      pushFrame(14, { n, i, largest });
      
      // 準備交換根節點與最大節點
      arr[i].state = 'swapping';
      arr[largest].state = 'swapping';
      pushFrame(null, { n, i, largest });

      // 交換元素
      const temp = arr[i];
      arr[i] = arr[largest];
      arr[largest] = temp;

      // 交換完成，恢復預設狀態
      arr[i].state = 'default';
      arr[largest].state = 'default';
      pushFrame(null, { n, i, largest });

      pushFrame(15, { n, i, largest });
      // 遞迴調整受影響的子樹
      heapify(n, largest);
    }
  };

  pushFrame(1, { n });

  pushFrame(2, { n });
  // 從最後一個非葉子節點開始建立最大堆積
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i);
  }

  // 逐一取出最大值並放入陣列尾端
  for (let i = n - 1; i > 0; i--) {
    pushFrame(3, { i, n });

    pushFrame(4, { i, n });
    
    // 將目前根節點（最大值）與未排序區間的最後一個元素交換
    arr[0].state = 'swapping';
    arr[i].state = 'swapping';
    pushFrame(null, { i, n });

    const temp = arr[0];
    arr[0] = arr[i];
    arr[i] = temp;

    // 交換後，最大的元素已到正確位置，標記為已排序
    arr[i].state = 'sorted';
    arr[0].state = 'default';
    pushFrame(null, { i, n });

    pushFrame(5, { i, n });
    // 重新調整剩餘元素為最大堆積
    heapify(i, 0);
  }

  // 將最後一個元素標記為已排序
  if (n > 0) arr[0].state = 'sorted';
  pushFrame(null);

  return frames;
};
