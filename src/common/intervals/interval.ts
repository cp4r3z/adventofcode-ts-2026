export interface IInterval {
    // Apparently we cannot define constructor signatures here...
    low: number,
    high: number,
    toString(): string,
    //size():number,
    //Contains(input: number): boolean,
    Equals(that: IInterval): boolean,
    clone():IInterval;
    //IntersectWith(that: IInterval): Intersection,
    //Union(that: IInterval): IInterval[]
}

export enum In { // Whether or not we're currently in the this or that intervals. Is the bracket open.
    Null = 0,
    This = 1 << 0, // 1
    That = 1 << 1, // 2
    //Both = 1 << 2, // 4
};

export class Intersection extends Map<number, IInterval[]> {
    constructor() {
        super();
        this.set(In.This, []);
        this.set(In.That, []);
        this.set(In.This | In.That, []);
        // We don't care about null for now ???
    }
}

/**
 * For this interval
 * [0, 1] goes from point 0 to point 1 and has a length of 1
 * If you want something like a grid, where [0,1] is actually length 2, consider gridInterval
 */
export class Interval implements IInterval {

    static Union(intervals: Interval[]): Interval[] {
        type Event = {
            type: "low" | "high";
            value: number;
        };
        // sort all endpoint Events

        let events: Event[] = [];
        for (const i of intervals) {
            events.push({ type: "low", value: i.low });
            events.push({ type: "high", value: i.high });
        }
        events.sort((a, b) =>{
            // evaluate low first (because we don't want to prematurely close the interval)
            if (a.value === b.value){
                return -1;
            }
            return a.value - b.value;
            // let A = a.value;
            // if (a.type === "low") A
            // let B = b.value;
            // return A-B;
        });
        let rank = 0; // This is the running total of opening and closing the intervals
        // When rank goes from 0 to 1, open
        // When rank reaches 0, close
        const result: Interval[] = [];
        let working: Interval;
        for (const e of events) {
            switch (e.type) {
                case "low":
                    rank++;
                    if (rank === 1) {
                        working = new Interval(e.value, Infinity);
                    }
                    break;
                case "high":
                    rank--;
                    if (rank === 0) {
                        working.high = e.value;
                        result.push(working);
                    }
                    break;
            }
        }
        if (rank !== 0) {
            console.error('Dangling Interval');
        }

        return result;
    }

    static IntervalsContain(intervals: Interval[], input: number): boolean {
        for (const i of intervals) {
            if (i.contains(input)) {
                return true;
            }
        }
        return false;
    }

    constructor(public low: number, public high: number) {
        if (high < low) {
            throw new Error("Invalid Params: high cannot be greater than low");
        }
    }

    toString() { return "[" + this.low + "," + this.high + "]"; };

    contains(input: number) { return input >= this.low && input <= this.high };

    Equals(that: IInterval) { return that.low === this.low && that.high === this.high }

    // I'm not actually sure this behaves the way we want.
    // I think this is accurate for Grids only
    IntersectWith(that: Interval): Intersection {
        const result = new Intersection();
        const endpointSet = new Set<number>();

        [this, that].forEach(i => {
            endpointSet.add(i.low - 1);
            endpointSet.add(i.low);
            endpointSet.add(i.high);
            endpointSet.add(i.high + 1);
        });

        const endpoints = [...endpointSet].sort((a, b) => a - b);

        // This is somewhat of a sliding window or sweeping pattern,
        // where we slide across the endpoints and adjust low and high

        let state = In.Null; // Always null to start out with
        let low: number, high: number;

        endpoints.forEach(endpoint => {
            let stateAtEndpoint = In.Null;
            stateAtEndpoint |= this.contains(endpoint) ? In.This : 0;
            stateAtEndpoint |= that.contains(endpoint) ? In.That : 0;
            if (stateAtEndpoint !== state) {
                // State has changed
                if (state !== In.Null) {
                    // Close current interval and add it to the result array
                    result.get(state).push(new Interval(low, high));
                }
                low = endpoint;
                state = stateAtEndpoint;
            }
            high = endpoint;
        });
        return result;
    }

    Union(that: Interval): Interval[] {
        // Possible outcomes:
        // Return single interval (if overlap) or two (this and that)

        let lesser: IInterval = this;
        let greater: IInterval = that;
        if (this.low > that.low) {
            lesser = that;
            greater = this;
        }
        // this Interval starts either before or at that interval
        if (lesser.high >= greater.low) {
            // Intervals overlap
            const high = Math.max(lesser.high, greater.high);
            const union = new Interval(lesser.low, high);
            return [union];
        }

        return [this, that];
    }

    clone(): Interval { return new Interval(this.low, this.high); }

    size(): number { return this.high - this.low; }
}