import { Play, Square, RotateCcw, Settings2, Pause, Volume2, VolumeX, StepForward, StepBack } from 'lucide-react';
import type { AlgorithmType, Frame, ArrayMode, GridMode } from '../types';
import { useState, useMemo } from 'react';

interface ControlPanelProps {
  algorithm: AlgorithmType;
  setAlgorithm: (algo: AlgorithmType) => void;
  speed: number;
  setSpeed: (speed: number) => void;
  arraySize: number;
  setArraySize: (size: number) => void;
  arrayMode: ArrayMode;
  setArrayMode: (mode: ArrayMode) => void;
  isSorting: boolean;
  isPaused: boolean;
  isMuted: boolean;
  startSorting: () => void;
  stopSorting: () => void;
  togglePause: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  toggleMute: () => void;
  resetArray: () => void;
  frames: Frame[];
  currentFrameIndex: number;
  setCurrentFrameIndex: (idx: number) => void;
  searchTarget: number;
  setSearchTarget: (v: number) => void;
  isCalculating?: boolean;
  customArrayStr: string;
  setCustomArrayStr: (val: string) => void;
  allowDuplicates: boolean;
  setAllowDuplicates: (val: boolean) => void;
  isPathfinding: boolean;
  gridMode: GridMode;
  setGridMode: (mode: GridMode) => void;
}

export const ControlPanel = ({
  algorithm,
  setAlgorithm,
  speed,
  setSpeed,
  arraySize,
  setArraySize,
  arrayMode,
  setArrayMode,
  isSorting,
  isPaused,
  isMuted,
  startSorting,
  stopSorting,
  togglePause,
  stepForward,
  stepBackward,
  toggleMute,
  resetArray,
  frames,
  currentFrameIndex,
  setCurrentFrameIndex,
  searchTarget,
  setSearchTarget,
  isCalculating,
  customArrayStr,
  setCustomArrayStr,
  allowDuplicates,
  setAllowDuplicates,
  isPathfinding,
  gridMode,
  setGridMode,
}: ControlPanelProps) => {
  const isSearchAlgo = algorithm === 'Linear Search' || algorithm === 'Binary Search';
  // 目標值輸入框的暫存狀態（字串，避免多餘前導零）
  const [targetInput, setTargetInput] = useState(String(searchTarget));
  // 是否超過上限的提示
  const [targetClamped, setTargetClamped] = useState(false);

  const handleTargetChange = (raw: string) => {
    // 只允許輸入數字
    const numericStr = raw.replace(/[^\d]/g, '');

    // 去除前導零
    const stripped = numericStr.replace(/^0+(?=\d)/, '');
    setTargetInput(stripped);
    
    if (stripped === '') return;

    const num = Number(stripped);
    if (isNaN(num)) return;

    if (num > 100) {
      setTargetInput('100');
      setSearchTarget(100);
      setTargetClamped(true);
      setTimeout(() => setTargetClamped(false), 2000);
    } else {
      setSearchTarget(num);
      setTargetClamped(false);
    }
  };

  const handleTargetBlur = () => {
    const num = Number(targetInput);
    if (targetInput === '' || num < 10) {
      setTargetInput('10');
      setSearchTarget(10);
      setTargetClamped(true);
      setTimeout(() => setTargetClamped(false), 2000);
    }
  };
  const algorithms: AlgorithmType[] = [
    'Bubble Sort',
    'Selection Sort',
    'Insertion Sort',
    'Quick Sort',
    'Merge Sort',
    'Heap Sort',
    'Shell Sort',
    'Radix Sort',
    'Linear Search',
    'Binary Search',
    'BFS',
    'DFS',
    'Dijkstra',
    'A*',
  ];

  const configSection = useMemo(() => (
    <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
      <Settings2 className="text-primary w-5 h-5 hidden sm:block" />
      <select
        value={algorithm}
        onChange={(e) => setAlgorithm(e.target.value as AlgorithmType)}
        disabled={isCalculating || (isSorting && frames.length === 0)}
        className="bg-background text-textMain border border-primary/30 rounded-lg px-4 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50 transition-all cursor-pointer w-full md:w-48"
      >
        {algorithms.map((algo) => (
          <option key={algo} value={algo}>{algo}</option>
        ))}
      </select>
      
      {!isPathfinding ? (
        <select
          value={arrayMode}
          onChange={(e) => setArrayMode(e.target.value as ArrayMode)}
          disabled={isCalculating || (isSorting && frames.length === 0)}
          className="bg-background text-textMain border border-secondary/30 rounded-lg px-4 py-2 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary disabled:opacity-50 transition-all cursor-pointer w-full md:w-48"
          title="資料初始狀態"
        >
          {['Random', 'Nearly Sorted', 'Reversed', 'Few Unique', 'Custom'].map((mode) => (
            <option key={mode} value={mode}>{mode}</option>
          ))}
        </select>
      ) : (
        <select
          value={gridMode}
          onChange={(e) => setGridMode(e.target.value as GridMode)}
          disabled={isCalculating || (isSorting && frames.length === 0)}
          className="bg-background text-textMain border border-secondary/30 rounded-lg px-4 py-2 outline-none focus:border-secondary focus:ring-1 focus:ring-secondary disabled:opacity-50 transition-all cursor-pointer w-full md:w-48"
          title="網格初始狀態"
        >
          {/* 將 'Random Walls'（隨機牆壁）排在第一個作為預設選項 */}
          {['Random Walls', 'Empty'].map((mode) => (
            <option key={mode} value={mode}>{mode}</option>
          ))}
        </select>
      )}
      
      {/* 自定義陣列輸入 */}
      {!isPathfinding && arrayMode === 'Custom' && (
        <div className="flex flex-col gap-1 w-full md:w-48 relative">
          <input
            type="text"
            value={customArrayStr}
            onChange={(e) => setCustomArrayStr(e.target.value)}
            onBlur={() => {
              const clamped = customArrayStr
                .split(',')
                .map(s => parseInt(s.trim(), 10))
                .filter(n => !isNaN(n))
                .map(n => Math.max(1, Math.min(100, n)));
              if (clamped.length > 0) {
                setCustomArrayStr(clamped.join(', '));
              }
            }}
            disabled={isCalculating || (isSorting && frames.length === 0)}
            className="bg-background border border-secondary/50 rounded-lg px-2 py-2 outline-none focus:ring-1 focus:border-secondary focus:ring-secondary disabled:opacity-50 transition-all w-full font-mono text-center text-secondary text-sm"
            placeholder="10, 20, 30..."
            title="請用逗號分隔數字 (1~100)"
          />
        </div>
      )}

      {/* 允許重複選項 */}
      {!isPathfinding && arrayMode !== 'Custom' && arrayMode !== 'Few Unique' && (
        <label className={`flex items-center gap-2 text-sm cursor-pointer transition-opacity ${isCalculating || (isSorting && frames.length === 0) ? 'opacity-50 pointer-events-none' : 'hover:opacity-80'}`}>
          <input
            type="checkbox"
            checked={allowDuplicates}
            onChange={(e) => setAllowDuplicates(e.target.checked)}
            disabled={isCalculating || (isSorting && frames.length === 0)}
            className="accent-primary w-4 h-4 rounded cursor-pointer"
          />
          <span className="text-textMain/80 whitespace-nowrap hidden lg:block">允許重複</span>
          <span className="text-textMain/80 whitespace-nowrap lg:hidden">重複</span>
        </label>
      )}
      
      {/* 搜尋演算法：Target 輸入 */}
      {isSearchAlgo && (
        <div className="flex flex-col gap-1 w-full md:w-32 relative">
          <div className="flex items-center gap-2">
            <span className="text-xs text-textMain/60 whitespace-nowrap hidden lg:block">Target:</span>
            <input
              type="text"
              inputMode="numeric"
              value={targetInput}
              onChange={(e) => handleTargetChange(e.target.value)}
              onBlur={handleTargetBlur}
              disabled={isCalculating || (isSorting && frames.length === 0)}
              className={`bg-background border rounded-lg px-2 py-2 outline-none focus:ring-1 disabled:opacity-50 transition-all w-full font-mono font-bold text-center ${
                targetClamped
                  ? 'border-secondary text-secondary focus:border-secondary focus:ring-secondary'
                  : 'border-primary/50 text-primary focus:border-primary focus:ring-primary'
              }`}
              placeholder="Target"
            />
          </div>
          {targetClamped && (
            <span className="text-xs text-secondary animate-pulse text-center absolute -bottom-5 w-full whitespace-nowrap">
              ⚠ 10 ~ 100
            </span>
          )}
        </div>
      )}
    </div>
  ), [algorithm, arrayMode, targetInput, targetClamped, isSorting, frames.length, isCalculating, isSearchAlgo, customArrayStr, allowDuplicates, isPathfinding, gridMode]);

  const sliderSection = useMemo(() => (
    // 調整滑桿區塊的間距 (gap-4 sm:gap-6)，節省橫向與縱向寬度
    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full md:w-auto flex-1 justify-center">
      {/* 陣列大小 (圖論模式下隱藏) */}
      {!isPathfinding && (
        <div className="flex flex-col gap-2 w-full sm:w-48">
          <div className="flex justify-between text-xs text-textMain/70">
            <span>陣列大小</span>
            <span className="text-primary font-bold">{arraySize}</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={arraySize}
            onChange={(e) => setArraySize(Number(e.target.value))}
            disabled={arrayMode === 'Custom' || isCalculating || isSorting || frames.length > 0}
            className="w-full accent-primary cursor-pointer disabled:opacity-50"
          />
        </div>
      )}

      {/* 排序速度 */}
      <div className="flex flex-col gap-2 w-full sm:w-48">
        <div className="flex justify-between text-xs text-textMain/70">
          <span>延遲 (ms)</span>
          <span className="text-secondary font-bold">{speed}</span>
        </div>
        <input
          type="range"
          min="0"
          max="1000"
          step="10"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full accent-secondary cursor-pointer disabled:opacity-50"
        />
      </div>
    </div>
  ), [arraySize, speed, isSorting, frames.length, isCalculating, arrayMode, isPathfinding]);

  return (
    // 調整內邊距 (p-4 md:p-5) 與間隔 (gap-3 md:gap-4) 以節省垂直空間，確保頁面高度一致且不需要捲動
    <div className="flex flex-col gap-3 md:gap-4 p-4 md:p-5 bg-panel/80 rounded-2xl border border-white/10 shadow-lg backdrop-blur-sm z-10 relative w-full">
      {/* 調整子元素間距 (gap-4 md:gap-6) */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6 w-full">
        {configSection}
        {sliderSection}
        {/* 操作按鈕 */}
        <div className="flex items-center gap-2 lg:gap-3 w-full md:w-auto justify-end flex-wrap sm:flex-nowrap">
          <button
            onClick={toggleMute}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-textMain transition-all"
            title={isMuted ? "開啟音效" : "靜音"}
          >
            {isMuted ? <VolumeX className="w-5 h-5 opacity-50" /> : <Volume2 className="w-5 h-5 text-primary" />}
          </button>

          <button
            onClick={resetArray}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-textMain transition-all"
            title="重置陣列"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          
          {isSorting || frames.length > 0 ? (
            <>
              <button
                onClick={togglePause}
                className={`flex items-center gap-2 px-4 lg:px-6 py-2 rounded-lg transition-all ${!isSorting || isPaused ? 'bg-primary/20 text-primary border border-primary hover:bg-primary/30 shadow-neon-primary' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500 hover:bg-yellow-500/30 drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]'}`}
              >
                {!isSorting || isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
                <span>{!isSorting || isPaused ? '播放' : '暫停'}</span>
              </button>

              {(!isSorting || isPaused) && (
                <>
                  <button
                    onClick={stepBackward}
                    disabled={currentFrameIndex <= 0}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all border border-white/20 disabled:opacity-50"
                    title="上一步"
                  >
                    <StepBack className="w-4 h-4" />
                    <span className="hidden lg:inline">退後</span>
                  </button>
                  <button
                    onClick={stepForward}
                    disabled={currentFrameIndex >= frames.length - 1}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all border border-white/20 disabled:opacity-50"
                    title="下一步"
                  >
                    <StepForward className="w-4 h-4" />
                    <span className="hidden lg:inline">單步</span>
                  </button>
                </>
              )}

              <button
                onClick={stopSorting}
                className="flex items-center gap-2 px-4 lg:px-6 py-2 rounded-lg bg-secondary/20 text-secondary border border-secondary hover:bg-secondary/30 transition-all shadow-neon-secondary"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>停止</span>
              </button>
            </>
          ) : (
            <button
              onClick={startSorting}
              disabled={isCalculating}
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary/20 text-primary border border-primary hover:bg-primary/30 transition-all shadow-neon-primary w-full sm:w-auto justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCalculating ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  <span>計算中...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>開始</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 播放進度條 (始終保留版面空間，以防控制面板高度變更導致下方畫布縮放/位移) */}
      <div 
        className={`w-full flex items-center gap-4 pt-2 border-t mt-2 transition-all duration-300 ${
          frames && frames.length > 0 
            ? 'border-white/10 opacity-100 pointer-events-auto' 
            : 'border-transparent opacity-0 pointer-events-none select-none'
        }`}
      >
        <span className="text-xs text-textMain/70 whitespace-nowrap font-mono">
          {currentFrameIndex}
        </span>
        <input
          type="range"
          min="0"
          max={frames && frames.length > 0 ? frames.length - 1 : 0}
          value={currentFrameIndex}
          onPointerDown={() => {
            if (isSorting && !isPaused) {
              togglePause();
            }
          }}
          onChange={(e) => {
            setCurrentFrameIndex(Number(e.target.value));
          }}
          className="w-full accent-primary cursor-pointer"
        />
        <span className="text-xs text-textMain/70 whitespace-nowrap font-mono">
          {frames && frames.length > 0 ? frames.length - 1 : 0}
        </span>
      </div>
    </div>
  );
};
