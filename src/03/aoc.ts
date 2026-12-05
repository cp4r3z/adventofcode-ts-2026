import { Matrix3, Vector2 } from 'three'

Vector2.prototype.equals = function (v) {
    return (
        Math.abs(this.x - v.x) < 1e-6 && Math.abs(this.y - v.y) < 1e-6 // Number.EPSILON is too small. 
    );
};

class Forest {
    public trees: Vector2[] = [];
    private max = {
        x: 0,
        y: 0
    }

    constructor(input: string) {
        input
            .split('\n')
            .forEach((row, y) => {
                row.split('').forEach((s, x) => {
                    if (s === '#') {
                        const v = new Vector2(x, y);
                        this.trees.push(v);
                        if (v.x > this.max.x) this.max.x = v.x;
                        if (v.y > this.max.y) this.max.y = v.y;
                    }
                })
            })
    }

    countSquares(allowTilt: boolean = false): number {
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
            const t0 = this.trees[i];
            for (let j = i + 1; j < this.trees.length; j++) {
                const t1 = this.trees[j];
                let t2: Vector2;
                let t3: Vector2;
                if (t0.x === t1.x) {
                    // Part 1
                    const d = t1.distanceTo(t0); // Length of each side
                    const m = new Matrix3();
                    m.makeTranslation(d, 0); // Matrix3 is overkill here
                    // Now create "candidate" points for T2 and T3
                    t2 = t0.clone().applyMatrix3(m);
                    t3 = t1.clone().applyMatrix3(m);
                } else if (allowTilt && t1.x > t0.x && t1.y > t0.y) {
                    // Part 2
                    const t2t3 = this.candidateT2T3(t0, t1);
                    t2 = t2t3.t2; t3 = t2t3.t3;
                }
                if (!t2 || !t3) continue;
                // A bounds check to improve performance, which is still pretty awful
                if (t2.x > this.max.x ||
                    t2.y > this.max.y ||
                    t3.x > this.max.x ||
                    t3.y > this.max.y
                ) continue;
                if (!this.hasTree(t2)) continue;
                if (!this.hasTree(t3)) continue;
                count++; // Square found
            }
        }
        return count;
    }

    private hasTree(t: Vector2): boolean {
        return this.trees.some(_t => t.equals(_t)); // << Uses our overridden equal prototype
    }

    private candidateT2T3(t0: Vector2, t1: Vector2): { t2: Vector2, t3: Vector2 } {

        // Note: This can of course be done with matrix transformations too but it's an extra step

        /*
        const mRotationNeg90 = new Matrix3().makeRotation(-Math.PI / 2);
        const vOffset = vsub.clone().applyMatrix3(mRotationNeg90);
        const mTranslateSub = new Matrix3().makeTranslation(vOffset);
        */

        const vDelta = t1.clone().sub(t0) // Get the vector between t0 and t1
            .rotateAround(new Vector2(), -Math.PI / 2); // Rotate it -90deg
        let t2 = t0.clone().add(vDelta);
        let t3 = t1.clone().add(vDelta);
        return { t2, t3 };
    }
}

export const part1 = async (input: string): Promise<number | string> => {
    const forest = new Forest(input);
    const solution = forest.countSquares();
    return solution;
};

export const part2 = async (input: string): Promise<number | string> => {
    const forest = new Forest(input);
    const solution = forest.countSquares(true);
    return solution;
};
