export type Tile = {
  id: string;
  value: number;
  position: { row: number; col: number };
  mergedFrom?: string[];
  isNew?: boolean;
};

export type Direction = 'up' | 'down' | 'left' | 'right';

export const createEmptyGrid = (): (Tile | null)[][] => {
  return Array(4).fill(null).map(() => Array(4).fill(null));
};

export const addRandomTile = (grid: (Tile | null)[][]): (Tile | null)[][] => {
  const emptyCells: { row: number; col: number }[] = [];
  
  grid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (!cell) {
        emptyCells.push({ row: rowIndex, col: colIndex });
      }
    });
  });

  if (emptyCells.length === 0) return grid;

  const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const value = Math.random() < 0.9 ? 2 : 4;
  
  const newGrid = grid.map(r => [...r]);
  newGrid[row][col] = {
    id: `${Date.now()}-${Math.random()}`,
    value,
    position: { row, col },
    isNew: true
  };

  return newGrid;
};

export const initializeGame = (): (Tile | null)[][] => {
  let grid = createEmptyGrid();
  grid = addRandomTile(grid);
  grid = addRandomTile(grid);
  return grid;
};

const rotateGrid = (grid: (Tile | null)[][]): (Tile | null)[][] => {
  const n = grid.length;
  return grid[0].map((_, i) => grid.map(row => row[i]).reverse());
};

const slideAndMergeRow = (row: (Tile | null)[]): { row: (Tile | null)[], score: number } => {
  const nonNull = row.filter(cell => cell !== null) as Tile[];
  const merged: (Tile | null)[] = [];
  let score = 0;
  let i = 0;

  while (i < nonNull.length) {
    if (i + 1 < nonNull.length && nonNull[i].value === nonNull[i + 1].value) {
      const newValue = nonNull[i].value * 2;
      merged.push({
        id: `merged-${Date.now()}-${Math.random()}`,
        value: newValue,
        position: nonNull[i].position,
        mergedFrom: [nonNull[i].id, nonNull[i + 1].id]
      });
      score += newValue;
      i += 2;
    } else {
      merged.push(nonNull[i]);
      i++;
    }
  }

  while (merged.length < 4) {
    merged.push(null);
  }

  return { row: merged, score };
};

export const move = (grid: (Tile | null)[][], direction: Direction): { grid: (Tile | null)[][], moved: boolean, score: number } => {
  let rotations = 0;
  let workingGrid = grid.map(row => [...row]);

  // Rotate grid so we always slide left
  switch (direction) {
    case 'up':
      rotations = 3;
      break;
    case 'right':
      rotations = 2;
      break;
    case 'down':
      rotations = 1;
      break;
    case 'left':
      rotations = 0;
      break;
  }

  for (let i = 0; i < rotations; i++) {
    workingGrid = rotateGrid(workingGrid);
  }

  let totalScore = 0;
  const newGrid: (Tile | null)[][] = [];
  
  workingGrid.forEach((row, rowIndex) => {
    const { row: newRow, score } = slideAndMergeRow(row);
    totalScore += score;
    newGrid.push(newRow.map((tile, colIndex) => {
      if (tile) {
        return { ...tile, position: { row: rowIndex, col: colIndex }, isNew: false };
      }
      return null;
    }));
  });

  // Rotate back
  let resultGrid = newGrid;
  for (let i = 0; i < (4 - rotations) % 4; i++) {
    resultGrid = rotateGrid(resultGrid);
  }

  // Update positions after rotation
  resultGrid = resultGrid.map((row, rowIndex) =>
    row.map((tile, colIndex) => {
      if (tile) {
        return { ...tile, position: { row: rowIndex, col: colIndex } };
      }
      return null;
    })
  );

  const moved = JSON.stringify(grid) !== JSON.stringify(resultGrid);

  return { grid: resultGrid, moved, score: totalScore };
};

export const canMove = (grid: (Tile | null)[][]): boolean => {
  // Check if any empty cells
  for (let row of grid) {
    if (row.some(cell => cell === null)) return true;
  }

  // Check if any adjacent tiles can merge
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const current = grid[i][j];
      if (!current) continue;

      // Check right
      if (j < 3 && grid[i][j + 1]?.value === current.value) return true;
      // Check down
      if (i < 3 && grid[i + 1][j]?.value === current.value) return true;
    }
  }

  return false;
};

export const hasWon = (grid: (Tile | null)[][]): boolean => {
  return grid.some(row => row.some(cell => cell?.value === 2048));
};
