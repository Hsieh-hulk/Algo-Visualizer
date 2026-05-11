import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

export const mergeSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean,
  setActiveLine: Dispatch<SetStateAction<number | null>>
) => {
  const arr = [...array];

  const merge = async (left: number, mid: number, right: number) => {
    setActiveLine(7);
    await sleep(speed / 4);

    setActiveLine(8);
    const n1 = mid - left + 1;
    const n2 = right - mid;

    const L = arr.slice(left, mid + 1);
    const R = arr.slice(mid + 1, right + 1);

    let i = 0, j = 0, k = left;
    await sleep(speed / 4);

    while (i < n1 && j < n2) {
      if (!checkIsSorting()) return;

      setActiveLine(9);
      await sleep(speed / 4);

      arr[left + i].state = 'comparing';
      arr[mid + 1 + j].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      setActiveLine(10);
      await sleep(speed / 4);

      if (L[i].value <= R[j].value) {
        setActiveLine(11);
        arr[k] = L[i];
        i++;
      } else {
        setActiveLine(12);
        await sleep(speed / 4);
        setActiveLine(13);
        arr[k] = R[j];
        j++;
      }
      arr[k].state = 'sorted';
      setArray([...arr]);
      await sleep(speed);
      k++;
    }

    setActiveLine(14);
    await sleep(speed / 4);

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
    setActiveLine(1);
    await sleep(speed / 4);

    setActiveLine(2);
    if (!checkIsSorting()) return;
    if (left >= right) return;

    setActiveLine(3);
    const mid = left + Math.floor((right - left) / 2);
    await sleep(speed / 4);

    setActiveLine(4);
    await sort(left, mid);
    if (!checkIsSorting()) return;

    setActiveLine(5);
    await sort(mid + 1, right);
    if (!checkIsSorting()) return;

    setActiveLine(6);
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
