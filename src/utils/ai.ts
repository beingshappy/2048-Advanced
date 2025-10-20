import { GameState, move, getAvailableMoves } from './gameLogic';

export const getBestMove = (state: GameState): 'up' | 'down' | 'left' | 'right' | null => {
  const availableMoves = getAvailableMoves(state);
  if (availableMoves.length === 0) return null;

  const moveScores = availableMoves.map(direction => {
    const newState = move(state, direction);
    return {
      direction,
      score: evaluateState(newState),
    };
  });

  moveScores.sort((a, b) => b.score - a.score);
  return moveScores[0].direction;
};

const evaluateState = (state: GameState): number => {
  let score = state.score * 10;

  const grid: (number | null)[][] = Array(4).fill(null).map(() => Array(4).fill(null));
  state.tiles.forEach(tile => {
    grid[tile.row][tile.col] = tile.value;
  });

  let emptyCount = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      if (!grid[row][col]) emptyCount++;
    }
  }
  score += emptyCount * 100;

  const weights = [
    [4, 3, 2, 1],
    [3, 2, 1, 0],
    [2, 1, 0, -1],
    [1, 0, -1, -2],
  ];

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const value = grid[row][col] || 0;
      score += value * weights[row][col];
    }
  }

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const current = grid[row][col] || 0;
      const next = grid[row][col + 1] || 0;
      if (current && next && current === next) {
        score += current * 5;
      }
    }
  }

  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 3; row++) {
      const current = grid[row][col] || 0;
      const next = grid[row + 1][col] || 0;
      if (current && next && current === next) {
        score += current * 5;
      }
    }
  }

  return score;
};
