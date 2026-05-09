import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

// 氣泡排序動畫實作
export const bubbleSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean
) => {
  const arr = [...array];
  const n = arr.length;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (!checkIsSorting()) return; // 若中斷則停止

      // 標記正在比較的元素
      arr[j].state = 'comparing';
      arr[j + 1].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      if (arr[j].value > arr[j + 1].value) {
        // 交換元素位置
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        setArray([...arr]);
        await sleep(speed);
      }

      // 恢復預設狀態
      arr[j].state = 'default';
      arr[j + 1].state = 'default';
    }
    // 內層迴圈結束，最後一個元素已經排序好
    arr[n - i - 1].state = 'sorted';
    setArray([...arr]);
  }
};
