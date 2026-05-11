import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

// 希爾排序動畫實作
export const shellSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean,
  setActiveLine: Dispatch<SetStateAction<number | null>>
) => {
  const arr = [...array];
  const n = arr.length;

  setActiveLine(1);
  await sleep(speed / 4);

  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    setActiveLine(2);
    await sleep(speed / 4);

    for (let i = gap; i < n; i++) {
      if (!checkIsSorting()) return;

      setActiveLine(3);
      await sleep(speed / 4);

      setActiveLine(4);
      let j = i;

      // 標記目前正在比較的元素
      arr[j].state = 'pivot';
      setArray([...arr]);
      await sleep(speed);

      while (j >= gap && arr[j - gap].value > arr[j].value) {
        if (!checkIsSorting()) return;

        setActiveLine(5);
        arr[j - gap].state = 'comparing';
        arr[j].state = 'comparing';
        setArray([...arr]);
        await sleep(speed);

        setActiveLine(6);
        // 交換
        const temp = arr[j];
        arr[j] = arr[j - gap];
        arr[j - gap] = temp;

        // 更新狀態，原本被關注的元素移到了 j - gap，而較大的元素移到了 j
        arr[j].state = 'default';
        arr[j - gap].state = 'pivot';
        setArray([...arr]);
        await sleep(speed);
        
        setActiveLine(7);
        j -= gap;
        await sleep(speed / 4);
      }

      arr[j].state = 'swapping';
      setArray([...arr]);
      await sleep(speed);
      
      // 恢復狀態
      arr[j].state = 'default';
      for(let k=0; k<=i; k++) {
        if (arr[k].state === 'pivot' || arr[k].state === 'swapping' || arr[k].state === 'comparing') {
           arr[k].state = 'default';
        }
      }
      setArray([...arr]);
    }
    
    setActiveLine(8);
    await sleep(speed / 4);
  }

  // 排序完成，全標為sorted
  for (let i = 0; i < n; i++) {
    arr[i].state = 'sorted';
  }
  setArray([...arr]);
};
