// https://stackoverflow.com/questions/42286657/making-a-linked-list-iterable-in-es6
//https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/Iterator#subclassing_iterator

//import { debug } from "console";
import { IToString } from "../types.js";

// This should be an interface, right?
export interface ILinkedListElement {

    next: ILinkedListElement;
    prev: ILinkedListElement;
    toString: IToString;
}

export class LinkedList<T extends ILinkedListElement> {
    /**
     * Notes:
     * If we want a circular linked list, subclass or make a new class.
     */

    public head: T = null;
    public tail: T = null; // Tracks the last element
    public size: number = 0; // TODO!

    // fromArray(arr: any[]) {
    //     this.head = null;
    //     this.tail = null;
    //     for (const value of arr) {
    //         this.append(new LinkedListElement(value));
    //     }
    //     this.size = arr.length;
    //     return this;
    // }

    append(element: T) {
    // TODO: Move this into PolygonPointList?
    // insertNext(inserted: PolygonPoint) {
    //     inserted.prev = this;
    //     inserted.next = this.next;

    //     const formerNext = this.next;
    //     this.next = inserted;
    //     formerNext.prev = inserted;
    // }


        if (!this.head) {
            this.head = this.tail = element;
        } else {
            // this.tail.next = element;
            // element.prev = this.tail;
            // this.tail = element;
            element.prev = this.tail;
            element.next = this.tail.next;
            const formerNext = this.tail.next;
            this.tail.next = element;
            if (formerNext) {
                formerNext.prev = element;
            }
            this.tail = element;
        }
        this.size++;
        return this; // Fluent
    }

    // insertAfter(element: LinkedListElement) {
    //     // TODO?
    // }
    insertBefore(element: T, newElement: T) {
        // Do we assume that the element is actually in our list?
        const prev = element.prev; // Could be null

        if (prev) {
            prev.next = newElement;
            newElement.prev = prev;
        } else {
            // element is the head
            this.head = newElement;
        }
        newElement.next = element;
        element.prev = newElement;
        this.size++;
    }
    remove(element: T) {
        const prev = element.prev;
        const next = element.next;
        prev.next = next;
        next.prev = prev;
        this.size--;
    }

    print() {
        console.log([...this].map(lle => lle.toString()).join(', '));
    }

    // *[Symbol.iterator]() {
    //     for (let current = this.head; current !== null; current = current.next as T) {
    //         yield current;
    //     }
    // }

    *[Symbol.iterator]() {
        let current = this.head;
        while (current) {
            yield current;
            current = current.next as T;
            if (current === this.head) {
                current = null;
            }
        }
    }
}
