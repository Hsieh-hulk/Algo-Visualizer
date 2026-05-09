import { motion } from 'framer-motion';
import type { ElementState } from '../types';

interface BarProps {
  value: number;
  state: ElementState;
  maxValue: number;
  containerHeight: number;
}

export const Bar = ({ value, state, maxValue, containerHeight }: BarProps) => {
  // 用容器的實際像素高度來計算柱子高度
  const barHeight = (value / maxValue) * containerHeight;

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

  return (
    <motion.div
      layout
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 30,
        mass: 1,
      }}
      className="flex-1 mx-[1px] transition-colors duration-200"
      style={getBarStyle()}
    />
  );
};
