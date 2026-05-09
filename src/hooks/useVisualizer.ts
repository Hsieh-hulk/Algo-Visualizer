import { useState, useRef, useCallback, useEffect } from 'react';
import type { ArrayElement, AlgorithmType } from '../types';
import { generateRandomArray } from '../utils/helpers';
import { bubbleSort, quickSort, mergeSort } from '../utils/algorithms';

export const useVisualizer = () => {
  const [array, setArray] = useState<ArrayElement[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [arraySize, setArraySize] = useState(20);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('Bubble Sort');

  // 用 ref 來追蹤排序狀態，以便在 async 函數中即時讀取
  const isSortingRef = useRef(false);

  useEffect(() => {
    isSortingRef.current = isSorting;
  }, [isSorting]);

  const checkIsSorting = useCallback(() => {
    return isSortingRef.current;
  }, []);

  const resetArray = useCallback(() => {
    setIsSorting(false);
    isSortingRef.current = false;
    setArray(generateRandomArray(arraySize));
  }, [arraySize]);

  // 初始化陣列
  useEffect(() => {
    resetArray();
  }, [resetArray]);

  const startSorting = async () => {
    if (isSortingRef.current) return;
    setIsSorting(true);
    isSortingRef.current = true;

    // 清除先前的排序狀態
    const resetStateArray = array.map(item => ({ ...item, state: 'default' as const }));
    setArray(resetStateArray);

    try {
      switch (algorithm) {
        case 'Bubble Sort':
          await bubbleSort(resetStateArray, setArray, speed, checkIsSorting);
          break;
        case 'Quick Sort':
          await quickSort(resetStateArray, setArray, speed, checkIsSorting);
          break;
        case 'Merge Sort':
          await mergeSort(resetStateArray, setArray, speed, checkIsSorting);
          break;
      }
    } finally {
      setIsSorting(false);
      isSortingRef.current = false;
    }
  };

  const stopSorting = () => {
    setIsSorting(false);
    isSortingRef.current = false;
  };

  return {
    array,
    isSorting,
    speed,
    arraySize,
    algorithm,
    setSpeed,
    setArraySize,
    setAlgorithm,
    resetArray,
    startSorting,
    stopSorting,
  };
};
