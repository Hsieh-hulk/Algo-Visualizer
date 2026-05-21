import type { ArrayElement, AlgorithmType, Frame, GridNode } from '../types';
import { 
  bubbleSort, 
  quickSort, 
  mergeSort,
  selectionSort,
  insertionSort,
  heapSort,
  shellSort,
  radixSort,
  linearSearch,
  binarySearch
} from '../utils/algorithms';
// 匯入尋路演算法（包含 BFS、DFS、Dijkstra、A*）
import { bfs, dfs, dijkstra, astar } from '../utils/algorithms/pathfinding';


export type WorkerMessage = {
  id: string;
  algorithm: AlgorithmType;
  array: ArrayElement[];
  grid?: GridNode[][];
  searchTarget?: number;
};

export type WorkerResponse = {
  id: string;
  frames: Frame[];
};

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const { id, algorithm, array, grid, searchTarget } = e.data;
  
  let generatedFrames: Frame[] = [];
  
  switch (algorithm) {
    case 'Bubble Sort':
      generatedFrames = bubbleSort(array);
      break;
    case 'Selection Sort':
      generatedFrames = selectionSort(array);
      break;
    case 'Insertion Sort':
      generatedFrames = insertionSort(array);
      break;
    case 'Quick Sort':
      generatedFrames = quickSort(array);
      break;
    case 'Merge Sort':
      generatedFrames = mergeSort(array);
      break;
    case 'Heap Sort':
      generatedFrames = heapSort(array);
      break;
    case 'Shell Sort':
      generatedFrames = shellSort(array);
      break;
    case 'Radix Sort':
      generatedFrames = radixSort(array);
      break;
    case 'Linear Search':
      generatedFrames = linearSearch(array, searchTarget || 50);
      break;
    case 'Binary Search': {
      // Worker 內部處理自動排序
      const isSorted = array.every((val, i, arr) => i === 0 || arr[i - 1].value <= val.value);
      if (!isSorted) {
        const sortFrames = quickSort(array);
        const lastSortedArray = sortFrames[sortFrames.length - 1].array.map(item => ({
          ...item,
          state: 'default' as const
        }));
        const searchFrames = binarySearch(lastSortedArray, searchTarget || 50);
        generatedFrames = [...sortFrames, ...searchFrames];
      } else {
        generatedFrames = binarySearch(array, searchTarget || 50);
      }
      break;
    }
    case 'BFS':
      if (grid) generatedFrames = bfs(grid);
      break;
    case 'DFS':
      if (grid) generatedFrames = dfs(grid);
      break;
    case 'Dijkstra':
      // 執行 Dijkstra 尋路並產生影格
      if (grid) generatedFrames = dijkstra(grid);
      break;
    case 'A*':
      // 執行 A* 尋路並產生影格
      if (grid) generatedFrames = astar(grid);
      break;
  }

  // 傳回計算好的影格
  self.postMessage({ id, frames: generatedFrames } as WorkerResponse);
};
