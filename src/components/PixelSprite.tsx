import React, { useMemo } from 'react';
import { CostumeId } from '../types/game';
import { getPaletteForSprite, resolveSpriteKey, SPRITE_GRIDS } from '../utils/pixelArt';

interface PixelSpriteProps {
  spriteKey: string;
  size?: number;
  className?: string;
  costume?: CostumeId;
}

export const PixelSprite: React.FC<PixelSpriteProps> = ({
  spriteKey,
  size = 32,
  className = '',
  costume = 'default',
}) => {
  const { rects, width, height } = useMemo(() => {
    const resolved = resolveSpriteKey(spriteKey);
    const grid = SPRITE_GRIDS[resolved] || SPRITE_GRIDS.chest;
    const pal = getPaletteForSprite(spriteKey, costume);
    const h = grid.length;
    const w = grid[0]?.length || 16;

    const runs: Array<{ x: number; y: number; w: number; fill: string }> = [];
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        const fill = pal[ch];
        if (!fill) {
          x++;
          continue;
        }
        let runLen = 1;
        while (x + runLen < row.length && row[x + runLen] === ch) {
          runLen++;
        }
        runs.push({ x, y, w: runLen, fill });
        x += runLen;
      }
    }
    return { rects: runs, width: w, height: h };
  }, [spriteKey, costume]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
};
