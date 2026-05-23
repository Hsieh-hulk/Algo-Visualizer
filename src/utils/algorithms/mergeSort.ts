import type { ArrayElement, Frame } from '../../types';

// 合併排序 - 產生歷史影格 (Tape Pattern)
export const mergeSort = (initialArray: ArrayElement[]): Frame[] => {
  const frames: Frame[] = [];
  const arr = initialArray.map(item => ({ ...item }));

  // 紀錄當前影格的內部函數
  const pushFrame = (activeLine: number | null) => {
    frames.push({
      array: arr.map(item => ({ ...item })),
      activeLine
    });
  };

  // 合併兩個已排序的子陣列
  const merge = (left: number, mid: number, right: number) => {
    pushFrame(7);

    pushFrame(8);
    // 計算左右陣列長度
    const n1 = mid - left + 1;
    const n2 = right - mid;

    // 複製資料到臨時陣列
    const L = arr.slice(left, mid + 1).map(item => ({ ...item }));
    const R = arr.slice(mid + 1, right + 1).map(item => ({ ...item }));

    // i, j 為左右子陣列索引，k 為合併後陣列索引
    let i = 0, j = 0, k = left;

    while (i < n1 && j < n2) {
      pushFrame(9);

      // 標記正在比較的元素
      arr[left + i].state = 'comparing';
      arr[mid + 1 + j].state = 'comparing';
      pushFrame(null);

      pushFrame(10);

      // 先記住原本比較的位置，等等要復原
      const compareIdx1 = left + i;
      const compareIdx2 = mid + 1 + j;

      if (L[i].value <= R[j].value) {
        pushFrame(11);
        arr[k] = { ...L[i] };
        i++;
      } else {
        pushFrame(12);
        pushFrame(13);
        arr[k] = { ...R[j] };
        j++;
      }
      
      // 復原原本比較位置的狀態 (如果不小心被覆蓋了也沒關係，因為 k 是寫入新位置)
      if (arr[compareIdx1]) arr[compareIdx1].state = 'default';
      if (arr[compareIdx2]) arr[compareIdx2].state = 'default';

      arr[k].state = 'sorted';
      pushFrame(null);
      k++;
    }

    pushFrame(14);

    // 複製左邊剩餘元素
    while (i < n1) {
      arr[k] = { ...L[i] };
      arr[k].state = 'sorted';
      pushFrame(null);
      i++;
      k++;
    }

    // 紀錄複製右邊剩餘元素前的影格，對應虛擬碼的行號
    pushFrame(15);
    // 複製右邊剩餘元素
    while (j < n2) {
      arr[k] = { ...R[j] };
      arr[k].state = 'sorted';
      pushFrame(null);
      j++;
      k++;
    }
  };

  // 遞迴排序函數
  const sort = (left: number, right: number) => {
    pushFrame(1);

    pushFrame(2);
    if (left >= right) return;

    pushFrame(3);
    // 計算中間點
    const mid = left + Math.floor((right - left) / 2);

    pushFrame(4);
    sort(left, mid);

    pushFrame(5);
    sort(mid + 1, right);

    pushFrame(6);
    merge(left, mid, right);
  };

  sort(0, arr.length - 1);
  
  for(let i=0; i<arr.length; i++) {
      arr[i].state = 'sorted';
  }
  pushFrame(null);

  return frames;
};
