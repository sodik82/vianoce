import * as React from 'react';
import treeImg from '../img/tree.png';
import santaImg from '../img/santa.png';
import iglu from '../img/2023iglu.jpg';
import skola from '../img/2024skola.jpg';
import vianoce from '../img/2024vianoce.jpg';
import { FloorBlock, HedgeBlock } from './IsoBlock';
import { MazeEsterEgg } from './MazeEsterEgg';

interface Props {
  active: boolean;
}

enum Sprite {
  SANTA,
  TREE,
}

enum Direction {
  UP,
  LEFT,
  RIGHT,
  DOWN,
}

interface EEDefinition {
  name: string;
  text: string;
  img: string;
  sprite: Sprite;
}

interface MazeCell {
  isWall: boolean;
  sprite?: Sprite;
  egg?: EEDefinition;
}

type Maze = MazeCell[][];

const ees: Record<number, EEDefinition> = {
  101: { name: '2023iglu', text: '2023', img: iglu, sprite: Sprite.TREE },
  102: { name: '2024skola', text: '2024', img: skola, sprite: Sprite.TREE },
  103: { name: '2024vianoce', text: '2024', img: vianoce, sprite: Sprite.TREE },
};

const generateMaze = () => {
  const mazeTiles: number[][] = [
    [0, 0, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 1],
    [1, 0, 1, 0, 1, 1],
    [1, 0, 1, 0, 1, 103],
    [1, 102, 1, 0, 1, 0],
    [1, 1, 1, 0, 101, 0],
  ];
  const maze: Maze = [];
  for (let i = 0; i < mazeTiles.length; i++) {
    for (let j = 0; j < mazeTiles[0].length; j++) {
      if (!maze[i]) {
        maze[i] = [];
      }
      const tile = mazeTiles[i][j];
      const egg = ees[tile];
      const mazeTile: MazeCell = {
        isWall: tile === 1,
        sprite: egg ? egg.sprite : undefined,
        egg,
      };
      if (i === 0 && j === 0) {
        mazeTile.sprite = Sprite.SANTA;
      }
      maze[i][j] = mazeTile;
    }
  }

  return maze;
};

/** Grid coordinates for the isometric projection done in maze.css */
const isoPosition = (x: number, y: number, zIndex: number) =>
  ({ '--x': x, '--y': y, zIndex }) as React.CSSProperties;

// Cells closer to the viewer (bigger x + y) cover the ones behind them.
// The floor has z-index 0, everything standing on it has to be above.
const depth = (x: number, y: number) => x + y + 1;

const renderFloor = (maze: Maze) =>
  maze.map((row, y) =>
    row.map((_, x) => (
      <div key={`floor-${x}-${y}`} className="iso-cell" style={isoPosition(x, y, 0)}>
        <FloorBlock x={x} y={y} />
      </div>
    ))
  );

const renderObjects = (maze: Maze) =>
  maze.map((row, y) =>
    row.map((cell, x) => {
      if (!cell.isWall && cell.sprite !== Sprite.TREE) {
        return null;
      }
      return (
        <div key={`object-${x}-${y}`} className="iso-cell" style={isoPosition(x, y, depth(x, y))}>
          {cell.isWall ? (
            <HedgeBlock x={x} y={y} />
          ) : (
            <img src={treeImg} className="sprite sprite-tree" alt="Tree" />
          )}
        </div>
      );
    })
  );

// Santa is a single element (not a part of a cell), so that he can glide between cells
const renderSanta = (maze: Maze) => {
  const position = findSanta(maze);
  if (!position) {
    return null;
  }
  const [y, x] = position;
  // the parity changes with every step, which restarts the hop animation
  const hop = (x + y) % 2 ? 'hop-odd' : 'hop-even';
  return (
    <div className="iso-cell iso-santa" style={isoPosition(x, y, depth(x, y))}>
      <div className="sprite-shadow" />
      <img src={santaImg} className={`sprite sprite-santa ${hop}`} alt="Santa" />
    </div>
  );
};

// Rendered outside of the scene, so that the photos are not positioned inside of a cell
const renderEggs = (maze: Maze) =>
  maze.flatMap((row) =>
    row.map(
      ({ egg, sprite }) =>
        egg && <MazeEsterEgg key={egg.name} {...egg} active={sprite === Sprite.SANTA} />
    )
  );

const findSanta = (maze: Maze) => {
  // Get the current position of Santa
  for (let y = 0; y < maze.length; y++) {
    for (let x = 0; x < maze[0].length; x++) {
      if (maze[y][x].sprite === Sprite.SANTA) {
        return [y, x];
      }
    }
  }
  return undefined;
};

interface MoveResult {
  maze: Maze;
  prevCell?: MazeCell;
}

function cloneMaze(maze: Maze): Maze {
  const clonedMaze: Maze = [];
  for (let y = 0; y < maze.length; y++) {
    clonedMaze.push([]);
    for (let x = 0; x < maze[0].length; x++) {
      const clonedCell = Object.assign({}, maze[y][x]);
      clonedMaze[y][x] = clonedCell;
    }
  }

  return clonedMaze;
}

const moveSantaInDirection = (maze: Maze, direction: Direction): MoveResult => {
  // Get the current position of Santa
  let oldPosition = findSanta(maze);
  if (!oldPosition) {
    return { maze };
  }

  const newPosition = [oldPosition[0], oldPosition[1]];
  // Move Santa in the specified direction
  if (direction === Direction.DOWN) {
    newPosition[0]++;
  } else if (direction === Direction.UP) {
    newPosition[0]--;
  } else if (direction === Direction.LEFT) {
    newPosition[1]--;
  } else if (direction === Direction.RIGHT) {
    newPosition[1]++;
  }

  // Check if the new position is a wall or a tree
  const newCell = getMazeCell(maze, newPosition);
  if (!newCell || newCell.isWall) {
    // Santa cannot move into a wall (or outside)
    return { maze };
  } else {
    // Update the maze with Santa's new position
    const clonedMaze = cloneMaze(maze);
    const cell = clonedMaze[newPosition[0]][newPosition[1]];
    cell.sprite = Sprite.SANTA;
    clonedMaze[oldPosition[0]][oldPosition[1]].sprite = undefined;
    return { maze: clonedMaze, prevCell: newCell };
  }
};

function getMazeCell(maze: Maze, pos: number[]): MazeCell | undefined {
  const row = maze[pos[0]];
  if (!row) {
    return undefined;
  }
  return row[pos[1]];
}

export const MazeGame: React.FC<Props> = ({ active }) => {
  const [maze, setMaze] = React.useState(generateMaze());
  const move = (dir: Direction) =>
    setMaze((m) => moveSantaInDirection(m, dir).maze);

  React.useEffect(() => {
    // the maze stays mounted while hidden, Santa must not move then
    if (!active) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key } = event;
      let direction: Direction;
  
      switch (key) {
        case 'ArrowLeft':
          direction = Direction.LEFT;
          break;
        case 'ArrowUp':
          direction = Direction.UP;
          break;
        case 'ArrowDown':
          direction = Direction.DOWN;
          break;
        case 'ArrowRight':
          direction = Direction.RIGHT;
          break;
        default:
          return;
      }
  
      event.preventDefault();
      move(direction);
    };

    document.addEventListener('keydown', handleKeyDown);

    // Cleanup function to remove event listener on component unmount
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active]);

  return (
    <div>
      <div
        className="maze-scene"
        style={{ '--cols': maze[0].length, '--rows': maze.length } as React.CSSProperties}
      >
        {renderFloor(maze)}
        {renderObjects(maze)}
        {renderSanta(maze)}
      </div>
      {renderEggs(maze)}
      {/* laid out to match the directions on the isometric board */}
      <div className="controlls">
        <button aria-label="Left" onClick={() => move(Direction.LEFT)}>
          <span className="arrow arrow-left">↑</span>
        </button>
        <button aria-label="Up" onClick={() => move(Direction.UP)}>
          <span className="arrow arrow-up">↑</span>
        </button>
        <button aria-label="Down" onClick={() => move(Direction.DOWN)}>
          <span className="arrow arrow-down">↑</span>
        </button>
        <button aria-label="Right" onClick={() => move(Direction.RIGHT)}>
          <span className="arrow arrow-right">↑</span>
        </button>
      </div>
    </div>
  );
};
