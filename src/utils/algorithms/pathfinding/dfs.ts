import type { Frame, GridNode } from '../../../types';

export const dfs = (initialGrid: GridNode[][]): Frame[] => {
  const frames: Frame[] = [];
  const grid = initialGrid.map(row => row.map(node => ({ ...node })));
  const rows = grid.length;
  const cols = grid[0].length;
  
  let startNode: GridNode | null = null;
  let endNode: GridNode | null = null;
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].type === 'start') startNode = grid[r][c];
      if (grid[r][c].type === 'end') endNode = grid[r][c];
    }
  }
  
  if (!startNode || !endNode) return [];

  const pushFrame = (activeLine: number | null, description?: string) => {
    frames.push({
      array: [],
      grid: grid.map(row => row.map(node => ({ ...node }))),
      activeLine,
      description
    });
  };

  const stack: GridNode[] = [startNode];
  const visited = new Set<string>();
  
  pushFrame(1, `開始 DFS (深度優先搜尋)。從起點開始，沿著一條路徑深入到底。`);

  // 方向：上、右、下、左 (由於是堆疊，為了讓畫面上看起來比較直覺，可能順序會有影響)
  const dRow = [-1, 0, 1, 0];
  const dCol = [0, 1, 0, -1];

  while (stack.length > 0) {
    const current = stack.pop()!;
    
    if (visited.has(current.id)) continue;
    visited.add(current.id);
    
    if (current.type !== 'start' && current.type !== 'end') {
      current.type = 'visited';
    }
    pushFrame(2, `目前正在檢查節點: (${current.row}, ${current.col})`);

    if (current.row === endNode.row && current.col === endNode.col) {
      pushFrame(3, `抵達終點！開始回溯路徑 (不一定是最佳路徑)。`);
      
      // 回溯路徑
      let curr = current;
      const path: GridNode[] = [];
      while (curr.previousNode) {
        path.unshift(curr);
        curr = grid[curr.previousNode.row][curr.previousNode.col];
      }
      for (const node of path) {
        if (node.type !== 'end' && node.type !== 'start') {
          node.type = 'path';
          pushFrame(4, `標記路徑。`);
        }
      }
      pushFrame(null, `DFS 搜尋完成！`);
      return frames;
    }

    // 將相鄰節點加入堆疊。為了讓視覺效果先探索上方或右方，這裡我們反向加入
    for (let i = 3; i >= 0; i--) {
      const nRow = current.row + dRow[i];
      const nCol = current.col + dCol[i];
      
      if (nRow >= 0 && nRow < rows && nCol >= 0 && nCol < cols) {
        const neighbor = grid[nRow][nCol];
        if (!visited.has(neighbor.id) && neighbor.type !== 'wall') {
          // DFS 中 previousNode 只紀錄從哪裡過來，不一定是全局最佳解
          neighbor.previousNode = { row: current.row, col: current.col };
          stack.push(neighbor);
          if (neighbor.type !== 'end' && neighbor.type !== 'start') {
            neighbor.type = 'exploring';
          }
          pushFrame(5, `發現相鄰節點: (${nRow}, ${nCol})，將其推入堆疊以供深入探索。`);
        }
      }
    }
  }

  pushFrame(null, `遍歷結束，無法找到抵達終點的路徑。`);
  return frames;
};
