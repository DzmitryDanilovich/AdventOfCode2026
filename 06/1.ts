export type ConnectionMap = Map<number, Set<number>>;

interface Connection {
    fromId: number;
    toIds: number[];
};

interface DiagonalLight {
    id: number;
    passedLights: number[];
};

const parseConnection = (connectionString: string): Connection => {
    const [leftPart, rightPart] = connectionString.split('-');
    return {
        fromId: +leftPart,
        toIds: rightPart.split(',').map(x => +x),
    }
};

export const parseInput = (input: string): ConnectionMap => {
    const connectionMap = new Map<number, Set<number>>();
    
    const connections = input
        .trim()
        .split('\n')
        .map(parseConnection);
    
    for (const { fromId, toIds } of connections) {
        if (!connectionMap.get(fromId)) {
            connectionMap.set(fromId, new Set<number>());
        }

        for (const toId of toIds) {
            connectionMap.get(fromId)!.add(toId);

            if (!connectionMap.get(toId)) {
                connectionMap.set(toId, new Set<number>());
            }

            connectionMap.get(toId)!.add(fromId);
        }
    }

    return connectionMap;
};

export const findCornerLight = (connectionMap: ConnectionMap): number => {
    for (const [id] of connectionMap.entries()) {
        if (connectionMap.get(id)?.size === 2) {
            return id;
        }
    }

    throw new Error('No corners found');
}

const findNexDiagonalLight = (connectionMap: ConnectionMap, currentLight: DiagonalLight): DiagonalLight => {
    const { id: currentLightId, passedLights } = currentLight;

    const [...newPassedLights] = connectionMap
        .get(currentLightId)!
        .values()
        .filter(x => !passedLights.includes(x));

    const diagonalLights = connectionMap
        .get(newPassedLights[0])!
        .intersection(connectionMap.get(newPassedLights[1])!);
    
    diagonalLights.delete(currentLightId);
    const [nextLightId] = diagonalLights;

    return {
        id: nextLightId,
        passedLights: newPassedLights
    };
};

export const solve = (input: string): number => {
    const connectionMap = parseInput(input);

    const gridWidth = Math.sqrt(connectionMap.size);
    const centerIndex = Math.floor(gridWidth / 2);

    let currentLight: DiagonalLight = {
        id: findCornerLight(connectionMap),
        passedLights: []
    };

    for (let i = 0; i < centerIndex; i++) {
        currentLight = findNexDiagonalLight(connectionMap, currentLight);
    }

    return currentLight.id;
};
