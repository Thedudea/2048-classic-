import { Tile as TileType } from '@/lib/gameLogic';
import { useEffect, useState } from 'react';

interface TileProps {
  tile: TileType;
}

const getTileColor = (value: number): string => {
  const colors: { [key: number]: string } = {
    2: 'hsl(var(--tile-2))',
    4: 'hsl(var(--tile-4))',
    8: 'hsl(var(--tile-8))',
    16: 'hsl(var(--tile-16))',
    32: 'hsl(var(--tile-32))',
    64: 'hsl(var(--tile-64))',
    128: 'hsl(var(--tile-128))',
    256: 'hsl(var(--tile-256))',
    512: 'hsl(var(--tile-512))',
    1024: 'hsl(var(--tile-1024))',
    2048: 'hsl(var(--tile-2048))',
  };
  return colors[value] || colors[2048];
};

const getFontSize = (value: number): string => {
  if (value < 100) return '2.5rem';
  if (value < 1000) return '2rem';
  return '1.5rem';
};

export const Tile = ({ tile }: TileProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      setMounted(true);
    });
  }, []);

  const cellSize = 100 / 4; // percentage
  const gap = 4; // gap in percentage
  
  const left = tile.position.col * (cellSize + gap / 4);
  const top = tile.position.row * (cellSize + gap / 4);

  return (
    <div
      className={`absolute rounded-lg font-bold flex items-center justify-center transition-all duration-200 ${
        tile.isNew ? 'scale-0' : 'scale-100'
      } ${mounted ? 'opacity-100' : 'opacity-0'}`}
      style={{
        left: `calc(${left}%)`,
        top: `calc(${top}%)`,
        width: `calc(${cellSize}% - 1rem)`,
        height: `calc(${cellSize}% - 1rem)`,
        backgroundColor: getTileColor(tile.value),
        fontSize: getFontSize(tile.value),
        color: tile.value <= 4 ? 'hsl(var(--background))' : 'hsl(var(--foreground))',
        boxShadow: 'var(--shadow-tile)',
        transform: `${tile.isNew ? 'scale(0)' : 'scale(1)'}`,
      }}
    >
      {tile.value}
    </div>
  );
};
