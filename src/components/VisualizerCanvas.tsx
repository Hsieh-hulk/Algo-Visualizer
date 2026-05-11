import type { ArrayElement, AlgorithmType } from '../types';
import { Bar } from './Bar';
import { useRef, useState, useEffect } from 'react';
import { Activity, HardDrive } from 'lucide-react';

interface VisualizerCanvasProps {
  array: ArrayElement[];
  algorithm: AlgorithmType;
}

const complexities: Record<AlgorithmType, { time: string; space: string }> = {
  'Bubble Sort': { time: 'O(n²)', space: 'O(1)' },
  'Selection Sort': { time: 'O(n²)', space: 'O(1)' },
  'Insertion Sort': { time: 'O(n²)', space: 'O(1)' },
  'Quick Sort': { time: 'O(n log n)', space: 'O(log n)' },
  'Merge Sort': { time: 'O(n log n)', space: 'O(n)' },
  'Heap Sort': { time: 'O(n log n)', space: 'O(1)' },
  'Shell Sort': { time: 'O(n log n) ~ O(n²)', space: 'O(1)' },
  'Radix Sort': { time: 'O(nk)', space: 'O(n + k)' },
};

export const VisualizerCanvas = ({ array, algorithm }: VisualizerCanvasProps) => {
  // 找出最大值，用於計算柱子高度比例
  const maxValue = Math.max(...array.map(item => item.value), 100);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState(0);

  // 監聽容器尺寸變化，取得實際高度
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex-1 min-h-0 w-full bg-black/40 rounded-2xl border border-white/5 p-6 flex flex-col overflow-hidden relative shadow-inner">
      {/* 背景格線裝飾 (Cyberpunk 感) */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      
      {/* 複雜度標示 (Header) */}
      <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 z-20 relative mb-6">
        <h2 className="text-textMain/50 text-sm font-bold uppercase tracking-widest m-0">
          {algorithm}
        </h2>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-textMain/80 text-xs">
            <Activity className="w-4 h-4 text-primary" />
            <span>時間：</span>
            <span className="font-mono font-bold text-primary tracking-wide text-sm">{complexities[algorithm].time}</span>
          </div>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-2 text-textMain/80 text-xs">
            <HardDrive className="w-4 h-4 text-secondary" />
            <span>空間：</span>
            <span className="font-mono font-bold text-secondary tracking-wide text-sm">{complexities[algorithm].space}</span>
          </div>
        </div>
      </div>

      <div ref={containerRef} className="w-full flex-1 flex items-end relative z-10">
        {array.map((item) => (
          <Bar 
            key={item.id} 
            value={item.value} 
            state={item.state} 
            maxValue={maxValue}
            containerHeight={containerHeight}
          />
        ))}
      </div>
    </div>
  );
};
