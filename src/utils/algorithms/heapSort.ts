import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

// 堆積排序動畫實作
export const heapSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean,
  setActiveLine: Dispatch<SetStateAction<number | null>>
) => {
  const arr = [...array];
  const n = arr.length;

  // 調整為最大堆積 (Max Heap)
  const heapify = async (n: number, i: number) => {
    if (!checkIsSorting()) return;
    
    setActiveLine(6);
    await sleep(speed / 4);

    setActiveLine(7);
    let largest = i;
    await sleep(speed / 4);

    setActiveLine(8);
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    await sleep(speed / 4);

    setActiveLine(9);
    await sleep(speed / 4);
    if (left < n) {
      arr[left].state = 'comparing';
      arr[largest].state = 'comparing';
      setArray([...arr]);
      await sleep(speed / 2);
      if (arr[left].value > arr[largest].value) {
        setActiveLine(10);
        largest = left;
        await sleep(speed / 4);
      }
      arr[left].state = 'default';
      arr[largest].state = 'default';
    }

    setActiveLine(11);
    await sleep(speed / 4);
    if (right < n) {
      arr[right].state = 'comparing';
      arr[largest].state = 'comparing';
      setArray([...arr]);
      await sleep(speed / 2);
      if (arr[right].value > arr[largest].value) {
        setActiveLine(12);
        largest = right;
        await sleep(speed / 4);
      }
      arr[right].state = 'default';
      arr[largest].state = 'default';
    }

    setActiveLine(13);
    await sleep(speed / 4);
    if (largest !== i) {
      setActiveLine(14);
      arr[i].state = 'swapping';
      arr[largest].state = 'swapping';
      setArray([...arr]);
      await sleep(speed);

      const temp = arr[i];
      arr[i] = arr[largest];
      arr[largest] = temp;

      arr[i].state = 'default';
      arr[largest].state = 'default';
      setArray([...arr]);

      setActiveLine(15);
      await sleep(speed / 4);
      await heapify(n, largest);
    }
  };

  setActiveLine(1);
  await sleep(speed / 4);

  setActiveLine(2);
  // 建立最大堆積
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    if (!checkIsSorting()) return;
    await heapify(n, i);
  }

  // 逐一取出最大值並放入陣列尾端
  for (let i = n - 1; i > 0; i--) {
    if (!checkIsSorting()) return;

    setActiveLine(3);
    await sleep(speed / 4);

    setActiveLine(4);
    arr[0].state = 'swapping';
    arr[i].state = 'swapping';
    setArray([...arr]);
    await sleep(speed);

    const temp = arr[0];
    arr[0] = arr[i];
    arr[i] = temp;

    arr[i].state = 'sorted';
    arr[0].state = 'default';
    setArray([...arr]);
    await sleep(speed);

    setActiveLine(5);
    await heapify(i, 0);
  }

  // 將最後一個元素標記為已排序
  if (n > 0) arr[0].state = 'sorted';
  setArray([...arr]);
};
