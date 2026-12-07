import { type ConnectionMap, parseInput, findCornerLight } from "./1.ts";

const id1TargetIndexes = [47, 30];
const id2TargetIndexes = [29, 59];
const id3TargetIndexes = [56, 35];

let id1Indexes: number[] = [];
let id2Indexes: number[] = [];
let id3Indexes: number[] = [];
let id2026Indexes: number[] = [];

const saveIndexes = (id: number, row: number, col: number): void => {
    if (id === 1) {
        id1Indexes = [row, col];
    }

    if (id === 2) {
        id2Indexes = [row, col];
    }

    if (id === 3) {
        id3Indexes = [row, col];
    }

    if (id === 2026) {
        id2026Indexes = [row, col];
    }
};

const findIndex = (
    grid: number[][],
    row: number,
    col: number,
    connectionMap: ConnectionMap
): number => {
    const topLightId = grid[row - 1]?.[col];

    if (topLightId) {
        const [lightId] = connectionMap
            .get(topLightId)!
            .difference(new Set<number>([
                grid[row - 1][col - 1],
                grid[row - 2]?.[col],
                grid[row - 1][col + 1]
            ]))
            .values();

        saveIndexes(lightId, row, col);

        return lightId;
    }

    const leftLightId = grid[row][col - 1];

    const lightId = connectionMap
        .get(leftLightId)!
        .difference(new Set<number>([
            grid[row]?.[col - 2]
        ]))
        .values()
        .find(x => connectionMap.get(x)?.size !== 4)!;

    saveIndexes(lightId, row, col);
   
    return lightId;
};

const swapAxis = (): void => {
    if (
        Math.abs(id1Indexes[0] - id2Indexes[0]) !== Math.abs(id1TargetIndexes[0] - id2TargetIndexes[0])
        || Math.abs(id2Indexes[0] - id3Indexes[0]) !== Math.abs(id2TargetIndexes[0] - id3TargetIndexes[0])
        || Math.abs(id3Indexes[0] - id1Indexes[0]) !== Math.abs(id3TargetIndexes[0] - id1TargetIndexes[0])
    ) {
        id1Indexes = [id1Indexes[1], id1Indexes[0]];
        id2Indexes = [id2Indexes[1], id2Indexes[0]];
        id3Indexes = [id3Indexes[1], id3Indexes[0]];
        id2026Indexes = [id2026Indexes[1], id2026Indexes[0]];
    }
};

const invertAxis = (axis: number): void => {
    if (
        Math.abs(id1Indexes[axis] - id1TargetIndexes[axis]) !== Math.abs(id2Indexes[axis] - id2TargetIndexes[axis])
        || Math.abs(id2Indexes[axis] - id2TargetIndexes[axis]) !== Math.abs(id3Indexes[axis] - id3TargetIndexes[axis])
    ) {
        id1Indexes[axis] *= -1;
        id2Indexes[axis] *= -1;
        id3Indexes[axis] *= -1;
        id2026Indexes[axis] *= -1;
    }
};

const invert = (): void => {
    invertAxis(0);
    invertAxis(1);
};

const shiftAxis = (axis: number): void => {
    const shift = id1Indexes[axis] - id1TargetIndexes[axis];

    id1Indexes[axis] -= shift;
    id2Indexes[axis] -= shift;
    id3Indexes[axis] -= shift;
    id2026Indexes[axis] -= shift;
};

const shift = (): void => {
    shiftAxis(0);
    shiftAxis(1);
};

const findCorrected2026Indexes = (): number[] => {
    swapAxis();
    invert();
    shift();

    return id2026Indexes;
};

const initializeGrid = (grid: number[][], connectionMap: ConnectionMap): void => {
    const cornerLightId = findCornerLight(connectionMap);
    const [...cornerAdjacentLightsIds] = connectionMap.get(cornerLightId)!;

    grid[0][0] = cornerLightId;
    grid[0][1] = cornerAdjacentLightsIds[0];
    grid[1][0] = cornerAdjacentLightsIds[1];
};

export const solve = (input: string): string => {
    const connectionMap = parseInput(input);

    const gridWidth = Math.sqrt(connectionMap.size);

    const grid: number[][] = Array.from({ length: gridWidth }, () => new Array(gridWidth));

    initializeGrid(grid, connectionMap);

    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            if (!grid[row][col]) {
                grid[row][col] = findIndex(grid, row, col, connectionMap);
            }
        }
    }

    const corrected2026Indexes = findCorrected2026Indexes();

    return `${corrected2026Indexes[0]},${corrected2026Indexes[1]}`;
};
