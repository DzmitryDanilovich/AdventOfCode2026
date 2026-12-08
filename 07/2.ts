import {
    type Instruction,
    parseInput
} from "./1.ts";

const indexPoints = (instructions: Instruction[]): Map<string, number> => {
    const points = new Set<string>();

    for (const instruction of instructions) {
        points.add(instruction.currentPoint);

        if (instruction.type === 'From') {
            points.add(instruction.point);
        }

        if (instruction.type === 'Between') {
            points.add(instruction.point1);
            points.add(instruction.point2);
        }
    }

    return new Map<string, number>([...points].map((point, index) => [point, index]));
};

const assembleMatrixes = (
    instructions: Instruction[],
    indexedPoints: Map<string, number>
): number[][][] => {
    const matrixX: number[][] = Array.from(
        { length: instructions.length },
        () => new Array(indexedPoints.size + 1).fill(0)
    );

    const matrixY: number[][] = Array.from(
        { length: instructions.length },
        () => new Array(indexedPoints.size + 1).fill(0)
    );

    for (let i = 0; i < instructions.length; i++) {
        const instruction = instructions[i];

        if (instruction.type === 'At') {
            const currentPointIndex = indexedPoints.get(instruction.currentPoint)!;

            matrixX[i][currentPointIndex] = 1
            matrixX[i][indexedPoints.size] = instruction.coordinates[0];

            matrixY[i][currentPointIndex] = 1
            matrixY[i][indexedPoints.size] = instruction.coordinates[1];
        }

        if (instruction.type === 'From') {
            const currentPointIndex = indexedPoints.get(instruction.currentPoint)!;
            const fromPointIndex = indexedPoints.get(instruction.point)!;

            matrixX[i][currentPointIndex] = 1
            matrixX[i][fromPointIndex] = -1
            matrixX[i][indexedPoints.size] = instruction.distance[0];

            matrixY[i][currentPointIndex] = 1
            matrixY[i][fromPointIndex] = -1
            matrixY[i][indexedPoints.size] = instruction.distance[1];
        }

        if (instruction.type === 'Between') {
            const currentPointIndex = indexedPoints.get(instruction.currentPoint)!;
            const point1Index = indexedPoints.get(instruction.point1)!;
            const point2Index = indexedPoints.get(instruction.point2)!;

            matrixX[i][currentPointIndex] = 2
            matrixX[i][point1Index] = -1
            matrixX[i][point2Index] = -1
            matrixX[i][indexedPoints.size] = 0;

            matrixY[i][currentPointIndex] = 2
            matrixY[i][point1Index] = -1
            matrixY[i][point2Index] = -1
            matrixY[i][indexedPoints.size] = 0;
        }
    }

    return [matrixX, matrixY];
};

const eliminateColumn = (pivotRow: number, pivotCol: number, matrix: number[][]): void => {
    const divisor = matrix[pivotRow][pivotCol];

    for (let col = 0; col < matrix[pivotRow].length; col++) {
        matrix[pivotRow][col] /= divisor;
    }

    for (let row = 0; row < matrix.length; row++) {
        if (row === pivotRow) {
            continue;
        }

        const factor = matrix[row][pivotCol];

        for (let col = pivotCol; col < matrix[row].length; col++) {
            matrix[row][col] -= matrix[pivotRow][col] * factor;
        }
    }
};

const findNonZeroRow = (pivotRow: number, col: number, matrix: number[][]): number | null => {
    for (let row = pivotRow; row < matrix.length; row++) {
        if (matrix[row][col]) {
            return row;
        }
    }

    return null;
};

const reduceRows = (matrix: number[][]): number[][] => {
    let row = 0;

    for (let col = 0; row < matrix.length && col < matrix[row].length - 1; col++) {
        const nonZeroRow = findNonZeroRow(row, col, matrix);

        if (nonZeroRow === null) {
            continue;
        };

        [matrix[row], matrix[nonZeroRow]] = [matrix[nonZeroRow], matrix[row]];

        eliminateColumn(row, col, matrix);
        row++;
    }

    return matrix;
};

const isBasis = (row: number[], valueCol: number): boolean => {
    for (let col = 0; col < row.length - 1; col++) {
        if (row[col] && col !== valueCol) {
            return false;
        }
    }

    return true;
};

const findSolutionForColumn = (resultCol: number, matrix: number[][]) => {
    for (const row of matrix) {
        if (!row[resultCol]) {
            continue;
        }

        if (isBasis(row, resultCol)) {
            return row.at(-1)! / row[resultCol];
        }
    }

    throw new Error('No single solution found');
};

export const solve = (input: string): string => {
    const instructions = parseInput(input);
    const indexedPoints = indexPoints(instructions);

    const [matrixX, matrixY] = assembleMatrixes(instructions, indexedPoints)
        .map(reduceRows);

    const col = indexedPoints.get('X')!;
    
    const x = findSolutionForColumn(col, matrixX);
    const y = findSolutionForColumn(col, matrixY);

    return `${x},${y}`;
};
