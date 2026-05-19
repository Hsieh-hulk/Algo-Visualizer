import type { ArrayElement, Frame } from '../../types';

// 選擇排序 - 產生歷史影格 (Tape Pattern)
export const selectionSort = (initialArray: ArrayElement[]): Frame[] => {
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

  // 外層迴圈，遍歷每個需要排序的位置
  for (let i = 0; i < n; i++) {
    pushFrame(1, { i, n }, `開始第 ${i + 1} 輪選擇。目前準備尋找第 ${i + 1} 小的元素。`);

    pushFrame(2, { i, n });
    let minIdx = i;
    arr[i].state = 'pivot'; // 將當前位置標記為基準點
    pushFrame(null, { i, minIdx, n }, `假設目前索引 ${i} 的數值 ${arr[i].value} 是剩餘未排序部分的最小值。`);

    // 內層迴圈，尋找尚未排序部分中的最小值
    for (let j = i + 1; j < n; j++) {
      pushFrame(3, { i, j, minIdx, n }, `掃描未排序區域。目前檢查索引 ${j} 的數值。`);

      pushFrame(4, { i, j, minIdx, n });
      arr[j].state = 'comparing'; // 標記正在比較的元素
      pushFrame(null, { i, j, minIdx, n }, `將目前找到的最小值 ${arr[minIdx].value} 與 ${arr[j].value} 進行比較。`);

      if (arr[j].value < arr[minIdx].value) {
        pushFrame(5, { i, j, minIdx, 'arr[j]': arr[j].value, 'arr[minIdx]': arr[minIdx].value }, `發現更小的值！${arr[j].value} 小於 ${arr[minIdx].value}，更新最小值的索引為 ${j}。`);
        if (minIdx !== i) {
          arr[minIdx].state = 'default'; // 恢復前一個最小值的狀態
        }
        minIdx = j;
        arr[minIdx].state = 'swapping'; // 標記新的最小值
      } else {
        arr[j].state = 'default'; // 恢復目前比較完的狀態
      }
      pushFrame(null, { i, j, minIdx });
    }

    pushFrame(6, { i, minIdx }, `內層掃描結束。找到未排序部分的最小值為 ${arr[minIdx].value} (位於索引 ${minIdx})。`);

    if (minIdx !== i) {
      pushFrame(7, { i, minIdx }, `將找到的最小值 ${arr[minIdx].value} 與本輪起點的值 ${arr[i].value} 交換。`);
      // 交換目前位置與找到的最小值
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;
    }

    pushFrame(8, { i, minIdx });
    // 恢復並標記為已排序
    arr[minIdx].state = 'default';
    arr[i].state = 'sorted';
    pushFrame(null, { i, minIdx }, `第 ${i + 1} 輪結束，數值 ${arr[i].value} 已放置在正確的排序位置。`);
  }

  // 確保最後所有元素都是 sorted 狀態
  for (let i = 0; i < n; i++) {
    arr[i].state = 'sorted';
  }
  pushFrame(null, undefined, `選擇排序完成！所有元素皆已排好序。`);

  return frames;
};
