export interface Tile {
  id: string;
  value: number;
  row: number;
  col: number;
  mergedFrom?: Tile[];
  isNew?: boolean;
}

export interface GameState {
  tiles: Tile[];
  score: number;
  gameOver: boolean;
  won: boolean;
}

export const GRID_SIZE = 4;

export const createEmptyGrid = (): (Tile | null)[][] => {
  return Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));
};

export const initializeGame = (): GameState => {
  const tiles: Tile[] = [];
  addRandomTile(tiles);
  addRandomTile(tiles);
  return {
    tiles,
    score: 0,
    gameOver: false,
    won: false,
  };
};

export const addRandomTile = (tiles: Tile[]): void => {
  const grid = tilesToGrid(tiles);
  const emptyCells: { row: number; col: number }[] = [];

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (!grid[row][col]) {
        emptyCells.push({ row, col });
      }
    }
  }

  if (emptyCells.length > 0) {
    const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const value = Math.random() < 0.9 ? 2 : 4;
    tiles.push({
      id: `${Date.now()}-${Math.random()}`,
      value,
      row,
      col,
      isNew: true,
    });
  }
};

export const tilesToGrid = (tiles: Tile[]): (Tile | null)[][] => {
  const grid = createEmptyGrid();
  tiles.forEach(tile => {
    grid[tile.row][tile.col] = tile;
  });
  return grid;
};

const moveTile = (tile: Tile, row: number, col: number): Tile => {
  return { ...tile, row, col };
};

const mergeTiles = (tile1: Tile, tile2: Tile): Tile => {
  return {
    ...tile1,
    value: tile1.value * 2,
    mergedFrom: [tile1, tile2],
  };
};

export const move = (state: GameState, direction: 'up' | 'down' | 'left' | 'right'): GameState => {
  let newTiles: Tile[] = [...state.tiles];
  let score = state.score;
  let moved = false;

  const grid = tilesToGrid(newTiles);
  const vector = getVector(direction);
  const traversals = buildTraversals(direction);

  const resultTiles: Tile[] = [];
  const mergedPositions = new Set<string>();

  traversals.row.forEach(row => {
    traversals.col.forEach(col => {
      const tile = grid[row][col];
      if (!tile) return;

      let currentRow = row;
      let currentCol = col;
      let nextRow = currentRow + vector.row;
      let nextCol = currentCol + vector.col;

      while (
        nextRow >= 0 && nextRow < GRID_SIZE &&
        nextCol >= 0 && nextCol < GRID_SIZE
      ) {
        const nextTile = grid[nextRow][nextCol];
        if (nextTile) {
          break;
        }
        currentRow = nextRow;
        currentCol = nextCol;
        nextRow = currentRow + vector.row;
        nextCol = currentCol + vector.col;
      }

      const nextTile = grid[currentRow + vector.row]?.[currentCol + vector.col];
      const posKey = `${currentRow + vector.row}-${currentCol + vector.col}`;

      if (
        nextTile &&
        nextTile.value === tile.value &&
        !mergedPositions.has(posKey)
      ) {
        const merged = mergeTiles(tile, nextTile);
        merged.row = currentRow + vector.row;
        merged.col = currentCol + vector.col;
        resultTiles.push(merged);
        mergedPositions.add(posKey);
        score += merged.value;
        moved = true;
        grid[row][col] = null;
        grid[merged.row][merged.col] = merged;
      } else {
        if (currentRow !== row || currentCol !== col) {
          moved = true;
        }
        const movedTile = moveTile(tile, currentRow, currentCol);
        resultTiles.push(movedTile);
        grid[row][col] = null;
        grid[currentRow][currentCol] = movedTile;
      }
    });
  });

  if (!moved) {
    return state;
  }

  addRandomTile(resultTiles);

  const gameOver = isGameOver(resultTiles);
  const won = state.won || resultTiles.some(tile => tile.value === 2048);

  return {
    tiles: resultTiles,
    score,
    gameOver,
    won,
  };
};

const getVector = (direction: 'up' | 'down' | 'left' | 'right') => {
  const vectors = {
    up: { row: -1, col: 0 },
    down: { row: 1, col: 0 },
    left: { row: 0, col: -1 },
    right: { row: 0, col: 1 },
  };
  return vectors[direction];
};

const buildTraversals = (direction: 'up' | 'down' | 'left' | 'right') => {
  const traversals = {
    row: Array.from({ length: GRID_SIZE }, (_, i) => i),
    col: Array.from({ length: GRID_SIZE }, (_, i) => i),
  };

  if (direction === 'down') {
    traversals.row = traversals.row.reverse();
  }
  if (direction === 'right') {
    traversals.col = traversals.col.reverse();
  }

  return traversals;
};

export const isGameOver = (tiles: Tile[]): boolean => {
  const grid = tilesToGrid(tiles);

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (!grid[row][col]) return false;

      const tile = grid[row][col]!;
      if (
        (row < GRID_SIZE - 1 && grid[row + 1][col]?.value === tile.value) ||
        (col < GRID_SIZE - 1 && grid[row][col + 1]?.value === tile.value)
      ) {
        return false;
      }
    }
  }

  return true;
};

export const canMove = (tiles: Tile[]): boolean => {
  return !isGameOver(tiles);
};

export const getAvailableMoves = (state: GameState): ('up' | 'down' | 'left' | 'right')[] => {
  const moves: ('up' | 'down' | 'left' | 'right')[] = [];
  const directions: ('up' | 'down' | 'left' | 'right')[] = ['up', 'down', 'left', 'right'];

  directions.forEach(direction => {
    const newState = move(state, direction);
    if (newState !== state) {
      moves.push(direction);
    }
  });

  return moves;
};
