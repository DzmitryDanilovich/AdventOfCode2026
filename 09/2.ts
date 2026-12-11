import {
    type DirectionSymbol,
    type Shape,
    getShape,
    directionVectors,
    oppositeDirections,
    lookAround,
    parseInput,
    partiallyRepair,
    calculatePrintingTime,
} from './1.ts';

const doesContainIndexes = (source: number[][], target: number[]): boolean => 
    source.some(s => s[0] === target[0] && s[1] == target[1]);

const getUniqueIndexes = (
    directions: DirectionSymbol[],
    allIndexes: number[][],
    row: number,
    col: number
): number[][] => {
    const uniqueIndexes: number[][] = [];

    for (const direction of directions) {
        const cellIndexes = stepIntoDirection(row, col, direction);

        if (!doesContainIndexes(allIndexes, cellIndexes)) {
            uniqueIndexes.push(cellIndexes);
        }
    }

    return uniqueIndexes;
};

interface DamagedArea {
    traceIndexes: number[][],
    damagedIndexes: number[][],
};

const exploreDamagedArea = (initialRow: number, initialCol: number, mainboard: Shape[][]): DamagedArea => {
    const traceIndexes: number[][] = [];
    
    const damagedIndexes: number[][] = [[initialRow, initialCol]];
    const checkedIndexes: number[][] = [];

    while (damagedIndexes.length) {
        const [row, col] = damagedIndexes.pop()!;

        const { traces, damaged } = lookAround(row, col, mainboard);

        const newTraceIndexes = getUniqueIndexes(traces, traceIndexes, row, col);
        traceIndexes.push(...newTraceIndexes);

        const newDamagedIndexes = getUniqueIndexes(damaged, damagedIndexes.concat(checkedIndexes), row, col);
        damagedIndexes.push(...newDamagedIndexes);

        checkedIndexes.push([row, col]);
    }

    return {
        traceIndexes,
        damagedIndexes: checkedIndexes,
    };
};

const stepIntoDirection = (row: number, col: number, direction: DirectionSymbol): number[] => {
    const vector = directionVectors[direction];
    return [row + vector[0], col + vector[1]];
};

const traceTheEnd = (row: number, col: number, mainboard: Shape[][]): number[] => {
    const initialCell = mainboard[row][col];

    if (!initialCell || initialCell.shape === '.') {
        throw new Error('Cannot trace non-trace cell');
    }

    let direction = initialCell.directions.find(d => {
        const neighborIndex = stepIntoDirection(row, col, d);
        return mainboard[neighborIndex[0]][neighborIndex[1]].shape !== '.'
    });

    if (!direction) {
        return [row, col];
    }

    let currentIndex: number[] = [row, col];

    while (true) {
        let nextIndex: number[] = stepIntoDirection(currentIndex[0], currentIndex[1], direction);
        const nextCell = mainboard[nextIndex[0]][nextIndex[1]];

        if (nextCell.shape === '.') {
            return currentIndex;
        }

        currentIndex = nextIndex;
        direction = nextCell.directions.find(d => d !== oppositeDirections[direction!]);

        if (!direction) {
            throw new Error('Direction is undefined');
        }
    };
};

interface TracedDamagedArea {
    connectedTraceIndexes: number[][][];
    damagedIndexes: number[][],
};

const findDamagedArea = (row: number, col: number, mainboard: Shape[][]): TracedDamagedArea => {
    const { traceIndexes, damagedIndexes }  = exploreDamagedArea(row, col, mainboard)

    const connectedTraceIndexes: number[][][] = [];

    for (const index of traceIndexes) {
        const endIndex = traceTheEnd(index[0], index[1], mainboard);
        connectedTraceIndexes.push([index, endIndex]);
    }

    return {
        connectedTraceIndexes,
        damagedIndexes,
    };
};

const getKey = (index: number[]): string => `[${index[0]},${index[1]}]`;

interface JoinedDamagedArea {
    damagedIndexes: number[][];
    connectedTraceIndexes: Map<string, number[]>;
}

const findDamagedAreas = (mainboard: Shape[][]): JoinedDamagedArea => {
    const damagedIndexes: number[][] = [];
    const connectedTraceIndexes: Map<string, number[]> = new Map();

    for (let row = 0; row < mainboard.length; row++) {
        for (let col = 0; col < mainboard[row].length; col++) {
            const cell = mainboard[row][col];

            if (cell.shape === '.' && !doesContainIndexes(damagedIndexes, [row, col])) {
                const area = findDamagedArea(row, col, mainboard);
                damagedIndexes.push(...area.damagedIndexes);
                area.connectedTraceIndexes.forEach(i => connectedTraceIndexes.set(getKey(i[0]), i[1]));
            }
        }
    }

    return {
        connectedTraceIndexes,
        damagedIndexes,
    };
};

interface DamagedCell {
    origin: number[] | null;
    traceDirection: DirectionSymbol;
    possibleDirections: DirectionSymbol[];
    fixed: boolean;
};

const getDamagedCells = (damagedIndexes: number[][], mainboard: Shape[][]): Map<string, DamagedCell> => {
    const damagedCells: Map<string, DamagedCell> = new Map();

    for (const index of damagedIndexes) {
        const key = getKey(index);
        let cell = damagedCells.get(key);

        if (!cell) {
            const { traces, damaged } = lookAround(index[0], index[1], mainboard);

            cell = {
                origin: traces[0] ? stepIntoDirection(index[0], index[1], traces[0]) : null,
                traceDirection: traces[0],
                possibleDirections: damaged,
                fixed: false,
            };

            damagedCells.set(key, cell);
        }
    }

    return damagedCells;
};

const repairCell = (
    damagedCell: DamagedCell,
    key: string,
    mainboard: Shape[][],
    index: number[],
    damagedCells: Map<string, DamagedCell>,
    connectedTraceIndexes: Map<string, number[]>
) => {
    const direction = damagedCell.possibleDirections[0];

    const shape = getShape(damagedCell.possibleDirections.concat(damagedCell.traceDirection));
    mainboard[index[0]][index[1]] = shape;

    damagedCell.fixed = true;

    const originKey = getKey(damagedCell.origin!);
    const endIndex = connectedTraceIndexes.get(originKey)!;
    connectedTraceIndexes.delete(originKey);

    const nextCellIndex = stepIntoDirection(index[0], index[1], direction);
    const nextKey = getKey(nextCellIndex);

    const nextDamagedCell = damagedCells.get(nextKey)!;

    if (nextDamagedCell.origin) {
        const nextShape = getShape([nextDamagedCell.traceDirection, oppositeDirections[direction]]);
        mainboard[nextCellIndex[0]][nextCellIndex[1]] = nextShape;
        nextDamagedCell.fixed = true;

        const nextEndIndex = connectedTraceIndexes.get(getKey(nextDamagedCell.origin))!;
        connectedTraceIndexes.delete(getKey(nextDamagedCell.origin))
        connectedTraceIndexes.set(getKey(nextEndIndex), endIndex);
        connectedTraceIndexes.set(getKey(endIndex), nextEndIndex);

        return;
    }

    nextDamagedCell.origin = index;
    nextDamagedCell.traceDirection = oppositeDirections[direction];

    connectedTraceIndexes.set(key, endIndex)
    connectedTraceIndexes.set(getKey(endIndex), index);
};

const filterOutLoops = (
    damagedCell: DamagedCell,
    index: number[],
    damagedCells: Map<string, DamagedCell>,
    connectedTraceIndexes: Map<string, number[]>
) => {
    for (const direction of damagedCell.possibleDirections) {
        const nextCellIndex = stepIntoDirection(index[0], index[1], direction); 
        const nextDamagedCell = damagedCells.get(getKey(nextCellIndex));

        if (nextDamagedCell?.fixed) {
            nextDamagedCell.possibleDirections = damagedCell.possibleDirections
                .filter(d => d !== oppositeDirections[direction]);
            continue;
        }

        if (!nextDamagedCell?.origin) {
            continue;
        }

        const nextEndIndex = connectedTraceIndexes.get(getKey(nextDamagedCell.origin!));

        if (getKey(nextEndIndex!) === getKey(damagedCell.origin!)) {
            damagedCell.possibleDirections = damagedCell
                .possibleDirections.filter(d => d !== direction);
            nextDamagedCell.possibleDirections = damagedCell
                .possibleDirections.filter(d => d !== oppositeDirections[direction]);
        }
    }
};

const repair = (joinedDamagedArea: JoinedDamagedArea, mainboard: Shape[][]) => {
    const { connectedTraceIndexes, damagedIndexes } = joinedDamagedArea;
    let notRepairedIndexes = damagedIndexes;

    const damagedCells = getDamagedCells(damagedIndexes, mainboard);

    while (notRepairedIndexes.length > 2) {
        const newNotRepairedIndexes: number[][] = [];

        for (const index of notRepairedIndexes) {
            const key = getKey(index);

            const damagedCell = damagedCells.get(key)!;

            if (damagedCell.fixed) {
                continue;
            }

            const { damaged, traces } = lookAround(index[0], index[1], mainboard);

            damagedCell.possibleDirections = damaged;

            if (traces.length === 2) {
                const firstOriginIndex = stepIntoDirection(index[0], index[1], traces[0]);
                const secondOriginIndex = stepIntoDirection(index[0], index[1], traces[1]);

                const firstEndIndex = connectedTraceIndexes.get(getKey(firstOriginIndex))!;
                const secondEndIndex = connectedTraceIndexes.get(getKey(secondOriginIndex))!;

                connectedTraceIndexes.delete(getKey(firstOriginIndex));
                connectedTraceIndexes.delete(getKey(secondOriginIndex));
                
                const shape = getShape(traces);
                mainboard[index[0]][index[1]] = shape;
                damagedCell.fixed = true;

                connectedTraceIndexes.set(getKey(firstEndIndex), secondEndIndex);
                connectedTraceIndexes.set(getKey(secondEndIndex), firstEndIndex);

                continue;
            };

            if (traces.length === 1) {
                damagedCell.origin = stepIntoDirection(index[0], index[1], traces[0]);
                damagedCell.traceDirection = traces[0];
            };

            if (!damagedCell.origin) {
                if (damaged.length === 2 && traces.length === 0) {
                    const shape = getShape(damaged);
                    mainboard[index[0]][index[1]] = shape;
                    damagedCell.fixed = true;
                    connectedTraceIndexes.set(key, index);
                } else {
                    newNotRepairedIndexes.push(index);
                }
                continue;
            }

            filterOutLoops(
                damagedCell,
                index,
                damagedCells,
                connectedTraceIndexes,
            );

            if (damagedCell.possibleDirections.length === 1) {
                repairCell(
                    damagedCell,
                    key,
                    mainboard,
                    index,
                    damagedCells,
                    connectedTraceIndexes
                );

                continue;
            }

            newNotRepairedIndexes.push(index);
        };

        if (newNotRepairedIndexes.length === notRepairedIndexes.length) {
            return;
        }

        notRepairedIndexes = newNotRepairedIndexes;
    }

    const index = notRepairedIndexes[0];
    const key = getKey(index);
    const damagedCell = damagedCells.get(key)!;

    const { damaged } = lookAround(index[0], index[1], mainboard);

    damagedCell.possibleDirections = damaged;

    repairCell(
        damagedCell,
        key,
        mainboard,
        index,
        damagedCells,
        connectedTraceIndexes
    );
};

const fullyRepair = (mainboard: Shape[][]): void => {
    const joinedDamagedArea = findDamagedAreas(mainboard);
    repair(joinedDamagedArea, mainboard);
}

const print = (mainboard: Shape[][]) => {
    console.log(mainboard
        .map(x => x
            .map(y => y.shape
                .replace('L', '└')
                .replace('7', '┐')
                .replace('F', '┌')
                .replace('J', '┘')
                .replace('|', '│')
                .replace('-', '─')
                .replace('#', '▓')
                .replace('.', '·')
            ).join('')
        ).join('\n')
    );
}

export const solve = (input: string): number => {
    const mainboard = parseInput(input);

    partiallyRepair(mainboard);
    fullyRepair(mainboard);

    print(mainboard);

    
    return calculatePrintingTime(mainboard);
};