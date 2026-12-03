export type Cell = '#' | '.';

export const parseInput = (input: string): Cell[][] => input
    .trim()
    .split('\n')
    .map(
        row => row.split('') as Cell[]
    );

const findSquares = (forest: Cell[][], rowId: number, colId: number): number => {
    const maxSide = Math.min(forest[rowId].length - rowId - 1, forest.length - colId - 1);

    let squaresCount = 0

    for (let i = 1; i <= maxSide; i++) {
        if (forest[rowId][colId + i] === '#'
            && forest[rowId + i][colId] === '#'
            && forest[rowId + i][colId + i] === '#'
        ) {
            squaresCount++;
        }
    }

    return squaresCount;
};


export const solve = (input: string): number => {
    const forest = parseInput(input);

    let squaresCount = 0;

    for (let rowId = 0; rowId < forest.length; rowId++) {
        for (let colId = 0; colId < forest[rowId].length; colId++) {
            if (forest[rowId][colId] === '#') {
                squaresCount += findSquares(forest, rowId, colId);
            }
        }
    }

    return squaresCount;
};
