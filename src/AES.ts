import { bitStringToHexString, hexStringToByteArray, rotateLeft } from "./utils";
import { sbox, mixColumnsMatrix, rcon_columns } from "./consts";

interface Matrix4x4 {
    data: number[][];
}

/**
 * 
 * @param flatArray A flat array of 16 numbers
 * @param direction 'row' to fill the matrix row-wise, 'column' to fill it column-wise
 */
const createMatrix4x4 = (flatArray: number[], direction: 'row' | 'column'): Matrix4x4 => {
    if (flatArray.length !== 16) {
        throw new Error("Input array must have exactly 16 elements.");
    }
    const matrix: number[][] = Array.from({ length: 4 }, () => Array(4).fill(0));
    for (let i = 0; i < 16; i++) {
        const row = direction === 'row' ? Math.floor(i / 4) : i % 4;
        const col = direction === 'row' ? i % 4 : Math.floor(i / 4);
        matrix[row][col] = flatArray[i];
    }
    return { data: matrix };
}

const sBoxSubstitution = (byte: number): number => {
    const hexString = byte.toString(16).padStart(2, '0');
    const row = parseInt(hexString[0], 16);
    const col = parseInt(hexString[1], 16);
    return sbox[row][col];
}

const substituteState = (state: Matrix4x4): Matrix4x4 => {
    const newState: number[][] = state.data.map(row => row.slice());
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
            newState[r][c] = sBoxSubstitution(state.data[r][c]);
        }
    }
    return { data: newState };
}

const rotateRow = (state: Matrix4x4, rowIndex: number, shift: number): Matrix4x4 => {
    const newState: number[][] = state.data.map(row => row.slice());
    const row = rotateLeft(newState[rowIndex], shift);
    newState[rowIndex] = row;
    return { data: newState };
}

const mixColumns = (state: Matrix4x4): Matrix4x4 => {
    const newState: number[][] = zeroMatrix().data;
    for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
            newState[r][c] = 
                galoisFieldMultiply(mixColumnsMatrix[r][0], state.data[0][c]) ^
                galoisFieldMultiply(mixColumnsMatrix[r][1], state.data[1][c]) ^
                galoisFieldMultiply(mixColumnsMatrix[r][2], state.data[2][c]) ^
                galoisFieldMultiply(mixColumnsMatrix[r][3], state.data[3][c]);

            newState[r][c] &= 0xFF; // Ensure byte stays within 0-255
        }
    }
    return { data: newState };
}

// Multiply with the polynomial representation of x^8 + x^4 + x^3 + x + 1
const galoisFieldMultiply = (a: number, b: number): number => {
    let result = 0;
    for (let i = 0; i < 8; i++) {
        if ((b & 1) !== 0) {
            result ^= a;
        }
        const highBit = a & 0x80;
        a <<= 1;
        if (highBit) {
            a ^= 0x1b;
        }
        b >>= 1;
    }
    return result;
}

const printMatrix = (matrix: Matrix4x4) => {
    matrix.data.forEach(row => {
        console.log(row.map(num => num.toString(16).padStart(2, '0')).join(' '));
    });
}

const addMatrices = (m1: Matrix4x4, m2: Matrix4x4): Matrix4x4 => {
    const newState: number[][] = zeroMatrix().data;
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
            newState[r][c] = m1.data[r][c] ^ m2.data[r][c];
        }
    }
    return { data: newState };
}

const shiftRows = (state: Matrix4x4): Matrix4x4 => {
    let newState = rotateRow(state, 1, 1);
    newState = rotateRow(newState, 2, 2);
    newState = rotateRow(newState, 3, 3);
    return newState;
}

const zeroMatrix = (): Matrix4x4 => {
    return { data: Array.from({ length: 4 }, () => Array(4).fill(0)) };
}

const generateRoundKeys = (key: Matrix4x4): Matrix4x4[] => {
    const roundKeys: Matrix4x4[] = [key];
    const rounds = rcon_columns.length;
    for (let i = 0; i < rounds; i++) {
        const prevKey = roundKeys[i].data;
        const newKey: number[][] = zeroMatrix().data;
        const lastCol = prevKey.map(row => row[3]);
        const rotated = rotateLeft(lastCol, 1);
        const subbed = rotated.map(byte => sBoxSubstitution(byte));
        const rcon = rcon_columns[i];
        for (let r = 0; r < 4; r++) {
            newKey[r][0] = prevKey[r][0] ^ subbed[r] ^ rcon[r];
        }
        for (let c = 1; c < 4; c++) {
            for (let r = 0; r < 4; r++) {
                newKey[r][c] = prevKey[r][c] ^ newKey[r][c - 1];
            }
        }
        roundKeys.push({ data: newKey });
    }
    return roundKeys;
}


/**
 * 
 * @param input A 128 bit binary string
 */
export const AES = (input: string, key: string) => {
    const inputHex = bitStringToHexString(input);
    const bytes = hexStringToByteArray(inputHex);
    let state = createMatrix4x4(bytes, 'column');

    const keyHex = bitStringToHexString(key);
    const keyBytes = hexStringToByteArray(keyHex);
    const initKeyMat = createMatrix4x4(keyBytes, 'column');
    const roundKeys = generateRoundKeys(initKeyMat);

    state = addMatrices(state, initKeyMat);

    for (let round = 0; round < 9; round++) {
        const keyMat = roundKeys[round + 1];
        state = substituteState(state);
        state = shiftRows(state);
        state = mixColumns(state);
        state = addMatrices(state, keyMat);
    }

    const finalKeyMat = roundKeys[10];
    state = substituteState(state);
    state = shiftRows(state);
    state = addMatrices(state, finalKeyMat);

    const outputBytes: number[] = [];
    for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
            outputBytes.push(state.data[r][c]);
        }
    }
    const outputBitstring = outputBytes.map(byte => byte.toString(2).padStart(8, '0')).join('');
    return outputBitstring;
};