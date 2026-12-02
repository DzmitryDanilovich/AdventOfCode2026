export const getCounts = <T>(array: T[]): Map<T, number> => {
    const counts: Map<T, number> = new Map();

    for (const item of array) {
        const currentCount = counts.get(item) ?? 0;
        counts.set(item, currentCount + 1);
    }

    return counts;
};

export const solve = (input: string, order: number = 1): number => {
    const ids: string[] = input.split('\n').filter(id => !!id);

    const counts = getCounts(ids);

    return [...counts.entries()]
        .sort((a, b) => (b[1] - a[1]) * order)
        .slice(0, 3)
        .reduce((acc, count) => acc * +count[0], 1);
}
