import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

export const mergeSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean
) => {
  const arr = [...array];

  const merge = async (left: number, mid: number, right: number) => {
    const n1 = mid - left + 1;
    const n2 = right - mid;

    const L = arr.slice(left, mid + 1);
    const R = arr.slice(mid + 1, right + 1);

    let i = 0, j = 0, k = left;

    while (i < n1 && j < n2) {
      if (!checkIsSorting()) return;

      arr[left + i].state = 'comparing';
      arr[mid + 1 + j].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      if (L[i].value <= R[j].value) {
        arr[k] = L[i];
        i++;
      } else {
        arr[k] = R[j];
        j++;
      }
      arr[k].state = 'sorted';
      setArray([...arr]);
      await sleep(speed);
      k++;
    }

    while (i < n1) {
      if (!checkIsSorting()) return;
      arr[k] = L[i];
      arr[k].state = 'sorted';
      setArray([...arr]);
      await sleep(speed);
      i++;
      k++;
    }

    while (j < n2) {
      if (!checkIsSorting()) return;
      arr[k] = R[j];
      arr[k].state = 'sorted';
      setArray([...arr]);
      await sleep(speed);
      j++;
      k++;
    }
  };

  const sort = async (left: number, right: number) => {
    if (!checkIsSorting()) return;
    if (left >= right) return;

    const mid = left + Math.floor((right - left) / 2);
    await sort(left, mid);
    await sort(mid + 1, right);
    await merge(left, mid, right);
  };

  await sort(0, arr.length - 1);
  
  if (checkIsSorting()) {
      for(let i=0; i<arr.length; i++) {
          arr[i].state = 'sorted';
      }
      setArray([...arr]);
  }
};
