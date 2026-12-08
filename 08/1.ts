interface Input {
    seed: string,
    passwordStart: number;
    passwordLength: number;
};

const parseInput = (input: string): Input => {
    const [seed, passwordStart, passwordLength] = input
        .trim()
        .split('\n')
        .map(x => x
            .split(' ')
            .at(-1)
    );
    
    return {
        seed: seed!,
        passwordStart: +passwordStart!,
        passwordLength: +passwordLength!,
    }
};

export const solve = (input: string): string => {
    const parsedInput = parseInput(input);

    let seed = parsedInput.seed.split('');

    const requiredSeedLength = parsedInput.passwordStart + parsedInput.passwordLength;

    let step = 1;
    while (seed.length < requiredSeedLength) {
        const extension = seed
            .slice(step - 1, (step * 2) - 1)
            .reverse();
        
        seed.push(...extension);

        step++;
    }

    return seed
        .slice(parsedInput.passwordStart - 1, requiredSeedLength - 1)
        .join('');
};

export {
    parseInput,
};