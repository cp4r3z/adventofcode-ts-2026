import { In, Intersection, Interval } from "./interval.js";

// A "grid" counts vertices as units
// This only works for integer values
// 1,1 has a length of 1
// #
// 2,3 has a length of 2
//  ##
// The union of 1,1 and 2,3 is 1,3
// ###
export class GridInterval extends Interval {
    // Unit-Tested but abandoned
    static UnionOld(intervals: GridInterval[]): GridInterval[] {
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
        events.sort((a, b) => {
            // evaluate low first (because we don't want to prematurely close the interval)
            if (a.value === b.value) {
                return -1;
            }
            return a.value - b.value;
        });
        let rank = 0; // This is the running total of opening and closing the intervals
        // When rank goes from 0 to 1, open
        // When rank reaches 0, close
        const result: GridInterval[] = [];
        let working: GridInterval = new GridInterval(null, null);
        for (const e of events) {
            switch (e.type) {
                case "low":
                    rank++;
                    if (rank === 1) {
                        if (working.high && e.value - working.high <= 1) { // Should really only be 0 or 1
                            // So this is a continous interval in a grid
                            // continue on...
                            break;
                        }
                        if (working.low && working.high) {
                            result.push(working);
                            working = new GridInterval(null, null);
                        }
                        working.low = e.value;
                    }
                    break;
                case "high":
                    rank--;
                    if (rank === 0) {
                        working.high = e.value;
                    }
                    break;
            }
        }
        result.push(working); // the last one
        if (rank !== 0) {
            console.error('Dangling Interval');
        }

        return result;
    }

    // Unit-Tested
    static Union(intervals: GridInterval[]): GridInterval[] {
        const result = this.IntersectIntervalArrays(intervals, []);
        return result.get(In.This) as GridInterval[];
    }

    static Substract(intervals: GridInterval[], sub: GridInterval[]): GridInterval[] {
        const result = this.IntersectIntervalArrays(intervals, sub);
        return result.get(In.This) as GridInterval[];
    }

    static Overlap(a: GridInterval[], b: GridInterval[]): boolean {
        const result = this.IntersectIntervalArrays(a, b);
        const test = result.get(In.This|In.That);
        return result.get(In.This|In.That).length>0;
    }

    static IntersectIntervalArrays(AIntervals: GridInterval[], BIntervals: GridInterval[]): Intersection {
        const result = new Intersection();
        const endpointSet = new Set<number>();

        [...AIntervals, ...BIntervals].forEach(i => {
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
            stateAtEndpoint |= this.IntervalsContain(AIntervals, endpoint) ? In.This : 0;
            stateAtEndpoint |= this.IntervalsContain(BIntervals, endpoint) ? In.That : 0;
            if (stateAtEndpoint !== state) {
                // State has changed
                if (state !== In.Null) {
                    // Close current interval and add it to the result array
                    result.get(state).push(new GridInterval(low, high));
                }
                low = endpoint;
                state = stateAtEndpoint;
            }
            high = endpoint;
        });
        return result;
    }

    size(): number { return this.high - this.low + 1; }
}