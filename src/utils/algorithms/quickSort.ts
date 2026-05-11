import type { ArrayElement } from '../../types';
import type { Dispatch, SetStateAction } from 'react';
import { sleep } from '../helpers';

export const quickSort = async (
  array: ArrayElement[],
  setArray: Dispatch<SetStateAction<ArrayElement[]>>,
  speed: number,
  checkIsSorting: () => boolean,
  setActiveLine: Dispatch<SetStateAction<number | null>>
) => {
  const arr = [...array];

  const partition = async (low: number, high: number) => {
    setActiveLine(6);
    await sleep(speed / 4);

    setActiveLine(7);
    const pivot = arr[high].value;
    arr[high].state = 'pivot';
    setArray([...arr]);
    await sleep(speed);

    setActiveLine(8);
    let i = low - 1;
    await sleep(speed / 4);

    for (let j = low; j < high; j++) {
      if (!checkIsSorting()) return i + 1;

      setActiveLine(9);
      await sleep(speed / 4);

      arr[j].state = 'comparing';
      setArray([...arr]);
      await sleep(speed);

      setActiveLine(10);
      if (arr[j].value < pivot) {
        setActiveLine(11);
        i++;
        await sleep(speed / 4);

        setActiveLine(12);
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;

        if (i !== j) {
          arr[i].state = 'swapping';
          arr[j].state = 'swapping';
          setArray([...arr]);
          await sleep(speed);
        }
      }

      if (arr[j].state !== 'pivot') arr[j].state = 'default';
      if (i >= 0 && arr[i].state !== 'pivot') arr[i].state = 'default';
    }

    setActiveLine(13);
    if (!checkIsSorting()) return i + 1;

    const temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;

    arr[high].state = 'default';
    arr[i + 1].state = 'sorted';
    setArray([...arr]);
    await sleep(speed);

    setActiveLine(14);
    await sleep(speed / 4);

    return i + 1;
  };

  const sort = async (low: number, high: number) => {
    setActiveLine(1);
    await sleep(speed / 4);

    setActiveLine(2);
    if (!checkIsSorting()) return;
    if (low >= high) {
      if (low === high && low >= 0 && low < arr.length) {
        arr[low].state = 'sorted';
        setArray([...arr]);
      }
      return;
    }

    setActiveLine(3);
    await sleep(speed / 4);
    const pi = await partition(low, high);
    if (!checkIsSorting()) return;

    setActiveLine(4);
    await sleep(speed / 4);
    await sort(low, pi - 1);
    if (!checkIsSorting()) return;

    setActiveLine(5);
    await sleep(speed / 4);
    await sort(pi + 1, high);
  };

  await sort(0, arr.length - 1);
  
  if (checkIsSorting()) {
      for(let i=0; i<arr.length; i++) {
          arr[i].state = 'sorted';
      }
      setArray([...arr]);
  }
};
