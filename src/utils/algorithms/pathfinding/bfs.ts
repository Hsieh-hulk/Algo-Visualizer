import type { Frame, GridNode } from '../../../types';

export const bfs = (initialGrid: GridNode[][]): Frame[] => {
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
      array: [], // 不使用陣列
      grid: grid.map(row => row.map(node => ({ ...node }))),
      activeLine,
      description
    });
  };

  const queue: GridNode[] = [startNode];
  const visited = new Set<string>();
  visited.add(startNode.id);
  
  pushFrame(1, `開始 BFS (廣度優先搜尋)。從起點開始，像水波一樣向外擴散。`);

  // 方向：上、右、下、左
  const dRow = [-1, 0, 1, 0];
  const dCol = [0, 1, 0, -1];

  while (queue.length > 0) {
    const current = queue.shift()!;
    
    if (current.type !== 'start' && current.type !== 'end') {
      current.type = 'visited';
    }
    pushFrame(2, `目前正在檢查節點: (${current.row}, ${current.col})`);

    if (current.row === endNode.row && current.col === endNode.col) {
      pushFrame(3, `抵達終點！開始回溯最短路徑。`);
      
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
          pushFrame(4, `標記最短路徑。`);
        }
      }
      pushFrame(null, `BFS 搜尋完成！`);
      return frames;
    }

    for (let i = 0; i < 4; i++) {
      const nRow = current.row + dRow[i];
      const nCol = current.col + dCol[i];
      
      if (nRow >= 0 && nRow < rows && nCol >= 0 && nCol < cols) {
        const neighbor = grid[nRow][nCol];
        if (!visited.has(neighbor.id) && neighbor.type !== 'wall') {
          visited.add(neighbor.id);
          neighbor.previousNode = { row: current.row, col: current.col };
          queue.push(neighbor);
          if (neighbor.type !== 'end') {
            neighbor.type = 'exploring';
          }
          pushFrame(5, `發現相鄰節點: (${nRow}, ${nCol})，將其加入佇列以供後續探索。`);
        }
      }
    }
  }

  pushFrame(null, `遍歷結束，無法找到抵達終點的路徑。`);
  return frames;
};
