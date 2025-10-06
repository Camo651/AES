export const xor = (a: number[], b: number[]): number[] => {
    if (a.length !== b.length) {
        throw new Error("Arrays must be of the same length for XOR operation");
    }
    return a.map((bit, index) => bit ^ b[index]);
};

export const bitArrayToDecimal = (bits: number[]): number => {
    const bitstring = bits.join('');
    return parseInt(bitstring, 2);
};

export const decimalToBitArray = (num: number, length: number): number[] => {
    const bitstring = num.toString(2).padStart(length, '0');
    return bitstring.split('').map(bit => parseInt(bit, 10));
}

export const rotateLeft = (bits: number[], n: number): number[] => {
    return bits.slice(n).concat(bits.slice(0, n));
};

export const diff = (a: number[], b: number[]): string => {
    if (a.length !== b.length) {
        throw new Error("Arrays must be of the same length to compare");
    }
    return a.map((bit, index) => (bit === b[index] ? ' ' : '^')).join('');
};