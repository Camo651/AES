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

export const diff = (a: string, b: string): string => {
    const arrA = a.split('');
    const arrB = b.split('');
    if (arrA.length !== arrB.length) {
        throw new Error("Arrays must be of the same length to compare");
    }
    return arrA.map((bit, index) => (bit === arrB[index] ? ' ' : '^')).join('');
};

export const bitStringToHexString = (bitString: string): string => {
    const hexChars = [];
    for (let i = 0; i < bitString.length; i += 4) {
        const chunk = bitString.slice(i, i + 4);
        const hex = (parseInt(chunk, 2) >>> 0).toString(16);
        hexChars.push(hex);
    }
    return hexChars.join("").toUpperCase();
};

export const hexStringToByteArray = (hexString: string): number[] => {
        const bytes: number[] = [];
    for (let i = 0; i < 16; i++) {
        const byteString = hexString.slice(i * 2, (i + 1) * 2);
        const byteValue = parseInt(byteString, 16);
        bytes.push(byteValue);
    }
    return bytes;
};