export const GRID_SIZE = 4
export const FOUR_CHANCE = 0.1
let nextId = 0;

export type Tile = {
  id: number;
  value: number;  
}

export type Cell = Tile | null;

export type Row = Cell[];
export type Grid = Row[];

export type Direction = 'up' | 'down' | 'left' | 'right';

export type Snapshot = {
  grid: Grid;
  score: number;
};

export type GameState = {
  grid: Grid;
  score: number;
  isOver: boolean;
  previous: Snapshot | null;
  undoUsed?: boolean;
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

export function spawnTile(grid: Grid, random: () => number = Math.random): Grid {
    const empty: { r: number; c: number }[] = []
    grid.forEach((row, r) => {
        row.forEach((cell, c) => {
            if (cell === null) empty.push({ r, c })
        })
    })
    if (empty.length === 0) return grid
    const { r, c } = empty[Math.floor(random() * empty.length)]
    const newTile = createTile(random() < FOUR_CHANCE ? 4 : 2)
    const newGrid = grid.map((row, rowIndex) =>
        row.map((cell, colIndex) => (rowIndex === r && colIndex === c ? newTile : cell))
    )
    return newGrid
}

export function createTile(value: number): Tile {
    return {
        id: nextId++,
        value,
    }
}

export function canMove(grid: Grid): boolean {
    return grid.some((row, r) =>
        row.some((cell, c) =>
            cell === null ||
            cell.value === row[c + 1]?.value ||
            cell.value === grid[r + 1]?.[c]?.value
        )
    )
}

export function isSameGrid(a: Grid, b: Grid): boolean {
    return a.every((row, r) => row.every((cell, c) => cell?.value === b[r][c]?.value))
}

export function move(state: GameState, direction: Direction, random: () => number = Math.random): GameState {
    if(state.isOver) return state

    const slid = slideGrid(state.grid, direction)

    if (isSameGrid(state.grid, slid.grid)) return state

    const grid = spawnTile(slid.grid, random)

    return {
        grid,
        score: state.score + slid.gained,
        isOver: !canMove(grid),
        undoUsed: state.undoUsed,
        previous: state.undoUsed ? null : { grid: state.grid, score: state.score }
    };
}

export function undo(state: GameState): GameState {
    if (!state.previous) return state
    return {
        ...state.previous,
        isOver: false,
        previous: null,
        undoUsed: true
    }
}

export function createGame(random: () => number = Math.random): GameState {
    const emptyGrid: Grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null))
    const gridWithFirstTile = spawnTile(emptyGrid, random)
    const gridWithSecondTile = spawnTile(gridWithFirstTile, random)
    return {
        grid: gridWithSecondTile,
        score: 0,
        isOver: false,
        previous: null,
        undoUsed: false
    }
}
