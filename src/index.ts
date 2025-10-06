import { AES } from "./AES";
import { diff } from "./utils";
const input1="01010110111000100001100110110010010001001011001111011011010000111000000100011110100111010011101010011110100001011111001101001111"
const input2="11010110111000100001100110110010010001001011001111011011010000111000000100011110100111010011101010011110100001011111001101001111"
const key = "00110100000010011010011011010110011101101001001100101000010000111101010100000100110010001100110111110001101101010111001001110010"

const aes1 = AES(input1, key);
const aes2 = AES(input2, key);

console.log("Comparing 1 and 1");
console.log(input1);
console.log(aes1);
console.log(diff(input1, aes1));

console.log("Comparing 2 and 2");
console.log(input2);
console.log(aes2);
console.log(diff(input2, aes2));

console.log("Comparing 1 and 2");
console.log(aes1);
console.log(aes2);
console.log(diff(aes1, aes2));
console.log(diff(aes1, aes2).replace(/ /g, '').length);

console.log("Comparing diff 1 and diff 2");
console.log(diff(input1, aes1));
console.log(diff(input2, aes2));
console.log(diff(diff(input1, aes1), diff(input2, aes2)));
console.log(diff(diff(input1, aes1), diff(input2, aes2)).length);