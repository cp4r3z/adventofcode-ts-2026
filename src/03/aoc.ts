import { Matrix3, Vector2 } from 'three'

class Forest {
    public trees: Vector2[] = [];

    constructor(input: string) {
        input
            .split('\n')
            .forEach((row, y) => {
                row.split('').forEach((s, x) => {
                    if (s === '#') {
                        const v = new Vector2(x, y);
                        this.trees.push(v);
                    }
                })
            })
    }

    countSquares(): number {
        /**
         * T0 T2
         * #..#
         * ....
         * ....
         * #..#
         * T1 T3
         */
        let count = 0;
        for (let i = 0; i < this.trees.length; i++) {
            const T0 = this.trees[i];
            for (let j = i + 1; j < this.trees.length; j++) {
                const T1 = this.trees[j];
                if (T0.x === T1.x) {
                    const d = T1.distanceTo(T0); // Length of each side
                    const m = new Matrix3();
                    m.makeTranslation(d, 0);
                    // Now create "test" points for T2 and T3 and see if they exist.
                    const T2 = T0.clone().applyMatrix3(m);
                    if (!this.hasTree(T2)) continue;
                    const T3 = T1.clone().applyMatrix3(m);
                    if (!this.hasTree(T3)) continue;
                    count++; // Square found
                }
            }
        }
        return count;
    }

    private hasTree(t: Vector2): boolean {
        return this.trees.some(_t => t.equals(_t));
    }
}

export const part1 = async (input: string): Promise<number | string> => {
    const forest = new Forest(input);
    const solution = forest.countSquares();
    return solution;
};

export const part2 = async (input: string): Promise<number | string> => {
    const solution = 0;
    return solution;
};
