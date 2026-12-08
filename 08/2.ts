import { parseInput } from './1.ts';

const getInitialIndexes = (passwordStart: number, requiredSeedLength: number): number[] => {
    const passwordIndexes: number[] = [];

    for (let i = passwordStart; i < requiredSeedLength; i++) {
        passwordIndexes.push(i);
    }

    return passwordIndexes;
};

const stepBack = (index: number, seedLength: number): number => {
    let length = seedLength;
    let step = 0;

    do {
        step++
        length += step;
    } while (length <= index);

    return step - 1 + length - 1 - index;
};

const findSeedIndex = (index: number, seedLength: number): number => {
    let newIndex = index;

    while (newIndex >= seedLength) {
        newIndex = stepBack(newIndex, seedLength);
    }

    return newIndex;
};

export const solve = (input: string): string => {
    const parsedInput = parseInput(input);
    parsedInput.passwordStart += 100000000000000;

    const requiredSeedLength = parsedInput.passwordStart + parsedInput.passwordLength - 1;

    const passwordIndexes = getInitialIndexes(parsedInput.passwordStart - 1, requiredSeedLength);

    const seedPasswordIndexes = passwordIndexes
        .map(i => findSeedIndex(i, parsedInput.seed.length));

    return seedPasswordIndexes
        .map(x => parsedInput.seed[x])
        .join('');
};
