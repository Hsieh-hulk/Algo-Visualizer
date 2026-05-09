import type { ArrayElement } from '../types';

// 延遲函數，用於控制動畫速度
export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 產生隨機整數
export const getRandomInt = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// 產生隨機陣列
export const generateRandomArray = (size: number): ArrayElement[] => {
  return Array.from({ length: size }, (_, i) => ({
    value: getRandomInt(10, 100),
    id: `id-${i}-${Date.now()}-${Math.random()}`,
    state: 'default',
  }));
};
