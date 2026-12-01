import fs from 'node:fs';

const dayNumber = process.argv[2];

if (!dayNumber) {
    throw new Error(`Day number should be provided`)
}

const defaultPartContent = `export const solve = (input: string): unknown => {

};
`;

const dayDirectoryUrl = new URL(`./${dayNumber}/`, import.meta.url);

fs.mkdirSync(dayDirectoryUrl);

const createFile = (name: string, content: string = '') =>
    fs.writeFileSync(new URL(`${name}`, dayDirectoryUrl), content);

createFile('input.txt');
createFile('input-test.txt');
createFile('1.ts', defaultPartContent);
createFile('2.ts', defaultPartContent);
