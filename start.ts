import fs from 'node:fs';

type Solve = (input: string) => unknown;
type SolutionModule = { solve: Solve };

const isSolutionModule = (mod: unknown): mod is SolutionModule =>
    typeof mod === 'object'
    && mod !== null
    && 'solve' in mod
    && typeof mod.solve === 'function';

const dayNumber = process.argv[2];
const partNumber = process.argv[3]; 
const isTest: boolean = process.argv.includes('--test');

if (!dayNumber || !partNumber) {
    throw new Error(`Both day and part numbers should be provided`)
}

const dayDirectoryUrl = new URL(`./${dayNumber}/`, import.meta.url);
const inputFileUrl = new URL(isTest ? 'input-test.txt' : 'input.txt', dayDirectoryUrl);
const input: string = fs.readFileSync(inputFileUrl, 'utf8');

const module: unknown = await import(new URL(`${partNumber}.ts`, dayDirectoryUrl).href);

if (!isSolutionModule(module)) {
    throw new Error(`./${dayNumber}/${partNumber}.ts must export a function named "solve"`);
}

const startTime = performance.now();
const result = module.solve(input);
const endTime = performance.now();

console.log('');
console.log(result)
console.log('');
console.log(`${((endTime - startTime) / 1000).toFixed(4)}s`);
