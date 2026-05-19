import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { VisualizerCanvas } from './components/VisualizerCanvas';
import { GridCanvas } from './components/GridCanvas';
import { useVisualizer } from './hooks/useVisualizer';

import { PseudoCode } from './components/PseudoCode';

function App() {
  const visualizerState = useVisualizer();

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden text-textMain selection:bg-primary/30">
      <Header />
      
      <main className="flex-1 flex flex-col gap-6 p-6 max-w-[1600px] w-full mx-auto relative h-[calc(100vh-80px)]">
        {/* 背景光暈 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-neonPurple/5 rounded-full blur-[100px] pointer-events-none" />

        <ControlPanel 
          {...visualizerState} 
          isPaused={visualizerState.isPaused}
          togglePause={visualizerState.togglePause}
        />
        
        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          <div className="w-full xl:w-[500px] xl:flex-shrink-0 flex flex-col min-h-[300px] xl:min-h-0">
            <PseudoCode 
              algorithm={visualizerState.algorithm} 
              activeLine={visualizerState.activeLine}
              variables={visualizerState.variables}
              description={visualizerState.frames[visualizerState.currentFrameIndex]?.description}
            />
          </div>
          
          <div className="flex-1 flex flex-col min-h-[400px] xl:min-h-0">
            {visualizerState.isPathfinding ? (
              <GridCanvas 
                grid={visualizerState.grid}
                setGrid={visualizerState.setGrid}
                isSorting={visualizerState.isSorting}
                framesLength={visualizerState.frames.length}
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
