import type { Frame, GridNode } from '../../../types';

/**
 * A* 尋路演算法
 * @param initialGrid 初始網格狀態
 * @returns 影格陣列，用於逐步展示動畫
 */
export const astar = (initialGrid: GridNode[][]): Frame[] => {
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

  // 啟發式估計函數：曼哈頓距離
  const getHeuristic = (nodeA: GridNode, nodeB: GridNode) => {
    return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
  };

  // 初始化所有節點的成本參數
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      grid[r][c].g = Infinity;
      grid[r][c].f = Infinity;
      grid[r][c].h = getHeuristic(grid[r][c], endNode);
      grid[r][c].previousNode = null;
    }
  }

  // 起點的實際成本為 0，預估總成本等於其與終點的啟發式距離
  const start = grid[startNode.row][startNode.col];
  start.g = 0;
  start.f = start.h;

  // 開啟清單 (Open Set)，儲存待評估的節點
  const openSet: GridNode[] = [start];
  // 關閉清單 (Closed Set)，儲存已評估的節點
  const closedSet = new Set<string>();

  // 影格 1：初始化
  pushFrame(1, `初始化 A* 演算法：起點 g=0, h=${start.h}, f=${start.f}，加入開啟清單。`);

  // 定義方向：上、右、下、左
  const dRow = [-1, 0, 1, 0];
  const dCol = [0, 1, 0, -1];

  // 影格 2：進入主要迴圈
  pushFrame(2, '開始尋路迴圈，只要開啟清單內還有節點就繼續執行。');

  while (openSet.length > 0) {
    // 尋找 openSet 中估計總成本 fScore 最小的節點。fScore 相同時，優先選擇 hScore 較小（離終點較近）的節點。
    let closestNode = openSet[0];
    let closestIndex = 0;

    for (let i = 1; i < openSet.length; i++) {
      const node = openSet[i];
      if (node.f! < closestNode.f! || (node.f! === closestNode.f! && node.h! < closestNode.h!)) {
        closestNode = node;
        closestIndex = i;
      }
    }

    // 從開啟清單中移除，並加入關閉清單
    openSet.splice(closestIndex, 1);
    closedSet.add(closestNode.id);

    // 標記為已訪問（起點與終點保持原樣以維護視覺）
    if (closestNode.type !== 'start' && closestNode.type !== 'end') {
      closestNode.type = 'visited';
    }

    // 影格 3：取出並標記為目前節點
    pushFrame(3, `取出開啟清單中估計總成本最小的節點：(${closestNode.row}, ${closestNode.col})，f=${closestNode.f} (g=${closestNode.g}, h=${closestNode.h})`);

    // 如果目前節點就是終點，代表尋路成功
    if (closestNode.row === endNode.row && closestNode.col === endNode.col) {
      // 影格 4：準備開始回溯最短路徑
      pushFrame(4, '成功抵達終點！開始沿著記錄的 previousNode 回溯最短路徑。');
      
      // 回溯路徑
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
      
      pushFrame(null, 'A* 最短路徑搜尋完成！');
      return frames;
    }

    // 走訪鄰近的 4 個方向
    for (let i = 0; i < 4; i++) {
      const nRow = closestNode.row + dRow[i];
      const nCol = closestNode.col + dCol[i];

      // 邊界檢查
      if (nRow >= 0 && nRow < rows && nCol >= 0 && nCol < cols) {
        const neighbor = grid[nRow][nCol];
        
        // 排除已評估節點與牆壁
        if (closedSet.has(neighbor.id) || neighbor.type === 'wall') continue;

        // 計算從起點經由目前節點到達此鄰居節點的 g 成本（距離為 1）
        const tentativeG = closestNode.g! + 1;

        const inOpenSet = openSet.some(node => node.id === neighbor.id);

        // 如果這條路徑比之前記錄的更優，或者鄰居節點尚未探索過
        if (tentativeG < neighbor.g! || !inOpenSet) {
          neighbor.previousNode = { row: closestNode.row, col: closestNode.col };
          neighbor.g = tentativeG;
          neighbor.h = getHeuristic(neighbor, endNode);
          neighbor.f = neighbor.g + neighbor.h;

          // 若不在開啟清單內，將其加入
          if (!inOpenSet) {
            openSet.push(neighbor);
            if (neighbor.type !== 'end' && neighbor.type !== 'start') {
              neighbor.type = 'exploring';
            }
            // 影格 5-11：發現新節點並加入開啟清單
            pushFrame(11, `發現鄰近節點 (${nRow}, ${nCol})，估算成本：g=${neighbor.g}, h=${neighbor.h}, f=${neighbor.f}，加入開啟清單`);
          } else {
            // 影格 5-11：已在清單中，但發現了更好的路徑，更新其成本
            pushFrame(11, `更新已在開啟清單中的節點 (${nRow}, ${nCol}) 的更優成本：g=${neighbor.g}, f=${neighbor.f}`);
          }
        }
      }
    }
  }

  pushFrame(null, '搜尋結束，無法找到抵達終點的路徑。');
  return frames;
};
