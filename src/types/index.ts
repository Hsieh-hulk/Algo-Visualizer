export type ElementState = 'default' | 'comparing' | 'sorted' | 'pivot' | 'swapping';

export interface ArrayElement {
  value: number;
  id: string; // 用於 Framer Motion 的 layoutId，確保元素唯一性
  state: ElementState;
}

export type AlgorithmType = 
  | 'Bubble Sort' 
  | 'Quick Sort' 
  | 'Merge Sort'
  | 'Selection Sort'
  | 'Insertion Sort'
  | 'Heap Sort'
  | 'Shell Sort'
  | 'Radix Sort';

export interface VisualizerState {
  array: ArrayElement[];
  isSorting: boolean;
  speed: number;
  arraySize: number;
  algorithm: AlgorithmType;
}
