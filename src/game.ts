export const GRID_SIZE = 4

export type Tile = {
  id: number;
  value: number;  
}

export type Cell = Tile | null;

export type Row = Cell[];
export type Grid = Row[];

export type Direction = 'up' | 'down' | 'left' | 'right';

export type GameState = {
  grid: Grid;
  score: number;
  isOver: boolean;
  hasWon: boolean;
};

export function slideLeft(row: Row): { row: Row; gained: number } {
    const tiles = row.filter((cell): cell is Tile => !!cell);
    const result: Row = [];
    let gained = 0;
    let i = 0;
    while (i < tiles.length) {
        const current = tiles[i];
        const next = tiles[i + 1];

        if (next && current.value === next.value) {
            const merged = { ...current, value: current.value + next.value };
            result.push(merged)
            gained += merged.value;
            i += 2;
        } else {
            result.push(current);
            i += 1;
        }
    }
    while (result.length < GRID_SIZE) result.push(null)
    return { row: result, gained };
}

export function reverseRows(grid: Grid): Grid {
  return grid.map((row) => [...row].reverse())
}

export function transpose(grid: Grid): Grid {
  return grid[0].map((_, c) => grid.map((row) => row[c]))
}

export function slideGrid(grid: Grid, direction: Direction): { grid: Grid; gained: number } {
    let isVertical = direction === 'up' || direction === 'down';
    let isReverse = direction === 'down' || direction === 'right';
    let work = grid;
    if (isVertical) {
        work = transpose(work);
    }
    if (isReverse) {
        work = reverseRows(work);
    }
    let gained = 0;
    work = work.map((row) => {
        const result = slideLeft(row)
        gained += result.gained
        return result.row 
    })
    if (isReverse) {
        work = reverseRows(work);
    }
    if (isVertical) {
        work = transpose(work);
    }
    return { grid: work, gained };
}
