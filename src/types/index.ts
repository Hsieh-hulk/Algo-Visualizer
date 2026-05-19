export type ElementState = 'default' | 'comparing' | 'sorted' | 'pivot' | 'swapping';

export interface ArrayElement {
  value: number;
  id: string; // 用於 Framer Motion 的 layoutId，確保元素唯一性
  state: ElementState;
}

export type NodeType = 'empty' | 'wall' | 'start' | 'end' | 'visited' | 'path' | 'exploring';

export interface GridNode {
  row: number;
  col: number;
  type: NodeType;
  id: string;
  distance?: number;
  f?: number;
  g?: number;
  h?: number;
  previousNode?: { row: number, col: number } | null;
}

export type AlgorithmType = 
  | 'Bubble Sort' 
  | 'Quick Sort' 
  | 'Merge Sort'
  | 'Selection Sort'
  | 'Insertion Sort'
  | 'Heap Sort'
  | 'Shell Sort'
  | 'Radix Sort'
  | 'Linear Search'
  | 'Binary Search'
  | 'BFS'
  | 'DFS'
  | 'Dijkstra'
  | 'A*';

export interface VisualizerState {
  array: ArrayElement[];
  grid: GridNode[][];
  isSorting: boolean;
  speed: number;
  arraySize: number;
  algorithm: AlgorithmType;
}

export interface Frame {
  array: ArrayElement[];
  grid?: GridNode[][];
  activeLine: number | null;
  variables?: Record<string, string | number>;
  description?: string;
}

export type ArrayMode = 'Random' | 'Nearly Sorted' | 'Reversed' | 'Few Unique' | 'Custom';
export type GridMode = 'Empty' | 'Random Walls' | 'Maze';
