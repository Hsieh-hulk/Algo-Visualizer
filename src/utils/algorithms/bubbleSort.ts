import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

// 氣泡排序動畫實作
export const bubbleSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean,
  setActiveLine: Dispatch<SetStateAction<number | null>>
) => {
  const arr = [...array];
  const n = arr.length;

  for (let i = 0; i < n; i++) {
    setActiveLine(1);
    await sleep(speed / 4);

    for (let j = 0; j < n - i - 1; j++) {
      if (!checkIsSorting()) return;

      setActiveLine(2);
      await sleep(speed / 4);

      setActiveLine(3);
      // 標記正在比較的元素
      arr[j].state = 'comparing';
      arr[j + 1].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      if (arr[j].value > arr[j + 1].value) {
        setActiveLine(4);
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
    
    setActiveLine(5);
    // 內層迴圈結束，最後一個元素已經排序好
    arr[n - i - 1].state = 'sorted';
    setArray([...arr]);
    await sleep(speed / 4);
  }
};
