import React from 'react';
import { PlayerShape } from '../types/game';

export const PLAYER_SHAPES_ORDER: PlayerShape[] = [
  'circle',
  'triangle',
  'square',
  'diamond',
  'pentagon',
];

export function getPlayerShape(index: number, explicit?: PlayerShape): PlayerShape {
  return explicit ?? PLAYER_SHAPES_ORDER[index % PLAYER_SHAPES_ORDER.length];
}

interface PlayerShapeIconProps {
  shape: PlayerShape;
  color: string;
  size?: number;
  className?: string;
}

export const PlayerShapeIcon: React.FC<PlayerShapeIconProps> = ({
  shape,
  color,
  size = 16,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-14 -14 28 28"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {shape === 'circle' && (
        <circle r="10" fill={color} stroke="#ffffff" strokeWidth="2.6" />
      )}
      {shape === 'triangle' && (
        <polygon points="0,-11 10.5,8.5 -10.5,8.5" fill={color} stroke="#ffffff" strokeWidth="2.4" strokeLinejoin="round" />
      )}
      {shape === 'square' && (
        <rect x="-9" y="-9" width="18" height="18" rx="3" fill={color} stroke="#ffffff" strokeWidth="2.4" />
      )}
      {shape === 'diamond' && (
        <polygon points="0,-11.5 11.5,0 0,11.5 -11.5,0" fill={color} stroke="#ffffff" strokeWidth="2.4" strokeLinejoin="round" />
      )}
      {shape === 'pentagon' && (
        <polygon points="0,-11 10.5,-3.4 6.5,9 -6.5,9 -10.5,-3.4" fill={color} stroke="#ffffff" strokeWidth="2.4" strokeLinejoin="round" />
      )}
    </svg>
  );
};
