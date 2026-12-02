export const WAYPOINTS = ['r', 'o', 'y', 'g', 'b', 'v'] as const;
export type Waypoint = (typeof WAYPOINTS)[number];

export const getOrder = (array: Waypoint[]): Record<Waypoint, number> => array.reduce(
    (acc, waypoint, index) => {
        acc[waypoint] = index;
        return acc;
    },
    {} as Record<Waypoint, number>
);

const waypointsOrder = getOrder([...WAYPOINTS]);

const calculateDistance = (a: Waypoint, b: Waypoint): number => {
    const diff = waypointsOrder[b] - waypointsOrder[a];
    return (diff + WAYPOINTS.length - 1) % WAYPOINTS.length + 1;
};

export const parseInput = (input: string) => input.trim().split('') as Waypoint[];

export const calculateDistances = (waypoints: Waypoint[]): number => waypoints.reduce(
    (acc, step, index) => acc + calculateDistance(waypoints[index - 1] || 'r', step),
    0
);

export const solve = (input: string): number => {
    const program = parseInput(input);

    return calculateDistances(program);
};
