import { type InstructionSlot, getMinimalInstructionsCount } from "./1.ts";

const parseInput = (input: string): InstructionSlot[] => input
    .replaceAll('\n', '')
    .split('') as InstructionSlot[];

export const solve = (input: string): number => getMinimalInstructionsCount(parseInput(input));
