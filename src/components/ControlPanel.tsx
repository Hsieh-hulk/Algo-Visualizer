import { Play, Square, RotateCcw, Settings2, Pause, Volume2, VolumeX, StepForward } from 'lucide-react';
import type { AlgorithmType } from '../types';

interface ControlPanelProps {
  algorithm: AlgorithmType;
  setAlgorithm: (algo: AlgorithmType) => void;
  speed: number;
  setSpeed: (speed: number) => void;
  arraySize: number;
  setArraySize: (size: number) => void;
  isSorting: boolean;
  isPaused: boolean;
  isMuted: boolean;
  startSorting: () => void;
  stopSorting: () => void;
  togglePause: () => void;
  stepForward: () => void;
  toggleMute: () => void;
  resetArray: () => void;
}

export const ControlPanel = ({
  algorithm,
  setAlgorithm,
  speed,
  setSpeed,
  arraySize,
  setArraySize,
  isSorting,
  isPaused,
  isMuted,
  startSorting,
  stopSorting,
  togglePause,
  stepForward,
  toggleMute,
  resetArray,
}: ControlPanelProps) => {
  const algorithms: AlgorithmType[] = [
    'Bubble Sort', 
    'Selection Sort',
    'Insertion Sort',
    'Quick Sort', 
    'Merge Sort',
    'Heap Sort',
    'Shell Sort',
    'Radix Sort'
  ];

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-panel/80 rounded-2xl border border-white/10 shadow-lg backdrop-blur-sm z-10 relative">
      
      {/* 演算法選擇 */}
      <div className="flex items-center gap-3 w-full md:w-auto">
        <Settings2 className="text-primary w-5 h-5" />
        <select
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value as AlgorithmType)}
          disabled={isSorting}
          className="bg-background text-textMain border border-primary/30 rounded-lg px-4 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50 transition-all cursor-pointer w-full md:w-48"
        >
          {algorithms.map((algo) => (
            <option key={algo} value={algo}>{algo}</option>
          ))}
        </select>
      </div>

      {/* 拉桿控制區 */}
      <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto flex-1 justify-center">
        {/* 陣列大小 */}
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
            disabled={isSorting}
            className="w-full accent-primary cursor-pointer disabled:opacity-50"
          />
        </div>

        {/* 排序速度 */}
        <div className="flex flex-col gap-2 w-full sm:w-48">
          <div className="flex justify-between text-xs text-textMain/70">
            <span>延遲 (ms)</span>
            <span className="text-secondary font-bold">{speed}</span>
          </div>
          <input
            type="range"
            min="0"
            max="500"
            step="5"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full accent-secondary cursor-pointer disabled:opacity-50"
          />
        </div>
      </div>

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
          disabled={isSorting}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-textMain transition-all disabled:opacity-50"
          title="重置陣列"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
        
        {isSorting ? (
          <>
            <button
              onClick={togglePause}
              className={`flex items-center gap-2 px-4 lg:px-6 py-2 rounded-lg transition-all ${isPaused ? 'bg-primary/20 text-primary border border-primary hover:bg-primary/30 shadow-neon-primary' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500 hover:bg-yellow-500/30 drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]'}`}
            >
              {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
              <span>{isPaused ? '繼續' : '暫停'}</span>
            </button>

            {isPaused && (
              <button
                onClick={stepForward}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all border border-white/20"
                title="下一步"
              >
                <StepForward className="w-4 h-4" />
                <span className="hidden lg:inline">單步</span>
              </button>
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
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary/20 text-primary border border-primary hover:bg-primary/30 transition-all shadow-neon-primary w-full sm:w-auto justify-center"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>開始</span>
          </button>
        )}
      </div>
    </div>
  );
};
