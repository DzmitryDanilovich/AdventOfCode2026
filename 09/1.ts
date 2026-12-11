type ShapeSymbol = '#' | '.' | '|' | '-' | 'F' | '7' | 'L' | 'J';

const DIRECTION_SYMBOLS = ['Top', 'Right', 'Bottom', 'Left'] as const;
type DirectionSymbol = (typeof DIRECTION_SYMBOLS)[number];

interface ShapeBase<T extends ShapeSymbol> {
    shape: T;
    directions?: DirectionSymbol[];
};

const obstruction = {
    shape: '#',
    directions: [] as const,
} as const satisfies ShapeBase<'#'>;

const damaged = {
    shape: '.',
} as const satisfies ShapeBase<'.'>

const topBottom = {
    shape: '|',
    directions: ['Top', 'Bottom'] as const,
} as const satisfies ShapeBase<'|'>;

const leftRight = {
    shape: '-',
    directions: ['Left', 'Right'] as const,
} as const satisfies ShapeBase<'-'>;

const rightBottom = {
    shape: 'F',
    directions: ['Right', 'Bottom'] as const,
} as const satisfies ShapeBase<'F'>;

const bottomLeft = {
    shape: '7',
    directions: ['Bottom', 'Left'] as const,
} as const satisfies ShapeBase<'7'>;

const topRight = {
    shape: 'L',
    directions: ['Top', 'Right'] as const,
} as const satisfies ShapeBase<'L'>;

const leftTop = {
    shape: 'J',
    directions: ['Left', 'Top'] as const ,
} as const satisfies ShapeBase<'J'>;

type Shape = typeof obstruction
    | typeof damaged
    | typeof topBottom
    | typeof leftRight
    | typeof rightBottom
    | typeof bottomLeft
    | typeof topRight
    | typeof leftTop;

type ShapesMap = {
    [K in ShapeSymbol]: Extract<Shape, { shape: K }>
};

const shapes = {
    '#': obstruction,
    '.': damaged,
    '|': topBottom,
    '-': leftRight,
    'F': rightBottom,
    '7': bottomLeft,
    'L': topRight,
    'J': leftTop,
} as const satisfies ShapesMap;

const oppositeDirections = {
    'Top': 'Bottom',
    'Bottom': 'Top',
    'Left': 'Right',
    'Right': 'Left',
} as const satisfies Record<DirectionSymbol, DirectionSymbol>;

const directionVectors = {
    'Top': [-1, 0],
    'Right': [0, 1],
    'Bottom': [1, 0],
    'Left': [0, -1],
} as const satisfies Record<DirectionSymbol, number[]>;

const printTime = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7, 
    'L': 11,
    'J': 13,
    '#': 0,
    '.': 0,
} as const satisfies Record<ShapeSymbol, number>

const parseInput = (input: string): Shape[][] => input
    .trim()
    .split('\n')
    .map(row => row
        .split('')
        .map(cell => shapes[cell as ShapeSymbol])
    );

const hasDirections = (
    source: DirectionSymbol[],
    target: DirectionSymbol[]
): boolean => target.every(d => source.includes(d));

const getShape = (directions: DirectionSymbol[]): Shape => {
    const result = Object.values(shapes)
        .filter(shape => shape.shape !== '.')
        .find(shape => hasDirections(shape.directions, directions));
    
    if (!result) {
        throw new Error('Invalid shape');
    }
    
    return result;
};

const defineShape = (
    traces: DirectionSymbol[],
    obstructions: DirectionSymbol[]
): Shape | null => {
    if (traces.length === 2) {
        return getShape(traces);
    }

    if (obstructions.length === 2) {
        return getShape(DIRECTION_SYMBOLS
            .filter(symbol => !obstructions.includes(symbol))
        );
    }

    return null;
};

type NeighborType = 'obstruction' | 'trace' | 'damaged';

const defineNeighborType = (adjacentCell: Shape, direction: DirectionSymbol): NeighborType => {
        if (!adjacentCell) {
            return 'obstruction'
        }

        if (adjacentCell.shape === '.') {
            return 'damaged';
        }

        const oppositeDirection = oppositeDirections[direction];

        if (hasDirections(adjacentCell.directions, [oppositeDirection])) {
            return 'trace'
        }

        return 'obstruction'
};

interface LookAroundResult {
    obstructions: DirectionSymbol[],
    traces: DirectionSymbol[],
    damaged: DirectionSymbol[]
};

const lookAround = (row: number, col: number, mainboard: Shape[][]) => {
    const result: LookAroundResult = {
        obstructions: [],
        traces: [],
        damaged: [],
    }

    for (const direction of DIRECTION_SYMBOLS) {
        const vector = directionVectors[direction];

        const adjacentCell = mainboard[row + vector[0]]?.[col + vector[1]];

        const neighborType = defineNeighborType(adjacentCell, direction);

        if (neighborType === 'obstruction') {
            result.obstructions.push(direction);
        }

        if (neighborType === 'trace') {
            result.traces.push(direction);
        }

        if (neighborType === 'damaged') {
            result.damaged.push(direction);
        }
    }

    return result;
};

const deduce = (row: number, col: number, mainboard: Shape[][]): void => {
    const cell: Shape | undefined = mainboard[row]?.[col];

    if (cell?.shape !== '.') {
        return;
    }

    const { traces, obstructions } = lookAround(row, col, mainboard);

    let deductedShape = defineShape(traces, obstructions);

    if (!deductedShape) {
        return;
    }

    mainboard[row][col] = deductedShape;

    for (const direction of DIRECTION_SYMBOLS) {
        const vector = directionVectors[direction];

        deduce(row + vector[0], col + vector[1], mainboard);
    }
};

const partiallyRepair = (mainboard: Shape[][]) => {
    for (let row = 0; row < mainboard.length; row++) {
        for (let col = 0; col < mainboard[row].length; col++) {
            deduce(row, col, mainboard);
        }
    }
};

const calculatePrintingTime = (mainboard: Shape[][]): number => {
    let result: number = 0;

    for (let row = 0; row < mainboard.length; row++) {
        for (let col = 0; col < mainboard[row].length; col++) {
            result += printTime[mainboard[row][col].shape] * (1 + row + (1000 * col));
        }
    }

    return result;
};

export const solve = (input: string): number => {
    const mainboard = parseInput(input);

    partiallyRepair(mainboard);

    return calculatePrintingTime(mainboard);
};

export {
    type DirectionSymbol,
    type Shape,
    getShape,
    directionVectors,
    oppositeDirections,
    lookAround,
    parseInput,
    partiallyRepair,
    calculatePrintingTime
}
