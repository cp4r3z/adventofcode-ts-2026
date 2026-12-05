// Copied, shamelessly, from https://www.geeksforgeeks.org/dsa/interval-tree/

import { IInterval } from "./interval.js";

// Structure to represent an interval
class Interval implements IInterval{
    constructor(public low:number, public high:number) {
    }

    toString() { return "[" + this.low + "," + this.high + "]"; }
    Equals(that: IInterval) { return that.low === this.low && that.high === this.high }
    clone(): Interval { return new Interval(this.low, this.high); }
}

// Structure to represent a node in Interval Search Tree
class Node {
    max: number;
    left: Node;
    right: Node;
    i: Interval;
    constructor(i: Interval) {
        this.i = i;  
        this.max = i.high;
        this.left = null;
        this.right = null;
    }

    toString() {
        this.left?.toString();
        console.log("[" + this.i.low + ", " + this.i.high + "]" + " max = " + this.max);
        this.right?.toString();
    }
}
// A utility function to create a new Interval Search Tree Node
// function newNode(i:Interval) {
//     let temp = new Node(i.clone());
//     return temp;
// }

// A utility function to insert a new Interval Search Tree Node
// This is similar to BST Insert.  Here the low value of interval
// is used tomaintain BST property
function insert(root:Node, i:Interval):Node {
    
    // Base case: Tree is empty, new node becomes root
    if (root === null)
        return new Node(i.clone());
        
    // Get low value of interval at root
    const l = root.i.low;
    
    // If root's low value is smaller, 
    // then new interval goes to left subtree
    if (i.low < l)
        root.left = insert(root.left, i);
        
    // Else, new node goes to right subtree.
    else
        root.right = insert(root.right, i);
        
    // Update the max value of this ancestor if needed
    if (root.max < i.high)
        root.max = i.high;
    return root;
}

// A utility function to check if given two intervals overlap
function isOverlapping(i1:Interval, i2:Interval) {
    return i1.low <= i2.high && i2.low <= i1.high;
}

// The main function that searches a given 
// interval i in a given Interval Tree.
function overlapSearch(root:Node, i:Interval):Interval {
    
    // Base Case, tree is empty
    if (root === null) return null;
    
    // If given interval overlaps with root
    if (isOverlapping(root.i, i))
        return root.i;
        
    // If left child of root is present and max of left child is
    // greater than or equal to given interval, then i may
    // overlap with an interval is left subtree
    if (root.left !== null && root.left.max >= i.low)
        return overlapSearch(root.left, i);
        
    // Else interval can only overlap with right subtree
    return overlapSearch(root.right, i);
}

// function inorder(root:Node) {
//     if (root === null) return;
//     inorder(root.left);
//     console.log("[" + root.i.low + ", " + root.i.high + "]" + " max = " + root.max);
//     inorder(root.right);
// }

// function main() {
//     let ints = [new Interval(15, 20), new Interval(10, 30), new Interval(17, 19),
//         new Interval(5, 20), new Interval(12, 15), new Interval(30, 40)
//     ];
    
//     let n = ints.length;
//     let root = null;
//     for (let i = 0; i < n; i++)
//         root = insert(root, ints[i]);
        
//     console.log("Inorder traversal of constructed Interval Tree is");
//     inorder(root);
    
//     let x = new Interval(6, 7);
    
//     console.log("\nSearching for interval [" + x.low + "," + x.high + "]");
//     let res = overlapSearch(root, x);
    
//     if (res === null)
//         console.log("\nNo Overlapping Interval");
//     else
//         console.log("\nOverlaps with [" + res.low + ", " + res.high + "]");
// }
// main();