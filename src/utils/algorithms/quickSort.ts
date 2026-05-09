import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

export const quickSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean
) => {
  const arr = [...array];

  const partition = async (low: number, high: number) => {
    const pivot = arr[high].value;
    arr[high].state = 'pivot';
    setArray([...arr]);
    await sleep(speed);

    let i = low - 1;

    for (let j = low; j < high; j++) {
      if (!checkIsSorting()) return -1;

      arr[j].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      if (arr[j].value < pivot) {
        i++;
        // 交換
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
        setArray([...arr]);
        await sleep(speed);
      }
      
      if (i !== j) {
          arr[j].state = 'default';
      }
    }

    if (!checkIsSorting()) return -1;
    
    // 交換 pivot
    const temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    arr[i + 1].state = 'sorted'; // pivot 已經在正確位置
    
    // 清理狀態
    for (let k = low; k <= high; k++) {
      if (k !== i + 1 && arr[k].state !== 'sorted') {
        arr[k].state = 'default';
      }
    }
    setArray([...arr]);
    await sleep(speed);

    return i + 1;
  };

  const sort = async (low: number, high: number) => {
    if (!checkIsSorting()) return;
    if (low < high) {
      const pi = await partition(low, high);
      if (pi === -1) return;
      await sort(low, pi - 1);
      await sort(pi + 1, high);
    } else if (low === high) {
      arr[low].state = 'sorted';
      setArray([...arr]);
    }
  };

  await sort(0, arr.length - 1);
  
  // 確保全部標記為 sorted
  if (checkIsSorting()) {
      for(let i=0; i<arr.length; i++) {
          arr[i].state = 'sorted';
      }
      setArray([...arr]);
  }
};
