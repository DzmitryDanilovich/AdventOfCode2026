import {
    type OperationType,
    type ConditionType,
} from './1.ts'

type ShiftingOperation = (acc: number[]) => number[];
type SplittingCondition = (acc: number[], potentialResult: number[]) => number[][];

type ReverseExpression = (acc: number[]) => number[][];

type BaseShiftingOperation = (acc: number[], operand: number) => number[]; 

const shiftingOperations = {
    '+': (acc, operand) => [acc[0] - operand, acc[1] - operand],
    '-': (acc, operand) => [operand - acc[1], operand - acc[0]],
} as const satisfies Record<OperationType, BaseShiftingOperation>;

type BaseSplittingCondition = (acc: number[], potentialResult: number[], operand: number) => number[][];

const splittingConditions = {
    '>': (acc, potentialResult, operand) => {
        const result: number[][] = [];

        if (potentialResult[1] > operand) {
            result.push([Math.max(potentialResult[0], operand + 1), potentialResult[1]])
        }

        if (acc[0] <= operand) {
            result.push([acc[0], Math.min(acc[1], operand)]);
        }

        return result;
    },
    '<': (acc, potentialResult, operand) => {
        const result: number[][] = [];
        
        if (potentialResult[0] < operand) {
            result.push([potentialResult[0], Math.min(potentialResult[1], operand - 1)]);
        }
        
        if (acc[1] >= operand) {
            result.push([Math.max(acc[0], operand), acc[1]])
        }
        
        return result;
    },
} as const satisfies Record<ConditionType, BaseSplittingCondition>;

const parseShiftingOperation = (rawOperation: string): ShiftingOperation => {
    const [operand1, operationType, operand2] = rawOperation.split(' ');

    const operand = Number.isNaN(+operand1) ? +operand2 : +operand1;

    return (acc) => shiftingOperations[operationType as OperationType](acc, operand);
};

const parseSplittingCondition = (rawCondition: string): SplittingCondition => {
    const [operand1, conditionType, operand2] = rawCondition.split(' ');

    const operand = Number.isNaN(+operand1) ? +operand2 : +operand1;

    return (acc, potentialResult) => splittingConditions[conditionType as ConditionType](acc, potentialResult, operand);
};

const createReverseExpression = (
    shiftingOperation: ShiftingOperation,
    splittingCondition: SplittingCondition | null
): ReverseExpression =>
    (acc: number[]): number[][] => {
        const potentialResult = shiftingOperation(acc);

        if (!splittingCondition) {
            return [potentialResult];
        }

        return splittingCondition(acc, potentialResult);
    };

const parseInstruction = (rawInstruction: string): ReverseExpression => {
    const rawRightPart = rawInstruction.split(' = ')[1];
    const [rawOperation, rawCondition] = rawRightPart.split(' if ');

    const shiftingOperation = parseShiftingOperation(rawOperation);
    const splittingCondition = rawCondition ? parseSplittingCondition(rawCondition) : null;

    return createReverseExpression(shiftingOperation, splittingCondition );
};

const parseInput = (input: string) => {
    return input
        .trim()
        .split('\n')
        .map(parseInstruction);
};

const mergeRanges = (sourceRange: number[], targetRange: number[]): number[] => [
    Math.min(sourceRange[0], targetRange[0]), Math.max(sourceRange[1], targetRange[1])
];
        
const findRanges = (expressions: ReverseExpression[]): number[][] => {
    let startsToEnds = new Map<number, number>([[2026, 2026]]);

    for (const expression of expressions) {
        const newStartsToEnds = new Map<number, number>();
        const newEndsToStarts = new Map<number, number>();

        const newRanges = startsToEnds.entries().flatMap(expression);

        for (const newRange of newRanges) {
            let mergeableRange: number[] = [];
            
            const nextKey = newRange[1] + 1;
            const previousKey = newRange[0] - 1;

            if (newStartsToEnds.has(nextKey)) {
                mergeableRange = [nextKey, newStartsToEnds.get(nextKey)!]
            }

            if (newEndsToStarts.has(previousKey)) {
                mergeableRange = [newEndsToStarts.get(previousKey)!, previousKey]
            }

            let mergedRange = newRange;

            if (mergeableRange.length) {
                mergedRange = mergeRanges(mergeableRange, newRange);
                newStartsToEnds.delete(mergeableRange[0]);
                newEndsToStarts.delete(mergeableRange[1])
            }

            newStartsToEnds.set(mergedRange[0], mergedRange[1]);
            newEndsToStarts.set(mergedRange[1], mergedRange[0]);
        }

        startsToEnds = newStartsToEnds;
    };

    return [...startsToEnds.entries()];
};

const countResults = (ranges: number[][]): number => {
    let count = 0;

    for (const range of ranges) {
        count += range[1] - range[0] + 1;
    }

    return count;
}

export const solve = (input: string): number => {
    const expressions = parseInput(input);
    expressions.reverse();

    const ranges = findRanges(expressions);

    return countResults(ranges);
};
