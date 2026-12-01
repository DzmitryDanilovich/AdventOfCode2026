export const solve = (input: string): number => {
    const ids: string[] = input.split('\n').filter(id => !!id);

    const counts: Map<string, number> = new Map();

    for (const id of ids) {
        const currentCount = counts.get(id) ?? 0;
        counts.set(id, currentCount + 1);
    }

    return [...counts.entries()]
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3)
        .reduce((acc, count) => acc * +count[0], 1);
}
