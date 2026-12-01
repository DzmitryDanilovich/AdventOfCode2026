export const solve = (input: string, order: number = 1): number => {
    const ids: string[] = input.split('\n').filter(id => !!id);

    const counts: Map<string, number> = new Map();

    for (const id of ids) {
        const currentCount = counts.get(id) ?? 0;
        counts.set(id, currentCount + 1);
    }

    return [...counts.entries()]
        .sort((a, b) => (b[1] - a[1]) * order)
        .slice(0, 3)
        .reduce((acc, count) => acc * +count[0], 1);
}
