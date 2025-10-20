import { GRID_SIZE } from '../utils/gameLogic';

export const Grid = () => {
  const cells = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      cells.push(
        <div
          key={`${row}-${col}`}
          className="grid-cell"
        />
      );
    }
  }

  return <div className="grid-container">{cells}</div>;
};
