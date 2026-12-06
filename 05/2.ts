import { handleOperation, parseInput } from "./1.ts";

export const solve = (input: string): number => {
    const operations = parseInput(input);

    const states: string[] = ['0'];

    const possibleNumbers = new Set<number>();

    while (states.length) {
        const currentState = states.pop()!;

        for (const operation of operations) {
            const newState = handleOperation(operation, currentState);

            if (newState.length <= 4 && !possibleNumbers.has(+newState)) {
                states.push(newState);
                possibleNumbers.add(+newState);
            }
        }
    }

    return [...possibleNumbers].reduce((acc, n) => acc + n , 0)
};