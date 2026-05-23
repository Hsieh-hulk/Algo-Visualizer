import { Activity } from 'lucide-react';

// 頂部標題列元件 (僅顯示專案標題與圖示)
export const Header = () => {
  return (
    // 調整上下內邊距 (py-3) 以節省垂直空間，並保持左右內邊距 (px-6) 以維持對齊
    <header className="flex items-center gap-3 py-3 px-6 border-b border-white/10 bg-panel/50 backdrop-blur-md shadow-neon-primary/20 relative z-10">
      {/* 專案霓虹發光圖示 */}
      <Activity className="text-primary w-8 h-8 animate-pulse" />
      {/* 專案漸層霓虹標題 */}
      <h1 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-primary to-neonPurple drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]">
        演算法視覺化遊樂場
      </h1>
    </header>
  );
};
