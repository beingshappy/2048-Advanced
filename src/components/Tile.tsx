import { motion } from 'framer-motion';
import { Tile as TileType } from '../utils/gameLogic';
import { useEffect, useState, useRef } from 'react';

interface TileProps {
  tile: TileType;
}

export const Tile = ({ tile }: TileProps) => {
  const [cellSize, setCellSize] = useState(100);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateSize = () => {
      const container = document.querySelector('.tiles-container');
      if (container) {
        const width = container.clientWidth;
        const size = (width - 45) / 4;
        setCellSize(size);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const getPosition = () => {
    return {
      x: tile.col * cellSize + tile.col * 15,
      y: tile.row * cellSize + tile.row * 15,
    };
  };

  const position = getPosition();

  return (
    <motion.div
      ref={containerRef}
      className={`tile tile-${tile.value}`}
      style={{
        width: cellSize,
        height: cellSize,
      }}
      initial={tile.isNew ? { scale: 0, x: position.x, y: position.y } : false}
      animate={{
        x: position.x,
        y: position.y,
        scale: 1,
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }}
    >
      {tile.value}
    </motion.div>
  );
};
