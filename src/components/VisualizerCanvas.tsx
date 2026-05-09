import type { ArrayElement } from '../types';
import { Bar } from './Bar';
import { useRef, useState, useEffect } from 'react';

interface VisualizerCanvasProps {
  array: ArrayElement[];
}

export const VisualizerCanvas = ({ array }: VisualizerCanvasProps) => {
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
