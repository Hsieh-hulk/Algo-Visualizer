import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { VisualizerCanvas } from './components/VisualizerCanvas';
import { useVisualizer } from './hooks/useVisualizer';

function App() {
  const visualizerState = useVisualizer();

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden text-textMain selection:bg-primary/30">
      <Header />
      
      <main className="flex-1 flex flex-col gap-6 p-6 max-w-7xl w-full mx-auto relative h-[calc(100vh-80px)]">
        {/* 背景光暈 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-neonPurple/5 rounded-full blur-[100px] pointer-events-none" />

        <ControlPanel {...visualizerState} />
        
        <VisualizerCanvas array={visualizerState.array} />
      </main>
    </div>
  );
}

export default App;
