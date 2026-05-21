import type { Frame, GridNode } from '../../../types';

/**
 * Dijkstra 尋路演算法
 * @param initialGrid 初始網格狀態
 * @returns 影格陣列，用於逐步展示動畫
 */
export const dijkstra = (initialGrid: GridNode[][]): Frame[] => {
  const frames: Frame[] = [];
  // 深拷貝網格，避免直接修改狀態
  const grid = initialGrid.map(row => row.map(node => ({ ...node })));
  const rows = grid.length;
  const cols = grid[0].length;
  
  let startNode: GridNode | null = null;
  let endNode: GridNode | null = null;
  
  // 尋找起點與終點
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].type === 'start') startNode = grid[r][c];
      if (grid[r][c].type === 'end') endNode = grid[r][c];
    }
  }
  
  if (!startNode || !endNode) return [];

  // 輔助函式：產生一個影格並推入 frames 陣列
  const pushFrame = (activeLine: number | null, description?: string) => {
    frames.push({
      array: [], // 尋路模式不使用一維陣列
      grid: grid.map(row => row.map(node => ({ ...node }))),
      activeLine,
      description
    });
  };

  // 初始化未走訪節點集合
  const unvisitedNodes: GridNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      grid[r][c].distance = Infinity;
      grid[r][c].previousNode = null;
      unvisitedNodes.push(grid[r][c]);
    }
  }

  // 設定起點的距離為 0
  const start = grid[startNode.row][startNode.col];
  start.distance = 0;

  // 影格 1：初始化
  pushFrame(1, '初始化所有節點距離為無限大，並將起點距離設為 0。');

  // 定義方向：上、右、下、左
  const dRow = [-1, 0, 1, 0];
  const dCol = [0, 1, 0, -1];

  const visitedSet = new Set<string>();

  // 影格 2：進入主要迴圈
  pushFrame(2, '開始尋路迴圈，只要還有未走訪的節點就繼續執行。');

  while (unvisitedNodes.length > 0) {
    // 找出未走訪節點中距離最小的
    let closestNode: GridNode | null = null;
    let closestIndex = -1;
    let minDistance = Infinity;

    for (let i = 0; i < unvisitedNodes.length; i++) {
      const node = unvisitedNodes[i];
      if (node.distance !== undefined && node.distance < minDistance) {
        minDistance = node.distance;
        closestNode = node;
        closestIndex = i;
      }
    }

    // 如果最小距離是無限大，代表剩餘節點皆不可達，尋路失敗
    if (!closestNode || minDistance === Infinity) {
      pushFrame(null, '遍歷結束，無法找到可抵達終點的路徑。');
      break;
    }

    // 從未走訪清單中移除
    unvisitedNodes.splice(closestIndex, 1);
    visitedSet.add(closestNode.id);

    // 標記目前節點為已走訪（起點與終點保持原樣以維護視覺）
    if (closestNode.type !== 'start' && closestNode.type !== 'end') {
      closestNode.type = 'visited';
    }

    // 影格 3：選出當前距離最小的節點
    pushFrame(3, `取出當前距離最小的節點：(${closestNode.row}, ${closestNode.col})，距離為 ${closestNode.distance}`);

    // 如果目前節點就是終點，代表尋路成功
    if (closestNode.row === endNode.row && closestNode.col === endNode.col) {
      // 影格 4：準備開始回溯最短路徑
      pushFrame(4, '成功抵達終點！開始沿著記錄的 previousNode 回溯最短路徑。');
      
      // 回溯最短路徑
      let curr = closestNode;
      const path: GridNode[] = [];
      while (curr.previousNode) {
        path.unshift(curr);
        curr = grid[curr.previousNode.row][curr.previousNode.col];
      }
      
      // 逐步在畫面上標記路徑
      for (const node of path) {
        if (node.type !== 'end' && node.type !== 'start') {
          node.type = 'path';
          pushFrame(4, `標記路徑節點：(${node.row}, ${node.col})`);
        }
      }
      
      pushFrame(null, 'Dijkstra 最短路徑搜尋完成！');
      return frames;
    }

    // 走訪鄰近的 4 個方向
    for (let i = 0; i < 4; i++) {
      const nRow = closestNode.row + dRow[i];
      const nCol = closestNode.col + dCol[i];

      // 邊界檢查
      if (nRow >= 0 && nRow < rows && nCol >= 0 && nCol < cols) {
        const neighbor = grid[nRow][nCol];
        
        // 排除已走訪節點及牆壁
        if (!visitedSet.has(neighbor.id) && neighbor.type !== 'wall') {
          // 計算新的暫定距離（當前距離 + 邊權重 1）
          const alt = (closestNode.distance ?? 0) + 1;
          
          // 如果新距離小於原有距離，則進行更新
          if (neighbor.distance === undefined || alt < neighbor.distance) {
            neighbor.distance = alt;
            neighbor.previousNode = { row: closestNode.row, col: closestNode.col };
            
            if (neighbor.type !== 'end' && neighbor.type !== 'start') {
              neighbor.type = 'exploring';
            }
            
            // 影格 5-9：更新鄰居節點狀態與距離
            pushFrame(8, `更新鄰近節點 (${nRow}, ${nCol}) 的最短距離為 ${alt}`);
          }
        }
      }
    }
  }

  return frames;
};
