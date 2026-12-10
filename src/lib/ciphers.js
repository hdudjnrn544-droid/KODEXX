const clean = (value) => String(value ?? "").toUpperCase().replace(/[^A-Z]/g, "");

const ordinal = (letter) => letter.charCodeAt(0) - 64;
const reverseOrdinal = (letter) => 27 - ordinal(letter);
const reduce = (number) => ((number - 1) % 9) + 1;

export const CIPHERS = [
  { id: "english-ordinal", name: "English Ordinal", group: "English", description: "A=1 through Z=26", value: ordinal },
  { id: "english-reverse", name: "English Reverse", group: "English", description: "Z=1 through A=26", value: reverseOrdinal },
  { id: "reduction", name: "English Reduction", group: "Reduction", description: "Letter values reduced to 1–9", value: (letter) => reduce(ordinal(letter)) },
  { id: "reverse-reduction", name: "Reverse Reduction", group: "Reduction", description: "Reverse letter values reduced to 1–9", value: (letter) => reduce(reverseOrdinal(letter)) },
  { id: "jewish-ordinal", name: "Jewish Ordinal", group: "Ordinal", description: "A=1 through Z=26 (ordinal mapping)", value: ordinal },
  { id: "jewish-reverse", name: "Jewish Reverse", group: "Ordinal", description: "Reverse ordinal mapping", value: reverseOrdinal }
];

export function calculate(text, cipher) {
  const letters = clean(text).split("");
  const total = letters.reduce((sum, letter) => sum + cipher.value(letter), 0);
  return {
    text: String(text ?? ""),
    normalized: letters.join(""),
    total,
    letterCount: letters.length,
    breakdown: letters.map((letter) => ({ letter, value: cipher.value(letter) }))
  };
}

export function compare(text, ciphers = CIPHERS) {
  return ciphers.map((cipher) => ({
    cipher,
    result: calculate(text, cipher)
  }));
}

export function searchByNumber(query, entries = []) {
  const target = Number(query);
  if (!Number.isFinite(target) || String(query).trim() === "") return [];
  return entries.filter((entry) => Number(entry.value) === target);
}