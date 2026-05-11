import { useState, useRef, useCallback, useEffect } from 'react';

import type { ArrayElement, AlgorithmType } from '../types';
import { generateRandomArray, visualizerControls } from '../utils/helpers';
import { audioEngine } from '../utils/audio';
import { 
  bubbleSort, 
  quickSort, 
  mergeSort,
  selectionSort,
  insertionSort,
  heapSort,
  shellSort,
  radixSort
} from '../utils/algorithms';

export const useVisualizer = () => {
  const [array, setArray] = useState<ArrayElement[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [arraySize, setArraySize] = useState(20);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('Bubble Sort');
  const [activeLine, setActiveLine] = useState<number | null>(null);

  const [isPaused, setIsPaused] = useState(false);

  // 用 ref 來追蹤排序狀態，以便在 async 函數中即時讀取
  const isSortingRef = useRef(false);

  useEffect(() => {
    isSortingRef.current = isSorting;
    visualizerControls.isSorting = isSorting;
  }, [isSorting]);

  useEffect(() => {
    visualizerControls.isPaused = isPaused;
  }, [isPaused]);

  useEffect(() => {
    visualizerControls.speed = speed;
  }, [speed]);

  const checkIsSorting = useCallback(() => {
    return isSortingRef.current;
  }, []);

  const resetArray = useCallback(() => {
    setIsSorting(false);
    setIsPaused(false);
    isSortingRef.current = false;
    visualizerControls.isSorting = false;
    visualizerControls.isPaused = false;
    setActiveLine(null);
    setArray(generateRandomArray(arraySize));
  }, [arraySize]);

  // 初始化陣列
  useEffect(() => {
    resetArray();
  }, [resetArray]);

  const startSorting = async () => {
    if (isSortingRef.current) return;
    setIsSorting(true);
    setIsPaused(false);
    isSortingRef.current = true;
    visualizerControls.isSorting = true;
    visualizerControls.isPaused = false;

    // 清除先前的排序狀態
    setActiveLine(null);
    const resetStateArray = array.map(item => ({ ...item, state: 'default' as const }));
    setArray(resetStateArray);

    // 建立一個動態速度物件，讓演算法在執行過程中能獲取最新的速度
    const dynamicSpeed = {
      valueOf: () => visualizerControls.speed
    } as unknown as number;

    try {
      switch (algorithm) {
        case 'Bubble Sort':
          await bubbleSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
        case 'Selection Sort':
          await selectionSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
        case 'Insertion Sort':
          await insertionSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
        case 'Quick Sort':
          await quickSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
        case 'Merge Sort':
          await mergeSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
        case 'Heap Sort':
          await heapSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
        case 'Shell Sort':
          await shellSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
        case 'Radix Sort':
          await radixSort(resetStateArray, setArray, dynamicSpeed, checkIsSorting, setActiveLine);
          break;
      }
    } finally {
      setIsSorting(false);
      setIsPaused(false);
      isSortingRef.current = false;
      visualizerControls.isSorting = false;
      visualizerControls.isPaused = false;
      setActiveLine(null);
    }
  };

  const stopSorting = () => {
    setIsSorting(false);
    setIsPaused(false);
    isSortingRef.current = false;
    visualizerControls.isSorting = false;
    visualizerControls.isPaused = false;
    setActiveLine(null);
  };

  const togglePause = () => {
    if (isSorting) {
      setIsPaused(prev => !prev);
    }
  };

  const stepForward = () => {
    if (isSorting && isPaused) {
      visualizerControls.stepTrigger = true;
    }
  };

  const [isMuted, setIsMuted] = useState(false);
  
  const toggleMute = useCallback(() => {
    const newMuted = audioEngine.toggleMute();
    setIsMuted(newMuted);
  }, []);

  // 音效觸發邏輯：監聽 array 狀態改變
  useEffect(() => {
    if (!isSorting || isPaused || isMuted) return;

    // 找出所有處於活躍狀態的元素 (比較中 或 樞紐值)
    const activeItems = array.filter(
      item => item.state === 'comparing' || item.state === 'swapping' || item.state === 'pivot'
    );
    
    if (activeItems.length > 0) {
      // 為每個活躍元素發出對應頻率的聲音 (會自動疊加成和弦)
      activeItems.forEach(item => {
        audioEngine.playTone(item.value);
      });
    }
  }, [array, isSorting, isPaused, isMuted]);

  return {
    array,
    isSorting,
    isPaused,
    isMuted,
    speed,
    arraySize,
    algorithm,
    setSpeed,
    setArraySize,
    setAlgorithm,
    resetArray,
    startSorting,
    stopSorting,
    togglePause,
    stepForward,
    toggleMute,
    activeLine,
  };
};
