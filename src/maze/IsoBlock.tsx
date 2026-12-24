import * as React from 'react';

// Every block is drawn for a 100x50 (2:1 isometric) tile and scaled by CSS.
const TILE = 100;
const HALF = TILE / 2;
const QUARTER = TILE / 4;

const HEDGE_HEIGHT = 38;
const FLOOR_HEIGHT = 16;

const LIGHT_COLORS = ['#ffd84d', '#ff5a5a', '#6cc7ff', '#ff9df0'];

/** Position of the bulbs on the left face; the right face mirrors them */
const LIGHTS = [
  [12, 50],
  [25, 60],
  [38, 63],
];

const top = `${HALF},0 ${TILE},${QUARTER} ${HALF},${HALF} 0,${QUARTER}`;
const leftFace = (height: number) =>
  `0,${QUARTER} ${HALF},${HALF} ${HALF},${HALF + height} 0,${QUARTER + height}`;
const rightFace = (height: number) =>
  `${TILE},${QUARTER} ${HALF},${HALF} ${HALF},${HALF + height} ${TILE},${QUARTER + height}`;

interface BlockProps {
  x: number;
  y: number;
}

/** Snowy ground. Only the sides on the front edges of the maze stay visible. */
export const FloorBlock: React.FC<BlockProps> = ({ x, y }) => (
  <svg className="iso-block" viewBox={`0 0 ${TILE} ${HALF + FLOOR_HEIGHT}`} aria-hidden="true">
    <polygon points={leftFace(FLOOR_HEIGHT)} fill="#8eabdc" />
    <polygon points={rightFace(FLOOR_HEIGHT)} fill="#6f8ec9" />
    <polygon points={top} className={(x + y) % 2 ? 'iso-snow-odd' : 'iso-snow-even'} />
  </svg>
);

/** Hedge covered with snow and decorated with christmas lights */
export const HedgeBlock: React.FC<BlockProps> = ({ x, y }) => {
  const color = (i: number) => LIGHT_COLORS[(x * 3 + y * 5 + i) % LIGHT_COLORS.length];
  return (
    <svg
      className="iso-block iso-hedge"
      viewBox={`0 0 ${TILE} ${HALF + HEDGE_HEIGHT}`}
      aria-hidden="true"
    >
      <polygon points={leftFace(HEDGE_HEIGHT)} fill="#2f8f4e" />
      <polygon points={rightFace(HEDGE_HEIGHT)} fill="#1d6a3a" />
      {/* snow hanging over the edges */}
      <path d="M0,25 L50,50 V60 Q44,63 40,54 Q34,56 30,48 Q24,54 18,43 Q12,44 9,36 Q3,39 0,33 Z" fill="#dce9fb" />
      <path d="M100,25 L50,50 V60 Q55,60 59,52 Q66,58 71,46 Q77,48 82,40 Q88,44 92,34 Q97,36 100,33 Z" fill="#b7cdef" />
      <polygon points={top} fill="#fff" stroke="#e3ecfa" />
      {LIGHTS.map(([cx, cy], i) => (
        <React.Fragment key={cx}>
          <circle className={`iso-light iso-light-${i % 2}`} cx={cx} cy={cy} r="2.4" fill={color(i)} />
          <circle
            className={`iso-light iso-light-${(i + 1) % 2}`}
            cx={TILE - cx}
            cy={cy}
            r="2.4"
            fill={color(i + 2)}
          />
        </React.Fragment>
      ))}
    </svg>
  );
};
