import type { ArrayElement, Frame } from '../../types';

// 快速排序 - 產生歷史影格 (Tape Pattern)
export const quickSort = (initialArray: ArrayElement[]): Frame[] => {
  const frames: Frame[] = [];
  const arr = initialArray.map(item => ({ ...item }));

  // 紀錄當前影格的內部函數，支援變數傳遞
  const pushFrame = (activeLine: number | null, variables?: Record<string, string | number>, description?: string) => {
    frames.push({
      array: arr.map(item => ({ ...item })),
      activeLine,
      variables,
      description
    });
  };

  // 劃分函數，選擇基準值並將陣列分成兩半
  const partition = (low: number, high: number) => {
    pushFrame(6, { low, high }, `開始進行劃分 (Partition)。處理範圍：索引 ${low} 到 ${high}。`);

    pushFrame(7, { low, high });
    // 選擇最後一個元素作為基準值 (pivot)
    const pivot = arr[high].value;
    arr[high].state = 'pivot'; // 標記基準值
    pushFrame(null, { low, high, pivot }, `選擇最後一個元素 ${pivot} 作為基準值 (Pivot)。`);

    pushFrame(8, { low, high, pivot }, `準備開始比對，將小於 ${pivot} 的元素移到左側。`);
    let i = low - 1;

    for (let j = low; j < high; j++) {
      pushFrame(9, { low, high, pivot, i, j }, `迴圈遍歷：目前檢查索引 ${j} 的數值。`);

      // 標記當前正在比較的元素
      arr[j].state = 'comparing';
      pushFrame(null, { low, high, pivot, i, j }, `將 ${arr[j].value} 與基準值 ${pivot} 進行比較。`);

      pushFrame(10, { low, high, pivot, i, j, 'arr[j]': arr[j].value }, `判斷 ${arr[j].value} 是否小於基準值 ${pivot}。`);
      if (arr[j].value < pivot) {
        pushFrame(11, { low, high, pivot, i, j }, `因為 ${arr[j].value} < ${pivot}，增加放置較小元素的索引(i)。`);
        i++;

        pushFrame(12, { low, high, pivot, i, j }, `將較小的元素 ${arr[j].value} 交換到左側區域。`);
        // 交換元素
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;

        if (i !== j) {
          arr[i].state = 'swapping';
          arr[j].state = 'swapping';
          pushFrame(null, { low, high, pivot, i, j });
        }
      }

      // 比較結束後，恢復預設狀態（除非是 pivot）
      if (arr[j].state !== 'pivot') arr[j].state = 'default';
      if (i >= 0 && arr[i].state !== 'pivot') arr[i].state = 'default';
    }

    pushFrame(13, { low, high, pivot, i }, `迴圈結束。準備將基準值 ${pivot} 放到最後的正確位置(索引 ${i+1})。`);

    // 將基準值放到正確的位置
    const temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;

    arr[high].state = 'default';
    arr[i + 1].state = 'sorted';
    pushFrame(null, { low, high, pivot, i }, `交換完成！基準值 ${pivot} 已正確安放。`);

    pushFrame(14, { low, high, pivot, i });

    return i + 1;
  };

  // 遞迴排序函數
  const sort = (low: number, high: number) => {
    pushFrame(1, { low, high }, `進入 Quick Sort 遞迴函式。處理範圍：索引 ${low} 到 ${high}。`);

    pushFrame(2, { low, high });
    if (low >= high) {
      if (low === high && low >= 0 && low < arr.length) {
        arr[low].state = 'sorted';
        pushFrame(null, { low, high }, `範圍內只剩一個或零個元素，不需處理，標記為已排序。`);
      }
      return;
    }

    pushFrame(3, { low, high }, `範圍內有多個元素，準備進行劃分(Partition)。`);
    const pi = partition(low, high);

    pushFrame(4, { low, high, pi }, `劃分完成！現在處理左半部的遞迴排序 (索引 ${low} 到 ${pi - 1})。`);
    sort(low, pi - 1);

    pushFrame(5, { low, high, pi }, `左半部處理完畢！現在處理右半部的遞迴排序 (索引 ${pi + 1} 到 ${high})。`);
    sort(pi + 1, high);
  };

  // 開始排序
  sort(0, arr.length - 1);
  
  // 確保最後所有元素都是 sorted 狀態
  for(let i=0; i<arr.length; i++) {
      arr[i].state = 'sorted';
  }
  pushFrame(null, undefined, `快速排序完成！所有元素皆已排好序。`);

  return frames;
};
