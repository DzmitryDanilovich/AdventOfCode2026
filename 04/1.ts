const INSTRUCTIONS = ['r', 'o', 'y', 'g', 'b', 'v'] as const;
type Instruction = (typeof INSTRUCTIONS)[number];
export type InstructionSlot = Instruction | '?';

const parseInput = (input: string): InstructionSlot[][] => input
    .trim()
    .split('\n')
    .map(x => x.split('') as InstructionSlot[]);

const checkSize = (code: InstructionSlot[], index: number, size: number): boolean => {
    let indexN = index % size;

    while (indexN < code.length) {
        if (code[indexN] !== code[index] && code[indexN] !== '?') {
            return false;
        }

        indexN += size;
    }

    return true;
};

const findPossibleSizes = (code: InstructionSlot[], index: number, possibleSizes: number[]): number[] => {
    const sizes = [code.length];

    for (let size of possibleSizes) {
        if (checkSize(code, index, size)) {
            sizes.push(size);
        }
    }

    return sizes;
};

export const getMinimalInstructionsCount = (code: InstructionSlot[]): number => {
    let possibleSizes = [...code.keys().map(i => i + 1)];

    for (let i = 0; i < code.length; i++) {
        if (code[i] === '?') {
            continue;
        }

        possibleSizes = findPossibleSizes(code, i, possibleSizes);

        if (possibleSizes.length === 1) {
            return possibleSizes[0];
        }
    }

    return Math.min(...possibleSizes);
};

export const solve = (input: string): number =>  parseInput(input)
    .reduce(
        (acc, code) => acc + getMinimalInstructionsCount(code),
        0
    );
