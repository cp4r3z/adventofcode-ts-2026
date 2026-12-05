import { Rectangle } from "../common/base/shapes.js";
import { Grid2D, GridPoint } from "../common/grids/grid.js";


class Forest extends Grid2D {
    // findAccessible(): GridPoint[] {
    //     const accessible = [];
    //     const self = this;
    //     self.forEach(function (node) {
    //         if (node.Value !== '@') return;
    //         const neighbors = self.getNeighbors(node, true);
    //         const emptyNeighbors = neighbors.filter(function (node) {
    //             return node.Value === self.getOptions().defaultValue;
    //         });
    //         if (emptyNeighbors.length > 4) {
    //             accessible.push(node);
    //         }
    //     });
    //     return accessible;
    // }
    //private squares: Rectangle[];
    findSquares(): void{
            /// go through all points... maybe sort by x, then y?
            const sorted = [...this.values()].sort((a,b)=>a.x-b.x);
            //const byX=Object.groupBy(this,"test");
            debugger;
    }
}

export const part1 = async (input: string): Promise<number | string> => {
    const forest = new Forest({ defaultValue: '.', setOnGet: false});
    forest.setFromString2D(input);
    forest.findSquares();
    const solution = 0;
    return solution;
};

export const part2 = async (input: string): Promise<number | string> => {
    const solution = 0;
    return solution;
};
