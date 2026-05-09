import { Activity } from 'lucide-react';

export const Header = () => {
  return (
    <header className="flex items-center gap-3 p-6 border-b border-white/10 bg-panel/50 backdrop-blur-md shadow-neon-primary/20 relative z-10">
      <Activity className="text-primary w-8 h-8 animate-pulse" />
      <h1 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-primary to-neonPurple drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]">
        演算法視覺化遊樂場
      </h1>
    </header>
  );
};
