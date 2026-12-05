import * as Point from "./points.js"
import { XYZ } from "./points.js";
import { Vector2, Vector3 } from "./vectors.js";

export class Line2D {

    // TODO: Maybe take an optional parameter to specify infinite lines?
    public static Intersects = (L0: Line2D, L1: Line2D): Point.IPoint2D | null => {

        // Line L0 represented as a1x + b1y = c1
        const a1 = L0._p1.y - L0._p0.y;
        const b1 = L0._p0.x - L0._p1.x;
        const c1 = a1 * (L0._p0.x) + b1 * (L0._p0.y);

        // Line L1 represented as a2x + b2y = c2
        const a2 = L1._p1.y - L1._p0.y;
        const b2 = L0._p0.x - L1._p1.x;
        const c2 = a2 * (L1._p0.x) + b2 * (L1._p0.y);

        const determinant = a1 * b2 - a2 * b1;

        if (determinant == 0) {
            return null;
        }

        const x = (b2 * c1 - b1 * c2) / determinant;
        const y = (a1 * c2 - a2 * c1) / determinant;
        return new Point.XY(x, y);
    }

    private _p0: Point.XY; 
    private _p1: Point.XY;

    // Order matters if we turn this into a vector!
    constructor(p0: Point.IPoint2D, p1?: Point.IPoint2D) {
        if (p0 && !p1) {
            // Point
            this._p0 = p0.copy();
            this._p1 = p0.copy();
            return;
        }
        this._p0 = p0.copy();
        this._p1 = p1.copy();
    }

    get p0() { return this._p0 }
    get p1() { return this._p1 }

    toString = () => `(${this._p0.x},${this._p0.y})->(${this._p1.x},${this._p1.y})`;
}

export class LineSegment2D extends Line2D {
    // Returns the intersection or null
    // Units Tests OK
    public static Intersects = (L0: Line2D, L1: Line2D, includeEndpoints: boolean = false): Point.IPoint2D | null => {

        // For now, support straight up and down.
        const isL0Horizontal = L0.p0.y === L0.p1.y;
        const isL1Horizontal = L1.p0.y === L1.p1.y;
        if (isL0Horizontal === isL1Horizontal) {
            // console.error('Parallel?');
            // Do we care if they are co-linear?
            return null;
        }

        let lineH = isL0Horizontal ? L0 : L1;
        let lineV = isL0Horizontal ? L1 : L0;

        /**
         * if (!includeEndpoints) ...
         * 
         * This intersects:
         *  1
         * 0X00000
         *  1
         *  1
         * 
         * This does not:
         * 1
         * 0000000
         * 1
         * 1
         */

        // Evaluate x intersection
        const Hxs = [lineH.p0.x, lineH.p1.x].sort((a, b) => a - b);
        const Vx = lineV.p0.x;

        if (includeEndpoints) {
            if (Vx < Hxs[0] || Vx > Hxs[1]) {
                return null;
            }
        } else {
            if (Vx <= Hxs[0] || Vx >= Hxs[1]) {
                return null;
            }
        }

        const x = Vx;

        // Evaluate y intersection
        const Vys = [lineV.p0.y, lineV.p1.y].sort((a, b) => a - b);
        const Hy = lineH.p0.y;

        if (includeEndpoints) {
            if (Hy < Vys[0] || Hy > Vys[1]) {
                return null;
            }
        } else {
            if (Hy <= Vys[0] || Hy >= Vys[1]) {
                return null;
            }
        }

        const y = Hy;

        return new Point.XY(x, y);
    }

    // Is other co-linear and WITHIN this segment
    IncludesLineSegment = (other: LineSegment2D): boolean => {
        const isHorizontal = this.p0.y === this.p1.y;
        const otherHorizontal = other.p0.y === other.p1.y;
        if (isHorizontal !== otherHorizontal) return false;
        // They are both horizontal or both vertical
        if (isHorizontal) {
            if (this.p0.y !== other.p0.y) return false;
        } else {
            // Both vertical
            if (this.p0.x !== other.p0.x) return false;
        }
        // Colinear

        if (isHorizontal) {
            const thisSortedX = [this.p0.x, this.p1.x].sort((a, b) => a - b);
            const otherSortedX = [other.p0.x, other.p1.x].sort((a, b) => a - b);
            if (otherSortedX[0] < thisSortedX[0]) return false;
            if (otherSortedX[1] > thisSortedX[1]) return false;
        } else {
            const thisSortedY = [this.p0.y, this.p1.y].sort((a, b) => a - b);
            const otherSortedY = [other.p0.y, other.p1.y].sort((a, b) => a - b);
            if (otherSortedY[0] < thisSortedY[0]) return false;
            if (otherSortedY[1] > thisSortedY[1]) return false;
        }

        return true;
    }

    IncludesPoint = (P: Point.IPoint2D): boolean => {
        // Veritcal line
        if (P.x === this.p0.x && P.x === this.p1.x) {
            const yRange = [this.p0.y, this.p1.y].sort((a, b) => a - b);
            if (P.y >= yRange[0] && P.y <= yRange[1]) {
                return true;
            }
        }
        // Horizontal line
         if (P.y === this.p0.y&& P.y === this.p1.y) {
            const xRange = [this.p0.x, this.p1.x].sort((a, b) => a - b);
            if (P.x >= xRange[0] && P.x <= xRange[1]) {
                return true;
            }
        }
        return false
    }

    Equals = (other: LineSegment2D): boolean => {
        // sort both
        const thisSortedX = [this.p0.x, this.p1.x].sort((a, b) => a - b);
        const otherSortedX = [other.p0.x, other.p1.x].sort((a, b) => a - b);

        if (thisSortedX[0] !== otherSortedX[0] ||
            thisSortedX[1] !== otherSortedX[1])
            return false;

        const thisSortedY = [this.p0.y, this.p1.y].sort((a, b) => a - b);
        const otherSortedY = [other.p0.y, other.p1.y].sort((a, b) => a - b);

        if (thisSortedY[0] !== otherSortedY[0] ||
            thisSortedY[1] !== otherSortedY[1])
            return false;

        return true;
    }

    toVector = () => new Vector2(this.p1.x - this.p0.x, this.p1.y - this.p0.y);
}

export class Line3D {

    _p0: Point.XYZ;
    _p1: Point.XYZ;

    // Order doesn't matter
    constructor(p0: Point.IPoint3D, p1?: Point.IPoint3D) {
        if (p0 && !p1) {
            // Point
            this._p0 = p0.copy();
            this._p1 = p0.copy();
            return;
        }
        this._p0 = p0.copy();
        this._p1 = p1.copy();
    }

    //TODO: Getters?

    toString = () => `(${this._p0.x},${this._p0.y},${this._p0.z})->(${this._p1.x},${this._p1.y},${this._p0.z})`;
}

/**
 * direction from an origin
 * 
 * Stores references, not copies
 * 
 * In THREE.js, you could also use Line3
 */
export class Ray3 {
    constructor(public origin: XYZ, public direction: Vector3) {
        // TODO: Should we normalize the direction?
    }

    /**
     * Intersection documentation:
     * https://www.songho.ca/math/line/line.html#example_lineline
     * 
     * Reference2: Intersection of two lines in three-space, Ronald Goldman, Graphics Gems, page 304, 1990
     */

    intersect(r2: Ray3): XYZ {
        // Convert everything to (cloned) vectors
        const p: Vector3 = new Vector3(this.origin.x, this.origin.y, this.origin.z); // P1
        const v: Vector3 = this.direction.clone(); // v
        const q: Vector3 = new Vector3(r2.origin.x, r2.origin.y, r2.origin.z); // Q1
        const u: Vector3 = r2.direction.clone(); // u

        // find a = v x u
        const a: Vector3 = v.clone().cross(u); // cross product

        // find dot product = (v x u) . (v x u)
        const dot = a.dot(a); // inner product

        // if v and u are parallel (v x u = 0), then no intersection, return null
        if (dot === 0) {
            return null;
        }

        // find b = (Q1-P1) x u
        const b: Vector3 = Vector3.Subtract(q, p).cross(u); // cross product

        // find t = (b.a)/(a.a) = ((Q1-P1) x u) .(v x u) / (v x u) . (v x u)
        const t: number = b.dot(a) / dot;

        // find intersection point by substituting t to the line1 eq
        // Vector3 point = p + (t * v);
        const intersection: Vector3 = p.clone().add(v.multiplyScalar(t));

        const point = new XYZ(intersection.x, intersection.y, intersection.z);
        return point;
    }

    toString() {
        return `p:${this.origin.x},${this.origin.y},${this.origin.z}|v:${this.direction.x},${this.direction.y},${this.direction.z}`
    };
}
