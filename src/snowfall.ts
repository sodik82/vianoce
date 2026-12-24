// Falling snow that piles up on top of the elements matching `collection`.
// Port of the jQuery snowfall plugin, reduced to the features this page uses.

const FLAKE_COLOR = '#fff';
const FLAKE_Z_INDEX = '999999';
const MIN_SIZE = 1;
const MAX_SIZE = 2;
const MIN_SPEED = 1;
const MAX_SPEED = 5;
const PILE_HEIGHT = 40;
const SIDE_MARGIN = 25;
const TICK_MS = 30;

interface Options {
  collection: string;
  flakeCount: number;
}

/** Canvas sitting on top of an element, on which the snow accumulates. */
interface Pile {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  width: number;
  /** Pixels already covered by snow, as filled[x][y]. */
  filled: boolean[][];
}

interface Flake {
  element: HTMLDivElement;
  pile?: Pile;
  x: number;
  y: number;
  size: number;
  speed: number;
  step: number;
  stepSize: number;
}

const randomInt = (min: number, max: number) =>
  Math.round(min + Math.random() * (max - min));
const randomSize = () => randomInt(100 * MIN_SIZE, 100 * MAX_SIZE) / 100;
const randomSpeed = () => randomInt(MIN_SPEED, MAX_SPEED);
const randomStepSize = () => randomInt(1, 10) / 100;

function pageSize() {
  const { body, documentElement: root } = document;
  return {
    width: Math.max(
      body.scrollWidth,
      root.scrollWidth,
      body.offsetWidth,
      root.offsetWidth,
      root.clientWidth
    ),
    height: Math.max(
      body.scrollHeight,
      root.scrollHeight,
      body.offsetHeight,
      root.offsetHeight,
      root.clientHeight
    ),
  };
}

function createPile(target: Element): Pile | undefined {
  const rect = target.getBoundingClientRect();
  const y = rect.top - PILE_HEIGHT;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (y <= 0 || !ctx) return undefined; // no room above the element

  canvas.width = rect.width;
  canvas.height = PILE_HEIGHT;
  canvas.style.position = 'absolute';
  canvas.style.left = `${rect.left}px`;
  canvas.style.top = `${y}px`;
  document.body.appendChild(canvas);

  const filled = Array.from({ length: Math.ceil(rect.width) }, () => []);
  return { canvas, ctx, x: rect.left, y, width: rect.width, filled };
}

/** Lets a flake that is over its pile settle. Returns true once it has landed. */
function settle(flake: Flake, pile: Pile): boolean {
  const x = flake.x - pile.x;
  const y = flake.y - pile.y;
  if (x <= 0 || x >= pile.width || y <= 0 || y >= PILE_HEIGHT) return false;

  const column = Math.trunc(x);
  const row = Math.trunc(y);
  const land = (top: number) => {
    pile.filled[column][Math.trunc(top)] = true;
    pile.ctx.fillStyle = FLAKE_COLOR;
    pile.ctx.fillRect(x, top, flake.size, flake.size);
    return true;
  };
  const next = () => y + flake.speed + flake.size;

  if (next() > PILE_HEIGHT) {
    // Slow down until the flake fits above the bottom edge.
    while (next() > PILE_HEIGHT && flake.speed > 0) flake.speed *= 0.5;
    return land(
      pile.filled[column][Math.trunc(next())] ? y + flake.speed : next()
    );
  }
  if (!pile.filled[column][Math.trunc(next())]) return false;

  // Snow below: slide down sideways if there is a gap, otherwise stay on top.
  flake.speed = 1;
  flake.stepSize = 0;
  if (column + 1 < pile.width && !pile.filled[column + 1][row + 1]) {
    flake.x++;
  } else if (column - 1 > 0 && !pile.filled[column - 1][row + 1]) {
    flake.x--;
  } else {
    return land(y);
  }
  return false;
}

/** Starts the snowfall and returns a function that stops and removes it. */
export function startSnowfall({ collection, flakeCount }: Options) {
  let page = pageSize();
  const piles = Array.from(document.querySelectorAll(collection))
    .map(createPile)
    .filter((pile): pile is Pile => pile !== undefined);

  const randomX = () => randomInt(SIDE_MARGIN, page.width - SIDE_MARGIN);

  const flakes = Array.from({ length: flakeCount }, (): Flake => {
    const size = randomSize();
    const element = document.createElement('div');
    element.className = 'snowfall-flakes';
    Object.assign(element.style, {
      position: 'absolute',
      width: `${size}px`,
      height: `${size}px`,
      background: FLAKE_COLOR,
      fontSize: '0',
      zIndex: FLAKE_Z_INDEX,
    });
    return {
      element,
      pile: piles[randomInt(0, piles.length - 1)],
      x: randomX(),
      y: randomInt(0, page.height),
      size,
      speed: randomSpeed(),
      step: 0,
      stepSize: randomStepSize(),
    };
  });

  const reset = (flake: Flake) => {
    flake.x = randomX();
    flake.y = 0;
    flake.size = randomSize();
    flake.speed = randomSpeed();
    flake.stepSize = randomStepSize();
  };

  const update = (flake: Flake) => {
    flake.y += flake.speed;
    if (flake.y > page.height - (flake.size + 6)) reset(flake);
    flake.element.style.top = `${flake.y}px`;
    flake.element.style.left = `${flake.x}px`;
    flake.step += flake.stepSize;
    flake.x += Math.cos(flake.step);

    const landed = flake.pile !== undefined && settle(flake, flake.pile);
    const outside =
      flake.x > page.width - SIDE_MARGIN || flake.x < SIDE_MARGIN;
    if (landed || outside) reset(flake);
  };

  const tick = () => flakes.forEach(update);
  const onResize = () => {
    page = pageSize();
  };

  tick();
  document.body.append(...flakes.map((flake) => flake.element));
  const timer = setInterval(tick, TICK_MS);
  window.addEventListener('resize', onResize);

  return () => {
    clearInterval(timer);
    window.removeEventListener('resize', onResize);
    flakes.forEach((flake) => flake.element.remove());
    piles.forEach((pile) => pile.canvas.remove());
  };
}
