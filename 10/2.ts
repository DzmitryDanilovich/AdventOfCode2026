import {
    type TileSymbol,
    DIRECTIONS,
    type Direction,
    move,
} from './1.ts'

interface Tile {
    type: TileSymbol,
    weight: number;
};

const createTile = (type: TileSymbol): Tile => ({
    type,
    weight: Infinity,
});

const parseInput = (input: string): Tile[][][] => input
    .trim()
    .split('\n\n')
    .map(region => region
        .split('\n')
        .map(row => (row
            .split('') as TileSymbol[])
            .map(createTile),
        )
);

interface Positions {
    robotPositions: number[][],
    shelterPositions: number[][],
};

const findPositions = (region: Tile[][]): Positions => {
    const robotPositions: number[][] = [];
    const shelterPositions: number[][] = [];

    for (let row = 0; row < region.length; row++) {
        for (let col = 0; col < region[row].length; col++) {
            const position = region[row][col];

            if (position.type === '@') {
                robotPositions.push([row, col]);
            }

            if (position.type === 'S') {
                shelterPositions.push([row, col]);
                position.weight = 0;
            }
        }
    }

    return {
        robotPositions,
        shelterPositions,
    };
};

const addWeights = (region: Tile[][], shelterPositions: number[][]): void => {
    const positions = [...shelterPositions];

    while (positions.length) {
        const position = positions.shift()!;
        const tile = region[position[0]][position[1]];

        for (const direction of DIRECTIONS) {
            const nextPosition = move(position, direction);
            const nextTile = region[nextPosition[0]][nextPosition[1]];

            const isPathTile = nextTile.type === '.' || nextTile.type === '@';
            const isMoreExpensive = nextTile.weight > (tile.weight + 1);

            if (isPathTile && isMoreExpensive) {
                nextTile.weight = tile.weight + 1;
                positions.push(nextPosition);
            }
        }
    }
};

interface Step {
    number: number,
    positions: number[][],
};

const makeStep = (
    position: number[],
    direction: Direction,
    region: Tile[][],
): number[] => {
    const nextPosition = move(position, direction);
    const nextTile = region[nextPosition[0]][nextPosition[1]];

    if (nextTile.type !== '#') {
        return nextPosition;
    }

    return position;
};

const isEqual = (targetPositions: number[][], sourcePositions: number[][]): boolean => {
    for (const targetPosition of targetPositions) {
        const isMatch = sourcePositions
            .some(sourcePosition =>
                sourcePosition[0] == targetPosition[0]
                && sourcePosition[1] == targetPosition[1]
            );

        if (!isMatch) {
            return false;
        }
    }

    return true;
};

const findNextSteps = (step: Step, region: Tile[][]) => {
    let nextSteps: Step[] = [];

    for (const direction of DIRECTIONS) {
        const nextStep = step.positions.reduce<Step>(
            (acc, p) => {
                const nextPosition = makeStep(p, direction, region);
                acc.positions.push(nextPosition);
                return acc;
            },
            {
                number: step.number + 1,
                positions: [],
            },
        );

        nextSteps.push(nextStep);
    };

    return nextSteps;
};

const getStepKey = (step: Step): string => {
    const positionPart = step.positions
        .map(x => `[${x[0]},${x[1]}]`)
        .join('');

    return `${step.number}-${positionPart}`;
};

const getFurthestDistance = (positions: number[][], region: Tile[][]): number => {
    let furthestDistance = 0;

    for (const position of positions) {
        const tile = region[position[0]][position[1]];
        if (tile.weight > furthestDistance) {
            furthestDistance = tile.weight;
        }
    }

    return furthestDistance;
};

const setNextSteps = (nextSteps: Step[], stepsMap: Map<number, Step[]>, region: Tile[][]): void => {
    for (const nextStep of nextSteps) {
        const score = nextStep.number + getFurthestDistance(nextStep.positions, region);
        
        const scoredSteps = stepsMap.get(score);

        if (scoredSteps?.length) {
            scoredSteps.push(nextStep);
        } else {
            stepsMap.set(score, [nextStep]);
        }
    }
};

const findSmallestInstructionNumber = (region: Tile[][]): number => {
    const { robotPositions, shelterPositions } = findPositions(region);

    addWeights(region, shelterPositions);

    const initialStep: Step = {
        number: 0,
        positions: robotPositions
    };

    const stepsMap = new Map<number, Step[]>([
        [getFurthestDistance(robotPositions, region), [initialStep]]
    ]);

    const checkedSteps = new Set<string>([getStepKey(initialStep)]);

    while (stepsMap.size) {
        const firstKey = [...stepsMap.keys()].sort((a, b) => a-b)[0];
        const steps = stepsMap.get(firstKey)!;
        const step = steps.shift()!;

        if (!steps.length) {
            stepsMap.delete(firstKey);
        }

        if (isEqual(step.positions, shelterPositions)) {
            return step.number;
        }

        const nextSteps = findNextSteps(step, region)
            .filter(s => !checkedSteps.has(getStepKey(s)));

        setNextSteps(nextSteps, stepsMap, region);
            
        nextSteps.forEach(s => checkedSteps.add(getStepKey(s)));
    };

    throw new Error('Robots are homeless');
};

export const solve = (input: string): number => {
    const regions = parseInput(input);
    
    let result = 1;

    for (const region of regions) {
        result *= findSmallestInstructionNumber(region);
    }

    return result;
};
