import {
    type Cell,
    parseInput,
} from './1.ts'

const findSquares = (forest: Cell[][], rowId: number, colId: number): number => {
    const maxSide = Math.min(forest[rowId].length - rowId - 1, forest.length - colId - 1);

    let squaresCount = 0

    for (let i = 1; i <= maxSide; i++) {
        for (let s = 0; s < i; s++) {
            if (forest[rowId][colId + s] === '#'
                && forest[rowId + s][colId + i] === '#'
                && forest[rowId + i - s][colId] === '#'
                && forest[rowId + i][colId + i - s] === '#'
            ) {
                squaresCount++;
            }
        }
    }

    return squaresCount;
};

export const solve = (input: string): unknown => {
    const forest = parseInput(input);

    let squaresCount = 0;

    for (let rowId = 0; rowId < forest.length; rowId++) {
        for (let colId = 0; colId < forest[rowId].length; colId++) {
            squaresCount += findSquares(forest, rowId, colId);
        }
    }

    return squaresCount;
};
