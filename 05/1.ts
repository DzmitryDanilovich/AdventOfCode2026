const operations = ['_', '*', '/', '->', 'oct', 'bksp'] as const;
type Operations = (typeof operations)[number];

interface BaseOperation<T extends Operations> {
    type: T;
};

interface Append extends BaseOperation<'_'> {
    type: '_';
    value: number;
};

interface Multiplication extends BaseOperation<'*'> {
    type: '*';
    value: number;
};

interface Division extends BaseOperation<'/'> {
    type: '/';
    value: number;
};

interface Replacement extends BaseOperation<'->'> {
    type: '->';
    from: number;
    to: number;
};

interface Octal extends BaseOperation<'oct'> {
    type: 'oct';
};

interface Backspace extends BaseOperation<'bksp'> {
    type: 'bksp'
};

type Operation = Append
    | Multiplication
    | Division
    | Replacement
    | Octal
    | Backspace;

const parseOperation = (rawOperation: string): Operation => {
    const operation = rawOperation.slice(1, - 1);

    if (operation.length === 1) {
        return {
            type: '_',
            value: +operation,
        };
    }

    if (operation.startsWith('*')) {
        return {
            type: '*',
            value: +operation[1],
        }
    }

    if (operation.startsWith('/')) {
        return {
            type: '/',
            value: +operation[1],
        }
    }

    if (operation.slice(1, -1) === '->') {
        return {
            type: '->',
            from: +operation[0],
            to: +operation[3],
        }
    }

    if (operation === 'oct') {
        return {
            type: 'oct',
        }
    }

    if (operation === 'bksp') {
        return {
            type: 'bksp',
        }
    }

    throw new Error('Invalid operation');
};

type OperationHandler<T extends Operation> = (operation: T, currentValue: string) => string;

const handleAppend: OperationHandler<Append> = (
    append: Append,
    currentState: string,
): string => {
    if (currentState === '0') {
        return `${append.value}`;
    }

    return `${currentState}${append.value}`;
};

const handleMultiplication: OperationHandler<Multiplication> = (
    multiplication: Multiplication,
    currentState: string,
): string => `${+currentState * multiplication.value}`;;

const handleDivision: OperationHandler<Division> = (
    division: Division,
    currentState: string,
): string => `${Math.floor(+currentState / division.value)}`;;

const handleReplacement: OperationHandler<Replacement> = (
    replacement: Replacement,
    currentState: string,
): string => currentState.replaceAll(`${replacement.from}`, `${replacement.to}`);

const handleOctal: OperationHandler<Octal> = (
    _: Octal,
    currentState: string,
): string => (+currentState).toString(8);

const handleBackspace: OperationHandler<Backspace> = (
    _: Backspace,
    currentState: string,
): string => currentState.slice(0, -1);

type TypedOperation<T> = Extract<Operation, { type: T }>;

type HandleOperationMap = {
    [K in Operations]: OperationHandler<TypedOperation<K>>
};

const handleOperationMap: HandleOperationMap = {
    '_': handleAppend,
    '*': handleMultiplication,
    '/': handleDivision,
    '->': handleReplacement,
    'oct': handleOctal,
    'bksp': handleBackspace,
};

export const handleOperation = <K extends Operations>(
    operation: TypedOperation<K>,
    currentState: string
) => handleOperationMap[operation.type](operation, currentState);

export const parseInput = (input: string): Operation[] => input
    .trim()
    .split(' ')
    .map(parseOperation);

const performOperation = (operations: Operation[], currentState = '0', pressNumber = 1): Set<number> => {
    let possibleNumbers = new Set<number>();

    for (const operation of operations) {
        const newState = handleOperation(operation, currentState);
        const nextPossibleResults = pressNumber < 3 ? performOperation(operations, newState, pressNumber + 1) : [];

        possibleNumbers = new Set([
            +newState,
            ...possibleNumbers,
            ...nextPossibleResults,
        ]);
    }

    return possibleNumbers;
};

export const solve = (input: string): number => {
    const operations = parseInput(input);

    const possibleNumbers = performOperation(operations);

    return [...possibleNumbers].reduce((acc, n) => acc + n , 0)
};
