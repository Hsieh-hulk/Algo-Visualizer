import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { VisualizerCanvas } from './components/VisualizerCanvas';
import { GridCanvas } from './components/GridCanvas';
import { useVisualizer } from './hooks/useVisualizer';

import { PseudoCode } from './components/PseudoCode';

function App() {
  const visualizerState = useVisualizer();

  return (
    // 鎖定視窗大小為滿版高度與寬度，禁止全頁面滾動，確保在任何解析度與裝置下都不會出現網頁捲軸，保證大小一致
    <div className="h-screen w-screen bg-background flex flex-col overflow-hidden text-textMain selection:bg-primary/30">
      <Header />
      
      {/* 
        使用 flex-1 與 min-h-0 讓主內容區域自動填滿剩餘高度，
        限制 padding (p-4 md:p-6) 與 gap (gap-4 md:gap-6)，
        並將 overflow-visible 改為 overflow-hidden，解決所有網頁滾動與跑版問題。
      */}
      <main className="flex-1 flex flex-col gap-4 md:gap-6 p-4 md:p-6 max-w-[1600px] w-full mx-auto relative overflow-hidden min-h-0">
        {/* 背景光暈 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-neonPurple/5 rounded-full blur-[100px] pointer-events-none" />

        <ControlPanel 
          {...visualizerState} 
          isPaused={visualizerState.isPaused}
          togglePause={visualizerState.togglePause}
        />
        
        {/* 
          左右並排佈局（中大型螢幕 md 以上為 row，小型行動端為 col），
          使用 min-h-0 與 overflow-hidden 限制子元素高度，防止內容溢出。
        */}
        <div className="flex-1 flex flex-col md:flex-row gap-4 md:gap-6 min-h-0 overflow-hidden">
          {/* 
            虛擬碼面板容器：
            行動端（col）自動使用 flex-1 分配剩餘高度，桌面端（row）則使用固定寬度 md:w-[350px] lg:w-[420px] xl:w-[480px]，
            使用 min-h-0 防止內容擠壓或溢出。
          */}
          <div className="w-full md:w-[350px] lg:w-[420px] xl:w-[480px] md:flex-shrink-0 flex flex-col min-h-0 flex-1 md:flex-initial">
            <PseudoCode 
              algorithm={visualizerState.algorithm} 
              activeLine={visualizerState.activeLine}
              variables={visualizerState.variables}
              description={visualizerState.frames[visualizerState.currentFrameIndex]?.description}
            />
          </div>
          
          {/* 
            畫布容器：使用 flex-1 與 min-h-0 自動填滿所有剩餘的空間，並防止溢出。
          */}
          <div className="flex-1 flex flex-col min-h-0">
            {visualizerState.isPathfinding ? (
              <GridCanvas 
                grid={visualizerState.grid}
                setGrid={visualizerState.setGrid}
                isSorting={visualizerState.isSorting}
                framesLength={visualizerState.frames.length}
                algorithm={visualizerState.algorithm}
              />
            ) : (
              <VisualizerCanvas 
                array={visualizerState.array} 
                algorithm={visualizerState.algorithm}
                variables={visualizerState.variables}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
