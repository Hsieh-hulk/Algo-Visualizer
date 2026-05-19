import type { ArrayElement, Frame } from '../../types';

// 希爾排序 - 產生歷史影格 (Tape Pattern)
export const shellSort = (initialArray: ArrayElement[]): Frame[] => {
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

  // 最外層迴圈：控制間距 (gap)
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    pushFrame(2, { gap, n });

    // 中間迴圈：對每個子陣列進行插入排序
    for (let i = gap; i < n; i++) {
      pushFrame(3, { gap, i, n });

      pushFrame(4, { gap, i, n });
      let j = i;

      // 標記目前正在比較的元素
      arr[j].state = 'pivot';
      pushFrame(null, { gap, i, j, n });

      // 內層迴圈：將元素往前移動 gap 的距離到正確位置
      while (j >= gap && arr[j - gap].value > arr[j].value) {
        pushFrame(5, { gap, i, j, n, 'arr[j-gap]': arr[j - gap].value, 'arr[j]': arr[j].value });
        arr[j - gap].state = 'comparing';
        arr[j].state = 'comparing';
        pushFrame(null, { gap, i, j, n });

        pushFrame(6, { gap, i, j, n });
        // 交換
        const temp = arr[j];
        arr[j] = arr[j - gap];
        arr[j - gap] = temp;

        // 更新狀態，原本被關注的元素移到了 j - gap，而較大的元素移到了 j
        arr[j].state = 'default';
        arr[j - gap].state = 'pivot';
        pushFrame(null, { gap, i, j, n });
        
        pushFrame(7, { gap, i, j, n });
        j -= gap;
      }

      arr[j].state = 'swapping'; // 標記為確定位置
      pushFrame(null, { gap, i, j, n });
      
      // 恢復狀態
      arr[j].state = 'default';
      for(let k=0; k<=i; k++) {
        if (arr[k].state === 'pivot' || arr[k].state === 'swapping' || arr[k].state === 'comparing') {
           arr[k].state = 'default';
        }
      }
      pushFrame(null, { gap, i, n });
    }
    
    pushFrame(8, { gap, n });
  }

  // 排序完成，全標為sorted
  for (let i = 0; i < n; i++) {
    arr[i].state = 'sorted';
  }
  pushFrame(null);

  return frames;
};
