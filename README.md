# Advent of Code 2026
https://adventofcode.com/2025

[![Build Status](https://github.com/cp4r3z/adventofcode-ts-2025/actions/workflows/node.js.yml/badge.svg)](https://github.com/cp4r3z/adventofcode-ts-2025/actions)
[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://raw.githubusercontent.com/cp4r3z/adventofcode-ts-2025/main/LICENSE)

# Notables / Spoilers

## Day 01
First Day

## Day 02
Creating number patterns. I avoided using string manipulation because I figured it would hurt performance, and then caved and used string manipulation for part 2. It turns out that it was as fast or faster than using mathematical operations.

## Day 04
2D Grid

## Day 05
More interval training

## Day 06
"Multi-Parent" tree. Most fun so far.

## Day 09
This took a very long time, mainly because of my silly bug sorting rectangles by area.
It however allowed me to try multiple approaches. Initially I checked intersections of the shape line segments with the candidate rectange. I ended up doing a line sweep algorithm through the shape to describe the shape as an interval of intervals. I never got around to creating an interval tree to store them. Maybe someday.

## Day 10

BFS for Part 1, storing light on/off states as a binary and then doing bitwise XOR to toggle. Tried BFS and DFS on Part 2, which work for the test input but blow the stack on the real inputs.

I copied the algorithm described [here](https://old.reddit.com/r/adventofcode/comments/1pk87hl/2025_day_10_part_2_bifurcate_your_way_to_victory/)

Research: Fast exponentiation

## Day 11

Fun with a tree graph, DFS recursion and caching 

## Day 12

The problem is a packing problem which is NP complete... fortunately the input data is very friendly.

# Setup

## Building

```
npm install -g typescript
```

**Ctrl+Shift+B**, tsc: build or tsc: watch

https://code.visualstudio.com/docs/typescript/typescript-compiling

## Running Unit Tests

*All Tests*
```shell
npm test
```
*Specific Day's Tests*
```shell
npm test 01
```

TODO: Consider https://nodejs.org/docs/latest-v20.x/api/test.html

## Debugging

In VSCode, enable "Auto Attach" and run the script with the --inspect flag.

https://code.visualstudio.com/docs/nodejs/nodejs-debugging

### npm run test (node-terminal)

The `launch.json` file is setup so you can run/debug the unit test of *the currently open* .ts file by simply hitting F5. 

* If you hit F5 from a top-level file (like this one!) all unit tests will be run.
* You'll have to hit Shift+F5 to stop the debugger and clear the terminal.
