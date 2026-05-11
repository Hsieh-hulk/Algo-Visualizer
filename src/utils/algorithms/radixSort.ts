import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

// 基數排序動畫實作
export const radixSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean,
  setActiveLine: Dispatch<SetStateAction<number | null>>
) => {
  let arr = [...array];
  const n = arr.length;

  setActiveLine(1);
  await sleep(speed / 4);

  // 尋找最大值以決定迴圈次數
  let maxVal = arr[0].value;
  for (let i = 1; i < n; i++) {
    if (arr[i].value > maxVal) maxVal = arr[i].value;
  }

  setActiveLine(2);
  await sleep(speed / 4);

  // 對每一個位數進行計數排序 (Counting Sort)
  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    if (!checkIsSorting()) return;

    setActiveLine(3);
    await sleep(speed / 4);

    setActiveLine(4);
    await sleep(speed / 4);

    setActiveLine(6);
    await sleep(speed / 4);

    setActiveLine(7);
    const output: ArrayElement[] = new Array(n);
    const count = new Array(10).fill(0);
    await sleep(speed / 4);
    
    setActiveLine(8);
    await sleep(speed / 4);
    // 統計每個桶子的數量
    for (let i = 0; i < n; i++) {
      if (!checkIsSorting()) return;
      arr[i].state = 'comparing';
      setArray([...arr]);
      
      setActiveLine(9);
      const digit = Math.floor(arr[i].value / exp) % 10;
      count[digit]++;
      
      arr[i].state = 'default';
    }

    setActiveLine(10);
    await sleep(speed / 4);
    // 計算實際位置
    for (let i = 1; i < 10; i++) {
      setActiveLine(11);
      count[i] += count[i - 1];
    }

    setActiveLine(12);
    await sleep(speed / 4);
    // 從後往前建立輸出陣列以保持穩定性
    for (let i = n - 1; i >= 0; i--) {
      if (!checkIsSorting()) return;
      const digit = Math.floor(arr[i].value / exp) % 10;
      
      arr[i].state = 'swapping';
      setArray([...arr]);
      await sleep(speed);
      
      setActiveLine(13);
      output[count[digit] - 1] = arr[i];
      
      setActiveLine(14);
      count[digit]--;
      
      arr[i].state = 'default';
    }

    setActiveLine(15);
    // 將排好這一個位數的結果複製回原本陣列，並展示動畫
    for (let i = 0; i < n; i++) {
      if (!checkIsSorting()) return;
      arr[i] = output[i];
      arr[i].state = 'pivot'; // 標記放入新位置
      setArray([...arr]);
      await sleep(speed / 2);
      arr[i].state = 'default';
    }

    setActiveLine(5);
    await sleep(speed / 4);
  }

  // 最後全部標記為已排序
  for (let i = 0; i < n; i++) {
    arr[i].state = 'sorted';
  }
  setArray([...arr]);
};
