import { motion } from 'framer-motion';
import type { ElementState } from '../types';

interface BarProps {
  value: number;
  state: ElementState;
  maxValue: number;
  containerHeight: number;
  arrayLength: number;
  index: number;
  variables: Record<string, string | number>;
}

export const Bar = ({ value, state, maxValue, containerHeight, arrayLength, index, variables }: BarProps) => {
  // 用容器的實際像素高度來計算柱子高度
  const barHeight = (value / maxValue) * containerHeight;
  
  // 優化：當資料量過大時，停用 framer-motion 改用純 CSS 以保持流暢度
  const isHighData = arrayLength > 50;

  // 根據狀態決定顏色與發光效果
  const getBarStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      height: barHeight,
    };

    switch (state) {
      case 'comparing':
        return { ...base, backgroundColor: '#ff003c', boxShadow: '0 0 15px #ff003c, 0 0 30px #ff003c44' };
      case 'sorted':
        return { ...base, backgroundColor: '#39ff14', boxShadow: '0 0 15px #39ff14, 0 0 30px #39ff1444' };
      case 'pivot':
        return { ...base, backgroundColor: '#b026ff', boxShadow: '0 0 15px #b026ff, 0 0 30px #b026ff44' };
      case 'swapping':
        return { ...base, backgroundColor: '#fefe33', boxShadow: '0 0 15px #fefe33, 0 0 30px #fefe3344' };
      default:
        return { ...base, backgroundColor: 'rgba(0, 240, 255, 0.6)', boxShadow: '0 0 5px #00f0ff' };
    }
  };

  // 找出指向當前索引的變數指標 (例如 i, j, mid, low, high 等)
  const pointerKeys = ['i', 'j', 'minIdx', 'low', 'high', 'mid', 'pi', 'left', 'right'];
  const activePointers = Object.entries(variables || {})
    .filter(([key, val]) => pointerKeys.includes(key) && val === index)
    .map(([key]) => key);

  const getPointerBadgeColor = (key: string) => {
    if (key === 'i' || key === 'low') return 'bg-primary text-black';
    if (key === 'j' || key === 'high') return 'bg-secondary text-black';
    if (key === 'mid' || key === 'minIdx' || key === 'pi') return 'bg-neonPurple text-white';
    return 'bg-white text-black';
  };

  const renderDecorations = () => (
    <>
      {/* 上方資訊區：變數指標與數值 */}
      <div className="absolute bottom-full left-0 w-full flex flex-col items-center pb-1 gap-0.5 pointer-events-none z-30">
        {activePointers.map(ptr => (
          <span key={ptr} className={`font-mono font-bold text-[9px] px-1 rounded shadow-lg animate-pulse ${getPointerBadgeColor(ptr)}`}>
            {ptr}
          </span>
        ))}
        {arrayLength <= 35 && (
          <span className="text-[10px] sm:text-xs text-white/90 font-mono font-bold drop-shadow-md">
            {value}
          </span>
        )}
      </div>

      {/* 下方資訊區：陣列索引 */}
      {arrayLength <= 35 && (
        <div className="absolute top-full left-0 w-full pt-1 text-center text-[9px] text-textMain/40 font-mono pointer-events-none">
          {index}
        </div>
      )}
    </>
  );

  if (isHighData) {
    return (
      <div
        className="flex-1 mx-[1px] transition-all duration-150 relative"
        style={{ ...getBarStyle(), transitionProperty: 'height, background-color, box-shadow' }}
      >
        {renderDecorations()}
      </div>
    );
  }

  return (
    <motion.div
      layout
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 30,
        mass: 1,
      }}
      className="flex-1 mx-[1px] transition-colors duration-200 relative"
      style={getBarStyle()}
    >
      {renderDecorations()}
    </motion.div>
  );
};
