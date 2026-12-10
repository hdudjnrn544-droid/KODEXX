import assert from "node:assert/strict";
import { CIPHERS, calculate } from "../src/lib/ciphers.js";

const byId = (id) => CIPHERS.find((cipher) => cipher.id === id);
const value = (text, id) => calculate(text, byId(id)).total;

assert.equal(CIPHERS.length, 42, "KODEXX must expose exactly 42 cipher systems");
assert.equal(value("ABC", "english-ordinal"), 6);\nassert.equal(value("gematria", "english-ordinal"), 74);\nassert.equal(value("gematria", "english-reduction"), 38);\nassert.equal(value("gematria", "english-sumerian"), 444);\nassert.equal(value("gematria", "jewish-gematria"), 353);\nassert.equal(value("gematria", "chaldean"), 21);\nassert.equal(value("gematria", "satanic"), 362);
assert.equal(value("ABC", "english-reduction"), 6);
assert.equal(value("ABC", "reverse-ordinal"), 75);
assert.equal(value("ABC", "reverse-reduction"), 21);
assert.equal(value("ABC", "english-sumerian"), 36);
assert.equal(value("ABC", "jewish-gematria"), 6);
assert.equal(value("ABC", "chaldean"), 6);
assert.equal(value("ABC", "single-reduction"), 6);
assert.equal(value("ABC", "chaldean-single"), 6);
assert.equal(value("ABC", "mispar-boneeh"), 10);
assert.equal(value("ABC", "atbash"), 2100);
assert.equal(value("ABC", "albam"), 45);
assert.equal(value("ABC", "avgad"), 9);
assert.equal(value("ABC", "pythagorean"), 14);
assert.equal(value("ABC", "prime-numbers"), 10);
assert.equal(value("ABC", "squares"), 14);
assert.equal(value("ABC", "triangular"), 10);
assert.equal(value("ABC", "fibonacci"), 4);
assert.equal(value("ABC", "morse-weight"), 18);
assert.equal(value("ABC", "braille-dots"), 9);
assert.equal(value("MIX", "roman-numerals"), 1011);
assert.equal(value("A1", "english-ordinal"), 2, "Digits contribute their face value");
assert.equal(value("A1", "ascii-sum"), 66, "ASCII letters use character codes; digits contribute face value");

console.log("KODEXX smoke tests passed: 42 ciphers registered and core mappings verified.");
