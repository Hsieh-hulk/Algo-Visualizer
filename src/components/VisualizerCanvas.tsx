import type { ArrayElement, AlgorithmType } from '../types';
import { Bar } from './Bar';
import { useRef, useState, useEffect } from 'react';
import { Activity, HardDrive, Info } from 'lucide-react';

interface VisualizerCanvasProps {
  array: ArrayElement[];
  algorithm: AlgorithmType;
  variables: Record<string, string | number>;
}

// 演算法複雜度、描述與生活應用的對照資料
const complexities: Record<AlgorithmType, { time: string; space: string; desc: string; app: string }> = {
  'Bubble Sort': { 
    time: 'O(n²)', 
    space: 'O(1)', 
    desc: '重複走訪要排序的數列，一次比較兩個元素，如果順序錯誤就交換它們。',
    app: '極小資料集排序、程式教育教學。' 
  },
  'Selection Sort': { 
    time: 'O(n²)', 
    space: 'O(1)', 
    desc: '每次從未排序的數列中找到最小值，將其放到已排序數列的末端。',
    app: '快閃記憶體 (EEPROM) 等需最小化寫入次數的特殊硬體。' 
  },
  'Insertion Sort': { 
    time: 'O(n²)', 
    space: 'O(1)', 
    desc: '將未排序的元素一個個插入到已排序數列的適當位置。',
    app: '撲克牌手牌整理、小資料量 (如 V8 引擎小於 10 筆資料時) 的優化排序。' 
  },
  'Quick Sort': { 
    time: 'O(n log n)', 
    space: 'O(log n)', 
    desc: '挑選一個基準點，將小於基準點的放左邊，大於的放右邊，再遞迴處理。',
    app: '各大程式語言內建排序 (C++ std::sort、Java)、Linux 系統 sort 指令。' 
  },
  'Merge Sort': { 
    time: 'O(n log n)', 
    space: 'O(n)', 
    desc: '將數列切分成越來越小的半份，直到每個半份只有一個元素，接著將這些半份合併並排序。',
    app: '資料庫大型外部排序 (SQL 查詢)、電子商務網站商品之穩定排序。' 
  },
  'Heap Sort': { 
    time: 'O(n log n)', 
    space: 'O(1)', 
    desc: '利用二元樹的概念，先建立最大堆積樹，再逐步將最大值移至陣列尾端。',
    app: '作業系統工作排程器 (CPU Task Scheduler)、串流播放優先佇列緩衝管理。' 
  },
  'Shell Sort': { 
    time: 'O(n log n) ~ O(n²)', 
    space: 'O(1)', 
    desc: '改良版插入排序，先比較距離較遠的元素(Gap)，再逐步縮小間隔，最後進行一次標準插入排序。',
    app: '記憶體極度受限的嵌入式系統 (如微控制器)，免額外空間且寫法簡潔。' 
  },
  'Radix Sort': { 
    time: 'O(nk)', 
    space: 'O(n + k)', 
    desc: '將整數按位數切割成不同的數字，然後按每個位數分別進行比較與排序。',
    app: '郵局自動信件分類機的郵遞區號分類、網路卡/路由器的 IP 位址前綴匹配。' 
  },
  'Linear Search': { 
    time: 'O(n)', 
    space: 'O(1)', 
    desc: '從頭到尾逐一比對每個元素，直到找到目標值或掃描完整個陣列為止。不需事先排序。',
    app: '手機通訊錄搜尋聯絡人姓名、文字編輯器 (Word / 記事本) 按 Ctrl+F 尋找字串。' 
  },
  'Binary Search': { 
    time: 'O(log n)', 
    space: 'O(1)', 
    desc: '每次取中間值與目標比較，縮減一半搜尋範圍。需要陣列事先排序，效率極高。',
    app: 'Git 版本控制除錯定位 (git bisect)、資料庫索引尋找 (B+ 樹葉節點查找)。' 
  },
  'BFS': { 
    time: 'O(V + E)', 
    space: 'O(V)', 
    desc: '廣度優先搜尋，像水波一樣向外擴散，保證在無權圖中找到最短路徑。',
    app: '臉書/領英尋找「你可能認識的朋友」二度人脈推薦、網路爬蟲抓取。' 
  },
  'DFS': { 
    time: 'O(V + E)', 
    space: 'O(V)', 
    desc: '深度優先搜尋，沿著一條路徑深入到底，找不到才回溯。不保證最短路徑。',
    app: '迷宮路徑生成演算法、編譯器的程式碼依賴性分析、棋類遊戲電腦步數模擬。' 
  },
  'Dijkstra': { 
    time: 'O(E log V)', 
    space: 'O(V)', 
    desc: '找出單點到所有其他節點的最短路徑，適用於有非負權重的圖。',
    app: '地圖導航軟體 (Google Maps) 路線規劃、電腦網路的 OSPF 路由協定。' 
  },
  'A*': { 
    time: 'O(E)', 
    space: 'O(V)', 
    desc: '結合貪婪最佳優先搜尋與 Dijkstra，利用啟發式函數(Heuristic)大幅減少搜尋空間。',
    app: '戰略遊戲 (英雄聯盟 LOL、星海爭霸) 角色點擊尋路、掃地機器人自主避障。' 
  },
};

export const VisualizerCanvas = ({ array, algorithm, variables }: VisualizerCanvasProps) => {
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
        <h2 className="text-textMain/50 text-sm font-bold uppercase tracking-widest m-0 flex items-center gap-2 group relative cursor-help">
          {algorithm}
          <Info className="w-4 h-4 text-textMain/40 group-hover:text-primary transition-colors" />
          
          {/* 懸浮詳細資訊框 (Tooltip)：顯示演算法描述與生活實際應用 */}
          <div className="absolute left-0 top-full mt-2 w-72 p-3.5 bg-panel/95 backdrop-blur-md border border-white/10 rounded-lg text-xs text-textMain/90 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 normal-case tracking-normal font-normal flex flex-col gap-2">
            <p className="leading-relaxed">{complexities[algorithm].desc}</p>
            <div className="border-t border-white/10 pt-2 mt-1">
              <span className="text-primary font-bold">生活應用：</span>
              <span className="text-textMain/80">{complexities[algorithm].app}</span>
            </div>
          </div>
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
        {array.map((item, index) => {
          // 找出指向當前索引的變數指標 (例如 i, j, minIdx, low, high 等)
          // 並將其轉換為以逗號分隔的字串，以便進行 React.memo 淺層比較優化，避免物件參照變更導致不必要的重繪
          const pointerKeys = ['i', 'j', 'minIdx', 'low', 'high', 'mid', 'pi', 'left', 'right'];
          const activePointers = Object.entries(variables || {})
            .filter(([key, val]) => pointerKeys.includes(key) && val === index)
            .map(([key]) => key);
          const activePointersStr = activePointers.join(',');

          return (
            <Bar 
              key={item.id} 
              value={item.value} 
              state={item.state} 
              maxValue={maxValue}
              containerHeight={containerHeight}
              arrayLength={array.length}
              index={index}
              activePointersStr={activePointersStr}
            />
          );
        })}
      </div>
    </div>
  );
};
