import { useState, useRef, useCallback, useEffect } from 'react';

import type { ArrayElement, AlgorithmType, Frame, ArrayMode, GridNode, GridMode } from '../types';
import { generateArray, generateGrid, visualizerControls } from '../utils/helpers';
import { audioEngine } from '../utils/audio';


export const useVisualizer = () => {
  const [array, setArray] = useState<ArrayElement[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [arraySize, setArraySize] = useState(20);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('Bubble Sort');
  const [arrayMode, setArrayMode] = useState<ArrayMode>('Random');
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [variables, setVariables] = useState<Record<string, string | number>>({});
  // 搜尋演算法的目標值
  const [searchTarget, setSearchTarget] = useState<number>(50);
  const [customArrayStr, setCustomArrayStr] = useState('10, 50, 20, 80, 40');
  const [allowDuplicates, setAllowDuplicates] = useState(true);

  // Grid 狀態與預設模式（預設為隨機牆壁 'Random Walls'）
  const [grid, setGrid] = useState<GridNode[][]>([]);
  const [gridMode, setGridMode] = useState<GridMode>('Random Walls');


  const isPathfinding = ['BFS', 'DFS', 'Dijkstra', 'A*'].includes(algorithm);

  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Tape Pattern states
  const [frames, setFrames] = useState<Frame[]>([]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);

  const [isCalculating, setIsCalculating] = useState(false);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    workerRef.current = new Worker(new URL('../workers/algorithmWorker.ts', import.meta.url), { type: 'module' });
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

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

  const resetArray = useCallback(() => {
    setIsSorting(false);
    setIsPaused(false);
    isSortingRef.current = false;
    visualizerControls.isSorting = false;
    visualizerControls.isPaused = false;
    setIsCalculating(false);
    setActiveLine(null);
    setFrames([]);
    setCurrentFrameIndex(0);
    
    // 初始化陣列
    if (arrayMode === 'Custom') {
      const parsed = customArrayStr
        .split(',')
        .map(s => parseInt(s.trim(), 10))
        .filter(n => !isNaN(n))
        .map(n => Math.max(1, Math.min(100, n)));
      if (parsed.length > 0) {
        setArray(parsed.map((val, i) => ({
          value: val,
          id: `id-${i}-${Date.now()}-${Math.random()}`,
          state: 'default'
        })));
      } else {
        setArray(generateArray(arraySize, 'Random', allowDuplicates));
      }
    } else {
      setArray(generateArray(arraySize, arrayMode, allowDuplicates));
    }

    // 初始化網格
    setGrid(generateGrid(gridMode));
  }, [arraySize, arrayMode, customArrayStr, allowDuplicates, gridMode]);

  // 初始化陣列
  useEffect(() => {
    resetArray();
  }, [resetArray]);

  // 自定義演算法切換處理：當使用者切換演算法時，自動重置狀態。圖論演算法預設使用隨機牆壁，排序/搜尋演算法預設使用隨機排列
  const handleSetAlgorithm = useCallback((newAlgo: AlgorithmType) => {
    setAlgorithm(newAlgo);
    
    // 停止任何當前播放與背景計算
    setIsSorting(false);
    setIsPaused(false);
    isSortingRef.current = false;
    visualizerControls.isSorting = false;
    visualizerControls.isPaused = false;
    setIsCalculating(false);
    setActiveLine(null);
    setFrames([]);
    setCurrentFrameIndex(0);

    const isPath = ['BFS', 'DFS', 'Dijkstra', 'A*'].includes(newAlgo);

    if (isPath) {
      // 圖論尋路演算法：自動設定為隨機牆壁 (Random Walls) 並重新產生網格
      setGridMode('Random Walls');
      setGrid(generateGrid('Random Walls'));
      setArrayMode('Random');
      setArray(generateArray(arraySize, 'Random', allowDuplicates));
    } else {
      // 排序與搜尋演算法：自動設定為隨機陣列 (Random) 並重新產生資料
      setArrayMode('Random');
      setArray(generateArray(arraySize, 'Random', allowDuplicates));
      setGrid(generateGrid(gridMode));
    }
  }, [arraySize, allowDuplicates, gridMode]);



  const startSorting = () => {
    if (isSortingRef.current || isCalculating) return;

    // 初始化音訊引擎，解決部分瀏覽器的 Autoplay Policy 限制
    audioEngine.init();

    // 如果已經有產生過 frames，而且不是在最後一幀，代表是暫停後繼續
    if (frames.length > 0 && currentFrameIndex < frames.length - 1) {
      setIsSorting(true);
      setIsPaused(false);
      return;
    }

    // 重新產生歷史影格
    const resetStateArray = array.map(item => ({ ...item, state: 'default' as const }));
    setArray(resetStateArray);

    const resetStateGrid = grid.map(row => row.map(node => ({
      ...node,
      type: ((node.type === 'start' || node.type === 'end' || node.type === 'wall') ? node.type : 'empty') as import('../types').NodeType
    })));
    setGrid(resetStateGrid);

    setIsCalculating(true); // 開始計算
    
    if (workerRef.current) {
      const messageId = Date.now().toString();
      
      const handleMessage = (e: MessageEvent) => {
        if (e.data.id === messageId) {
          const generatedFrames = e.data.frames;
          setFrames(generatedFrames);
          setCurrentFrameIndex(0);

          setIsSorting(true);
          setIsPaused(false);
          isSortingRef.current = true;
          visualizerControls.isSorting = true;
          visualizerControls.isPaused = false;
          setIsCalculating(false);
          
          workerRef.current?.removeEventListener('message', handleMessage);
        }
      };
      
      workerRef.current.addEventListener('message', handleMessage);
      
      workerRef.current.postMessage({
        id: messageId,
        algorithm,
        array: resetStateArray,
        grid: resetStateGrid,
        searchTarget
      });
    }
  };

  const stopSorting = () => {
    setIsSorting(false);
    setIsPaused(false);
    isSortingRef.current = false;
    visualizerControls.isSorting = false;
    visualizerControls.isPaused = false;
    setIsCalculating(false);
    setActiveLine(null);
    // 停止時清除歷史影格，這樣再次按下開始時會以當前狀態重新計算
    setFrames([]);
  };

  const togglePause = () => {
    if (isSorting || frames.length > 0) {
      audioEngine.init();
      setIsPaused(prev => !prev);
      if (!isSorting) {
        setIsSorting(true);
      }
    }
  };

  const stepForward = () => {
    if (frames.length > 0 && (!isSorting || isPaused)) {
      audioEngine.init();
      if (currentFrameIndex < frames.length - 1) {
        setCurrentFrameIndex(prev => prev + 1);
      }
    }
  };

  const stepBackward = () => {
    if (frames.length > 0 && (!isSorting || isPaused)) {
      audioEngine.init();
      if (currentFrameIndex > 0) {
        setCurrentFrameIndex(prev => prev - 1);
      }
    }
  };

  // 播放器邏輯
  useEffect(() => {
    if (!isSorting || isPaused) return;

    if (currentFrameIndex >= frames.length - 1) {
      setIsSorting(false);
      isSortingRef.current = false;
      return;
    }

    const timeoutId = setTimeout(() => {
      setCurrentFrameIndex(prev => prev + 1);
    }, speed);

    return () => clearTimeout(timeoutId);
  }, [isSorting, isPaused, currentFrameIndex, frames.length, speed]);

  // 同步 Frame 狀態到 UI
  useEffect(() => {
    if (frames.length > 0 && currentFrameIndex < frames.length) {
      const currentFrame = frames[currentFrameIndex];
      // 只有當 array 含有實際資料時才更新，避免在尋路模式下（此時 array 為空陣列 []）高頻觸發無意義的陣列重新渲染
      if (currentFrame.array && currentFrame.array.length > 0) setArray(currentFrame.array);
      if (currentFrame.grid) setGrid(currentFrame.grid);
      setActiveLine(currentFrame.activeLine);
      setVariables(currentFrame.variables || {});
    }
  }, [currentFrameIndex, frames]);

  const toggleMute = useCallback(() => {
    const newMuted = audioEngine.toggleMute();
    setIsMuted(newMuted);
  }, []);

  // 音效觸發邏輯：監聽 array 狀態改變
  useEffect(() => {
    if (!isSorting || isPaused || isMuted || frames.length === 0) return;

    // 只在播放期間發出聲音，避免手動 scrubbing 產生大量噪音
    const activeItems = array.filter(
      item => item.state === 'comparing' || item.state === 'swapping' || item.state === 'pivot'
    );
    
    if (activeItems.length > 0) {
      activeItems.forEach(item => {
        audioEngine.playTone(item.value, item.state as 'comparing' | 'swapping' | 'pivot');
      });
    }
  }, [array, isSorting, isPaused, isMuted, frames.length]);

  return {
    array,
    isSorting,
    isPaused,
    isMuted,
    speed,
    arraySize,
    algorithm,
    arrayMode,
    searchTarget,
    setSpeed,
    setArraySize,
    setAlgorithm: handleSetAlgorithm,
    setArrayMode,
    setSearchTarget,
    resetArray,
    startSorting,
    stopSorting,
    togglePause,
    stepForward,
    stepBackward,
    toggleMute,
    activeLine,
    variables,
    frames,
    currentFrameIndex,
    setCurrentFrameIndex,
    isCalculating,
    customArrayStr,
    setCustomArrayStr,
    allowDuplicates,
    setAllowDuplicates,
    grid,
    setGrid,
    gridMode,
    setGridMode,
    isPathfinding,
  };
};
