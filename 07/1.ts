type Instructions = 'At' | 'From' | 'Between' | 'Outer';

interface BaseInstruction<T extends Instructions> {
    currentPoint: string;
    type: T;
};

interface At extends BaseInstruction<'At'> {
    coordinates: number[];
};

interface From extends BaseInstruction<'From'> {
    distance: number[];
    point: string;
};

interface Between extends BaseInstruction<'Between'> {
    point1: string;
    point2: string;
};

interface Outer extends BaseInstruction<'Outer'> {
    middlePoint: string;
    secondOuterPoint: string;
}

type Instruction = At | From | Between | Outer;

interface Point {
    name: string;
    instructions: Instruction[];
    coordinates?: number[]
};

type PointsMap = Map<string, Point>;

type InstructionResult = {
    result: 'success',
    coordinates: number[];
} | { 
    result: 'failure',
    missingPoints: string[]
};

type InstructionHandler<T extends Instruction> = (operation: T, pointsMap: PointsMap) => InstructionResult;

const parseInstruction = (rawInstructionFull: string): Instruction => {
    const [currentPoint, rawInstruction] = rawInstructionFull.split(' is ');


    if (rawInstruction.startsWith('at')) {
        const coordinates = rawInstruction
            .split(' ')[1]
            .split(',')
            .map(x => +x);

        return {
            currentPoint,
            type: 'At',
            coordinates,
        }
    }

    if (rawInstruction.includes('from')) {
        const [rawDistance, point] = rawInstruction
            .split(' from ');
        
        const distance = rawDistance
            .split(',')
            .map(x => +x);
        
        return {
            currentPoint,
            type: 'From',
            distance,
            point,
        }
    }

    if (rawInstruction.startsWith('between')) {
        const [point1, point2] = rawInstruction
            .slice('between '.length)
            .split(' and ');

        return {
            currentPoint,
            type: 'Between',
            point1,
            point2,
        }
    }

    throw new Error('Invalid instruction')
};

const parseInput = (input: string): Instruction[] =>  input
        .trim()
        .split('\n')
    .map(parseInstruction);

const setInstruction = (pointsMap: PointsMap, instruction: Instruction) => {
    let point: Point | undefined = pointsMap.get(instruction.currentPoint);

    if (!point) {
        point = {
            name: instruction.currentPoint,
            instructions: [],
        };
    }

    point.instructions.push(instruction);

    pointsMap.set(instruction.currentPoint, point);
};

const setOppositeInstruction = (pointsMap: PointsMap, instruction: From) => {
    const oppositeInstruction: From = {
        type: 'From',
        currentPoint: instruction.point,
        point: instruction.currentPoint,
        distance: instruction.distance.map(x => -x),
    };

    setInstruction(pointsMap, oppositeInstruction);
};

const setOuterPoints = (pointsMap: PointsMap, instruction: Between) => {
    const point1: Outer = {
        type: 'Outer',
        currentPoint: instruction.point1,
        middlePoint: instruction.currentPoint,
        secondOuterPoint: instruction.point2,
    };

    const point2: Outer = {
        type: 'Outer',
        currentPoint: instruction.point2,
        middlePoint: instruction.currentPoint,
        secondOuterPoint: instruction.point1,
    };

    setInstruction(pointsMap, point1);
    setInstruction(pointsMap, point2);
};

const buildPointsMap = (instructions: Instruction[]): PointsMap => {
    const pointsMap: PointsMap = new Map<string, Point>();
    
    for (const instruction of instructions) {
        setInstruction(pointsMap, instruction);

        if (instruction.type === 'From') {
            setOppositeInstruction(pointsMap, instruction);
        }

        if (instruction.type === 'Between') {
            setOuterPoints(pointsMap, instruction)
        }
    }

    return pointsMap;
};

const handleAt: InstructionHandler<At> = (
    instruction: At,
    _: PointsMap,
): InstructionResult => ({
    result: 'success',
    coordinates: instruction.coordinates,
});

const handleFrom: InstructionHandler<From> = (
    instruction: From,
    pointsMap: PointsMap,
): InstructionResult => {
    const fromPoint = pointsMap.get(instruction.point)!;

    if (fromPoint.coordinates) {
        const coordinates = [
            fromPoint.coordinates[0] + instruction.distance[0],
            fromPoint.coordinates[1] + instruction.distance[1],
        ];

        return {
            result: 'success',
            coordinates,
        }
    }

    return {
        result: 'failure',
        missingPoints: [fromPoint.name],
    }
};

const handleBetween: InstructionHandler<Between> = (
    instruction: Between,
    pointsMap: PointsMap,
): InstructionResult => {
    const point1 = pointsMap.get(instruction.point1)!;
    const point2 = pointsMap.get(instruction.point2)!;

    const missingPoints: string[] = [];

    if (!point1.coordinates) {
        missingPoints.push(point1.name);
    }

    if (!point2.coordinates) {
        missingPoints.push(point2.name);
    }

    if (!missingPoints.length) {
        const coordinates = [
            (point1.coordinates![0] + point2.coordinates![0]) / 2,
            (point1.coordinates![1] + point2.coordinates![1]) / 2,
        ];

        return {
            result: 'success',
            coordinates,
        }
    }

    return {
        result: 'failure',
        missingPoints,
    }
};

const handleOuter: InstructionHandler<Outer> = (
    instruction: Outer,
    pointsMap: PointsMap,
): InstructionResult => {
    const middlePoint = pointsMap.get(instruction.middlePoint)!;
    const secondOuterPoint = pointsMap.get(instruction.secondOuterPoint)!;

    const missingPoints: string[] = [];

    if (!middlePoint.coordinates) {
        missingPoints.push(middlePoint.name);
    }

    if (!secondOuterPoint.coordinates) {
        missingPoints.push(secondOuterPoint.name);
    }

    if (!missingPoints.length) {
        const coordinates = [
            (2 * middlePoint.coordinates![0]) - secondOuterPoint.coordinates![0],
            (2 * middlePoint.coordinates![1]) - secondOuterPoint.coordinates![1],
        ];

        return {
            result: 'success',
            coordinates,
        }
    }

    return {
        result: 'failure',
        missingPoints,
    }
};

type TypedInstruction<T> = Extract<Instruction, { type: T }>;

type HandleInstructionMap = {
    [K in Instructions]: InstructionHandler<TypedInstruction<K>>
};

const handleInstructionMap: HandleInstructionMap = {
    'At': handleAt,
    'From': handleFrom,
    'Between': handleBetween,
    'Outer' : handleOuter,
};

const handleInstruction = <K extends Instructions>(
    instruction: TypedInstruction<K>,
    pointsMap: PointsMap
) => handleInstructionMap[instruction.type](instruction, pointsMap);

export const solve = (input: string): string => {
    const instructions = parseInput(input);
    const pointsMap = buildPointsMap(instructions);

    const points: string[] = ['SHOVEL'];
    const processing = new Set<string>(['SHOVEL']);

    while (points.length) {
        const pointName = points.pop()!;
        const point = pointsMap.get(pointName)!;

        const results = point.instructions
            .map(instruction => handleInstruction(instruction, pointsMap));

        const successfulResult = results.find(r => r.result === 'success');

        if (successfulResult)
        {
            point.coordinates = successfulResult.coordinates;
            processing.delete(point.name);
            continue;
        }

        const missingPoints = new Set<string>(results
            .filter(r => r.result === 'failure')
            .flatMap(r => r.missingPoints)
        ).difference(processing);

        missingPoints.forEach(p => processing.add(p))
        points.push(pointName, ...missingPoints);
    }

    const coordinates = pointsMap.get('SHOVEL')!.coordinates!;

    return `${coordinates[0]},${coordinates[1]}`;
};

export {
    type Instruction,
    parseInput
};