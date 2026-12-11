type TileSymbol = '.' | '#' | '@' | 'S';

interface Tile {
    type: TileSymbol,
    instructionCount: number;
};

const createTile = (type: TileSymbol): Tile => ({
    type,
    instructionCount: Infinity,
});

const DIRECTIONS = ['Up', 'Right', 'Down', 'Left'] as const;
type Direction = (typeof DIRECTIONS)[number];

const directionVectors = {
    'Up': [-1, 0],
    'Right': [0, 1],
    'Down': [1, 0],
    'Left': [0, -1],
} as const satisfies Record<Direction, number[]>;

const parseInput = (input: string): Tile[][][] => input
    .trim()
    .split('\n\n')
    .map(region => region
        .split('\n')
        .map(row => (row
            .split('') as TileSymbol[])
            .map(createTile)
        )
);

const findRobotPositions = (region: Tile[][]): number[][] => {
    const robotPositions: number[][] = [];

    for (let row = 0; row < region.length; row++) {
        for (let col = 0; col < region[row].length; col++) {
            const position = region[row][col];

            if (position.type === '@') {
                robotPositions.push([row, col]);
                position.instructionCount = 0;
            }
        }
    }

    return robotPositions;
};

const move = (currentPosition: number[], direction: Direction): number[] => {
    const directionVector = directionVectors[direction];
    return [currentPosition[0] + directionVector[0], currentPosition[1] + directionVector[1]];
};

const findShortestPath = (region: Tile[][], robotPosition: number[]): number => {
    const positions = [robotPosition];

    while (positions.length) {
        const position = positions.shift()!;
        const tile = region[position[0]][position[1]];

        for (const direction of DIRECTIONS) {
            const newPosition = move(position, direction);
            const newTile = region[newPosition[0]][newPosition[1]];

            if (newTile.type === '.' && newTile.instructionCount > (tile.instructionCount + 1)) {
                newTile.instructionCount = tile.instructionCount + 1;
                positions.push(newPosition);
            }

            if (newTile.type === 'S') {
                return tile.instructionCount + 1;
            }
        }
    };

    throw new Error('No shelters found');
};

const findSmallestInstructionNumber = (region: Tile[][]): number => {
    const robotPositions = findRobotPositions(region);

    let result = 0;

    for (const robotPosition of robotPositions) {
        result += findShortestPath(region, robotPosition);
    }

    return result;
};

export const solve = (input: string): number => {
    const regions = parseInput(input);

    let result = 1;

    for (const region of regions) {
        result *= findSmallestInstructionNumber(region);
    }

    return result;
};

export {
    type TileSymbol,
    DIRECTIONS,
    type Direction,
    move,
};