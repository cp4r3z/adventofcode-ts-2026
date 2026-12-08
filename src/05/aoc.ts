import * as v8 from 'v8';
v8.setFlagsFromString('--stack-size=2048');

interface IButton {
    id: string;
    press: (input: number) => number;
}

class Button {
    // Shame that JS doesn't have abstract classes
    id: string
    constructor(id: string) {
        this.id = id;
    }
}

class ButtonFactory {
    static create(input: string): IButton {
        const re1 = /\[(\d+)\]/;
        const re2 = /\[\*(\d+)\]/;
        const re3 = /\[\/(\d+)\]/;
        const re4 = /\[(\d+)->(\d+)\]/;
        const re5 = /\[oct\]/;
        const re6 = /\[bksp\]/;

        let match = input.match(re1);
        if (match) return new Button1(input, parseInt(match[1]));

        match = input.match(re2);
        if (match) return new Button2(input, parseInt(match[1]));

        match = input.match(re3);
        if (match) return new Button3(input, parseInt(match[1]));

        match = input.match(re4);
        if (match) return new Button4(input, parseInt(match[1]), parseInt(match[2]));

        match = input.match(re5);
        if (match) return new Button5(input);

        match = input.match(re6);
        if (match) return new Button6(input);

        throw new Error('No Button Found!');
    }
}

// #region Buttons

//[A]: When pressed, appends A to the displayed value.
class Button1 extends Button implements IButton {
    A: number;
    constructor(id: string, A: number) {
        super(id);
        this.A = A;
    }
    press = (input: number): number => {
        if (input === 0) return this.A;
        let s: string = input.toString();
        s += this.A;
        return parseInt(s);
    }
}

//[*A]: When pressed, multiplies the displayed value by A. 
class Button2 extends Button implements IButton {
    A: number;
    constructor(id: string, A: number) {
        super(id);
        this.A = A;
    }
    press = (input: number): number => input * this.A;
}

//[/A]: When pressed, divides the displayed value by A, rounded down.
class Button3 extends Button implements IButton {
    A: number;
    constructor(id: string, A: number) {
        super(id);
        this.A = A;
    }
    press = (input: number): number => Math.floor(input / this.A);
}

//[A->B]: When pressed, replaces all instances of A in the displayed value with B.
class Button4 extends Button implements IButton {
    A: string;
    B: string;
    constructor(id: string, A: number, B: number) {
        super(id);
        this.A = A.toString();
        this.B = B.toString();
    }
    press = (input: number): number => {
        let s: string = input.toString();
        return parseInt(s.replaceAll(this.A, this.B));
    }
}

//[oct]: When pressed, replaces the displayed value with the digits of its octal representation.
class Button5 extends Button implements IButton {
    press = (input: number): number => {
        let octalStr = input.toString(8); // Convert to base-8 string
        return parseInt(octalStr);
    }
}

//[bksp]: When pressed, removes the rightmost digit of the displayed value.
class Button6 extends Button implements IButton {
    press = (input: number): number => {
        let s: string[] = input.toString().split('');
        if (s.length === 1) return 0;
        s.pop();
        return parseInt(s.join(''));
    }
}

// #endregion

function press(m: Microwave, limit3: boolean = true) {
    //if(m.history.has(m.display)) return;
    if (m.display === 11) {
        //      debugger;
    }
    m.possibilities.add(m.display);
    if (limit3 && m.presses === 3) return;

    m.buttons.forEach(b => {

        // have we been here before? If so, return. If not, store history and keep going
        const hash = m.display + b.id;

        if (hash === '9[oct]') {
            //         debugger;
        }
        if (!limit3 && m.history.includes(hash)) {
            return;
        }
        m.history.push(hash);

        const savedDisplay = m.display;
        m.display = b.press(m.display);

        if (m.display.toString().length > 4) {
            m.display = savedDisplay;
            return;
        }

        m.presses++;
        m.history_debug.push(hash);
        console.log(m.history_debug.length, m.history_debug.join(', '), '\n');
        press(m, limit3);
        m.display = savedDisplay;
        m.presses--;
        m.history_debug.pop();
    })
}

type PressState = {
    button: IButton;
    display: number;
}

function press2(m: Microwave, limit3: boolean = true) {

    const stack: PressState[] = [...m.buttons].map(b => {
        return {
            button: b, display: 0
        };
    })

    while (stack.length) {
        const nextState = stack.pop();

        const hash = nextState.display + nextState.button.id;
        if (m.history.includes(hash)) continue;
        m.history.push(hash);
        m.possibilities.add(nextState.display);

        const nextDisplay = nextState.button.press(nextState.display);

        if (nextDisplay.toString().length > 4) continue;

        [...m.buttons].forEach(b => {
            stack.push({
                button: b, display: nextDisplay
            });
        });
    }

    //if(m.history.has(m.display)) return;
    if (m.display === 11) {
        //      debugger;
    }
    m.possibilities.add(m.display);
    if (limit3 && m.presses === 3) return;

    m.buttons.forEach(b => {

        // have we been here before? If so, return. If not, store history and keep going
        const hash = m.display + b.id;

        if (hash === '9[oct]') {
            //         debugger;
        }
        if (!limit3 && m.history.includes(hash)) {
            return;
        }
        m.history.push(hash);

        const savedDisplay = m.display;
        m.display = b.press(m.display);

        if (m.display.toString().length > 4) {
            m.display = savedDisplay;
            return;
        }

        m.presses++;
        m.history_debug.push(hash);
        console.log(m.history_debug.length, m.history_debug.join(', '), '\n');
        press(m, limit3);
        m.display = savedDisplay;
        m.presses--;
        m.history_debug.pop();
    })
}

// This should just be a class
type Microwave = {
    buttons: IButton[];
    display: number;
    presses: number;
    possibilities: Set<number>;
    history: string[]
    history_debug: string[]
};

export const part1 = async (input: string): Promise<number | string> => {

    const buttons = input
        .split(' ')
        .map(ButtonFactory.create);

    const microwave: Microwave = {
        buttons,
        display: 0,
        presses: 0,
        possibilities: new Set<number>(),
        history: [],
        history_debug: []
    };

    press(microwave);

    const solution = [...microwave.possibilities].reduce((acc, val) => acc + val, 0);
    const sorted = [...microwave.possibilities].sort((a, b) => a - b);
    return solution;
};

export const part2 = async (input: string): Promise<number | string> => {

    const buttons = input
        .split(' ')
        .map(ButtonFactory.create);

    const microwave: Microwave = {
        buttons,
        display: 0,
        presses: 0,
        possibilities: new Set<number>(),
        history: [],
        history_debug: []
    };

    press2(microwave);

    const solution = [...microwave.possibilities].reduce((acc, val) => acc + val, 0);
    return solution;
};
