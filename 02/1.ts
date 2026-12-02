const WAYPOINTS = ['r', 'o', 'y', 'g', 'b', 'v'] as const;
type Waypoint = (typeof WAYPOINTS)[number];

const waypointsOrder: Record<Waypoint, number> = WAYPOINTS.reduce(
    (acc, waypoint, index) => {
        acc[waypoint] = index;
        return acc;
    },
    {} as Record<Waypoint, number>
);

const calculateDistance = (a: Waypoint, b: Waypoint): number => {
    const diff = waypointsOrder[b] - waypointsOrder[a];
    return (diff + WAYPOINTS.length - 1) % WAYPOINTS.length + 1;
};

export const solve = (input: string): number => {
    const program = input.trim().split('') as Waypoint[];

    return program.reduce(
        (acc, step, index) => acc + calculateDistance(program[index - 1] || 'r' , step),
        0
    )
};
