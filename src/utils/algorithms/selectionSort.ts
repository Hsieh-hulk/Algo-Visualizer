import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

// 選擇排序動畫實作
export const selectionSort = async (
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

    setActiveLine(2);
    let minIdx = i;
    arr[i].state = 'pivot'; // 將當前位置標記為基準點
    setArray([...arr]);
    await sleep(speed);

    for (let j = i + 1; j < n; j++) {
      if (!checkIsSorting()) return;

      setActiveLine(3);
      await sleep(speed / 4);

      setActiveLine(4);
      arr[j].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      if (arr[j].value < arr[minIdx].value) {
        setActiveLine(5);
        if (minIdx !== i) {
          arr[minIdx].state = 'default'; // 恢復前一個最小值的狀態
        }
        minIdx = j;
        arr[minIdx].state = 'swapping'; // 標記新的最小值
      } else {
        arr[j].state = 'default'; // 恢復目前比較完的狀態
      }
      setArray([...arr]);
      await sleep(speed / 2);
    }

    if (!checkIsSorting()) return;

    setActiveLine(6);
    await sleep(speed / 4);

    if (minIdx !== i) {
      setActiveLine(7);
      // 交換
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;
    }

    setActiveLine(8);
    // 恢復並標記為已排序
    arr[minIdx].state = 'default';
    arr[i].state = 'sorted';
    setArray([...arr]);
    await sleep(speed);
  }
};
