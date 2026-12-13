type OperationType = '+' | '-';
type ConditionType = '>' | '<';

type Operation = (acc: number) => number;
type Condition = (acc: number) => boolean;
type Expression = (acc: number) => number;

type BaseOperation = (acc: number, operand: number) => number; 

const operations = {
    '+': (acc, operand) => acc + operand,
    '-': (acc, operand) => operand - acc,
} as const satisfies Record<OperationType, BaseOperation>;

type BaseCondition = (acc: number, operand: number) => boolean;

const conditions = {
    '>': (acc, operand) => acc > operand,
    '<': (acc, operand) => acc < operand,
} as const satisfies Record<ConditionType, BaseCondition>;

const parseOperation = (rawOperation: string): Operation => {
    const [operand1, operationType, operand2] = rawOperation.split(' ');

    const operand = Number.isNaN(+operand1) ? +operand2 : +operand1;

    return (acc) => operations[operationType as OperationType](acc, operand);
};

const parseCondition = (rawCondition: string): Condition => {
    const [operand1, conditionType, operand2] = rawCondition.split(' ');

    const operand = Number.isNaN(+operand1) ? +operand2 : +operand1;

    return (acc) => conditions[conditionType as ConditionType](acc, operand);
};

const createExpression = (operation: Operation, condition: Condition | null): Expression =>
    (acc: number): number => {
        if (!condition || condition(acc)) {
            return operation(acc);
        }

        return acc;
    };

const parseInstruction = (rawInstruction: string): Expression => {
    const rawRightPart = rawInstruction.split(' = ')[1];
    const [rawOperation, rawCondition] = rawRightPart.split(' if ');

    const operation = parseOperation(rawOperation);
    const condition = rawCondition ? parseCondition(rawCondition) : null;

    return createExpression(operation, condition);
};

const parseInput = (input: string) => {
    return input
        .trim()
        .split('\n')
        .map(parseInstruction);
};

export const solve = (input: string): number => {
    const expresiions = parseInput(input);

    return expresiions.reduce((acc, expression) => expression(acc), 2026);
};

export {
    type OperationType,
    type ConditionType,
};