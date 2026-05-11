import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

// 插入排序動畫實作
export const insertionSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean,
  setActiveLine: Dispatch<SetStateAction<number | null>>
) => {
  const arr = [...array];
  const n = arr.length;

  setActiveLine(1);
  arr[0].state = 'sorted';
  setArray([...arr]);
  await sleep(speed / 4);

  for (let i = 1; i < n; i++) {
    if (!checkIsSorting()) return;

    setActiveLine(2);
    await sleep(speed / 4);

    setActiveLine(3);
    let j = i;
    // 標記目前要插入的元素
    arr[j].state = 'comparing';
    setArray([...arr]);
    await sleep(speed);

    while (j > 0 && arr[j - 1].value > arr[j].value) {
      if (!checkIsSorting()) return;

      setActiveLine(4);
      await sleep(speed / 4);

      setActiveLine(5);
      // 交換
      const temp = arr[j];
      arr[j] = arr[j - 1];
      arr[j - 1] = temp;

      // 更新狀態以顯示動畫
      arr[j].state = 'sorted';
      arr[j - 1].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      setActiveLine(6);
      j--;
      await sleep(speed / 4);
    }

    setActiveLine(7);
    // 插入完成，將該元素標記為已排序
    arr[j].state = 'sorted';
    setArray([...arr]);
    await sleep(speed / 4);
  }
};
