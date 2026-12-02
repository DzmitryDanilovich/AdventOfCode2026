import { getCounts } from '../01/1.ts'
import {
    WAYPOINTS,
    type Waypoint,
    getOrder,
    calculateDistances,
    parseInput,
} from "./1.ts";

const getReverseOrder = (array: Waypoint[]): Record<Waypoint, number> => {
    const [first, ...rest] = array;
    return getOrder([first, ...rest.toReversed()]);
}

const reverseWaypointsOrder = getReverseOrder([...WAYPOINTS]);

export const solve = (input: string): number => {
    const program = parseInput(input);

    const counts = getCounts(program);
    const countsEntries = [...counts.entries()];

    const sameColorDistances = countsEntries.reduce(
        (acc, waypointCount) => acc + ((waypointCount[1] - 1) * WAYPOINTS.length),
        0
    );

    const colorChanges = countsEntries
        .map(entry => entry[0])
        .sort((a, b) => reverseWaypointsOrder[a] - reverseWaypointsOrder[b]);

    const betweenColorsDistances = calculateDistances(colorChanges);

    return sameColorDistances + betweenColorsDistances;
};
