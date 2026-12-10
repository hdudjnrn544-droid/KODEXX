const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const ordinal = (c) => c.charCodeAt(0) - 64;
const reverse = (c) => 27 - ordinal(c);
const digitalRoot = (n) => n === 0 ? 0 : ((n - 1) % 9) + 1;
const jew = [1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400,500,600,700,800];
const chaldean = [1,2,3,4,5,8,3,5,1,1,2,3,4,5,7,8,1,2,3,4,6,6,6,5,1,7];
const alw = [1,7,4,6,6,9,2,4,4,7,9,2,2,5,7,8,1,3,5,5,8,1,3,3,6,8];
const scrabble = [1,3,3,2,1,4,2,4,1,8,5,1,3,1,1,3,10,1,1,1,1,4,4,8,4,10];
const qwerty = [11,24,22,13,3,14,15,16,8,17,18,19,26,25,9,10,1,4,12,5,7,23,2,21,6,20];
const primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101];
const fib = [1,1,2,3,5,8,13,21,34,55,89,144,233,377,610,987,1597,2584,4181,6765,10946,17711,28657,46368,75025,121393];
const greek = [1,2,3,4,5,7,8,9,10,20,30,40,50,60,70,80,100,200,300,400,500,600,700,800,900,1000];
const latin = [1,2,3,4,5,6,7,8,9,9,10,20,30,40,50,60,70,80,90,100,200,200,200,300,400,500];
const braille = [1,3,5,10,6,7,12,8,6,11,4,6,8,13,9,10,15,11,9,14,10,12,17,14,19,15];
const morse = [4,6,8,5,1,6,7,4,2,10,7,6,6,4,9,8,10,5,3,3,5,6,7,8,10,8];
const phone = letters.map((c) => c <= "C" ? 2 : c <= "F" ? 3 : c <= "I" ? 4 : c <= "L" ? 5 : c <= "O" ? 6 : c <= "S" ? 7 : c <= "V" ? 8 : 9);
const maps = {
  "english-ordinal": letters.map((_,i)=>i+1),
  "english-reduction": letters.map((_,i)=>(i%9)+1),
  "reverse-ordinal": letters.map((_,i)=>26-i),
  "reverse-reduction": letters.map((_,i)=>digitalRoot(26-i)),
  "english-sumerian": letters.map((_,i)=>(i+1)*6),
  "single-reduction": letters.map((_,i)=>(i%9)+1),
  "reverse-sumerian": letters.map((_,i)=>(26-i)*6),
  "jewish-gematria": jew,
  "jewish-reduction": jew.map(digitalRoot),
  "hebrew-ordinal": letters.map((_,i)=>(i%22)+1),
  "chaldean": chaldean,
  "chaldean-single": chaldean.map(digitalRoot),
  "mispar-boneeh": jew,
  "mispar-gadol": jew,
  "satanic": letters.map((_,i)=>i+37),
  "reverse-satanic": letters.map((_,i)=>63-i),
  "alw-qaballa": alw,
  "pythagorean": letters.map((_,i)=>Math.pow((i%9)+1,2)),
  "greek-isopsephy": greek,
  "latin-gematria": latin,
  "atbash": letters.map((_,i)=>jew[25-i]),
  "albam": letters.map((_,i)=>i<13?i+14:i-12),
  "avgad": letters.map((_,i)=>((i+1)%26)+1),
  "forbidden-ordinal": letters.map((_,i)=>i+67),
  "reverse-forbidden": letters.map((_,i)=>92-i),
  "six-six-six": letters.map((_,i)=>((i%9)+1)*6),
  "necronomicon": letters.map((_,i)=>(i+1)*13),
  "black-sun": letters.map((_,i)=>Math.pow(26-i,2)),
  "prime-numbers": primes,
  "reverse-primes": [...primes].reverse(),
  "squares": letters.map((_,i)=>Math.pow(i+1,2)),
  "triangular": letters.map((_,i)=>((i+1)*(i+2))/2),
  "fibonacci": fib,
  "ascii-sum": letters.map((c)=>c.charCodeAt(0)),
  "reverse-ascii": letters.map((c)=>155-c.charCodeAt(0)),
  "alphanumeric": letters.map((_,i)=>i),
  "phone-keypad": phone,
  "qwerty-position": qwerty,
  "scrabble": scrabble,
  "morse-weight": morse,
  "braille-dots": braille,
  "roman-numerals": letters.map((c)=>({I:1,V:5,X:10,L:50,C:100,D:500,M:1000}[c]||0))
};

const definitions = [
  ["english-ordinal","English Ordinal","Standard","Classic A=1 through Z=26 sequence."],
  ["english-reduction","English Reduction","Standard","Each letter reduced to a single digit from 1 to 9."],
  ["reverse-ordinal","Reverse Ordinal","Standard","Mirrored alphabet: A=26 through Z=1."],
  ["reverse-reduction","Reverse Reduction","Standard","Reverse ordinal values reduced to 1–9."],
  ["english-sumerian","English Sumerian","Standard","English ordinal multiplied by six."],
  ["reverse-sumerian","Reverse Sumerian","Standard","Reverse ordinal multiplied by six."],
  ["single-reduction","Single Reduction","Standard","Digital root of the complete English Ordinal total."],
  ["jewish-gematria","Jewish Gematria","Hebrew","English letters mapped to traditional Hebrew numerical values."],
  ["jewish-reduction","Jewish Reduction","Hebrew","Jewish letter values reduced to 1–9 before summing."],
  ["hebrew-ordinal","Hebrew Ordinal","Hebrew","Hebrew alphabet positions 1–22 cycled across English letters."],
  ["mispar-boneeh","Mispar Bone'eh","Hebrew","Sum of the running cumulative Jewish-value totals."],
  ["chaldean","Chaldean","Chaldean","Chaldean letter table with values 1–8; no letter has value 9."],
  ["chaldean-single","Chaldean Single","Chaldean","Digital root of the complete Chaldean total."],
  ["satanic","Satanic","Occult","English ordinal plus 36 for each letter."],
  ["reverse-satanic","Reverse Satanic","Occult","Reverse ordinal plus 36 for each letter."],
  ["alw-qaballa","ALW Qaballa","Occult","ALW letter ordering mapped to its published 1–9 key."],
  ["pythagorean","Pythagorean","Ancient","Pythagorean 1–9 letter reduction, squared before summing."],
  ["greek-isopsephy","Greek Isopsephy","Ancient","Greek numeral sequence mapped to English letters."],
  ["latin-gematria","Latin Gematria","Ancient","Agrippa-style Latin numerical key."],
  ["atbash","Atbash","Ancient","Alphabet mirrored, with the mirrored letter's Jewish value."],
  ["albam","Albam","Ancient","Alphabet split into halves and exchanged: A↔N, B↔O, etc."],
  ["avgad","Avgad","Ancient","Each letter shifted forward one place, with wraparound."],
  ["mispar-gadol","Mispar Gadol","Hebrew","Jewish values with final-form values for supported transliterations."],
  ["forbidden-ordinal","Forbidden Ordinal","Forbidden","English ordinal plus 66 for each letter."],
  ["reverse-forbidden","Reverse Forbidden","Forbidden","Reverse ordinal plus 66 for each letter."],
  ["six-six-six","Six Six Six","Forbidden","English reduction multiplied by six."],
  ["necronomicon","Necronomicon","Forbidden","English ordinal multiplied by thirteen."],
  ["black-sun","Black Sun","Forbidden","Reverse ordinal value squared."],
  ["prime-numbers","Prime Numbers","Numerical","Letters weighted by their positions in the prime sequence."],
  ["reverse-primes","Reverse Primes","Numerical","Prime sequence assigned in reverse alphabet order."],
  ["squares","Squares","Numerical","Each letter weighted by the square of its ordinal position."],
  ["triangular","Triangular","Numerical","Each letter weighted by its triangular number."],
  ["fibonacci","Fibonacci","Numerical","Letters weighted by the Fibonacci sequence."],
  ["ascii-sum","ASCII Sum","Coded","ASCII character codes for letters; digits contribute their face value."],
  ["reverse-ascii","Reverse ASCII","Coded","Letter character codes inverted against 155; digits contribute face value."],
  ["alphanumeric","Alphanumeric","Coded","Zero-based letter positions: A=0 through Z=25."],
  ["phone-keypad","Phone Keypad","Coded","Telephone keypad values: ABC=2 through WXYZ=9."],
  ["qwerty-position","Qwerty Position","Coded","Letter values by QWERTY keyboard position."],
  ["scrabble","Scrabble","Symbolic","English Scrabble tile values."],
  ["morse-weight","Morse Weight","Symbolic","Morse dots count one and dashes count three."],
  ["braille-dots","Braille Dots","Symbolic","Sum of numbered Braille dot positions for each letter."],
  ["roman-numerals","Roman Numerals","Symbolic","Only I, V, X, L, C, D and M carry Roman numeral values."]
];

export const CIPHERS = definitions.map(([id,name,group,description]) => ({
  id,name,group,description,
  value: (letter) => (maps[id] || [])[letter.charCodeAt(0)-65] ?? 0
}));

const normalize = (input) => String(input ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");

function letterValue(letter, cipher) {
  if (/^[0-9]$/.test(letter)) return Number(letter);
  return cipher.value(letter);
}

export function calculate(text, cipher) {
  const normalized = normalize(text);
  const chars = normalized.split("");
  const values = chars.map((letter) => letterValue(letter, cipher));
  let total = values.reduce((sum, value) => sum + value, 0);

  if (cipher.id === "single-reduction") {
    total = digitalRoot(chars.reduce((sum, c) => sum + (/[A-Z]/.test(c) ? ordinal(c) : Number(c)), 0));
  } else if (cipher.id === "chaldean-single") {
    total = digitalRoot(chars.reduce((sum, c) => sum + (/[A-Z]/.test(c) ? chaldean[c.charCodeAt(0)-65] : Number(c)), 0));
  } else if (cipher.id === "mispar-boneeh") {
    let running = 0;
    total = chars.reduce((sum, c) => {
      running += /[A-Z]/.test(c) ? jew[c.charCodeAt(0)-65] : Number(c);
      return sum + running;
    }, 0);
  } else if (cipher.id === "mispar-gadol") {
    const lettersOnly = normalized.replace(/[0-9]/g, "");
    const last = lettersOnly.slice(-1);
    const finalIndex = normalized.lastIndexOf(last);
    const finalValues = { K:500, M:600, N:700, P:800 };
    const finalTz = normalized.endsWith("TZ");
    total = chars.reduce((sum, c, i) => {
      if (finalTz && i === chars.length - 2) return sum;
      let value = /[A-Z]/.test(c) ? jew[c.charCodeAt(0)-65] : Number(c);
      if (finalTz && i === chars.length - 1) value = 900;
      else if (i === finalIndex && finalValues[last]) value = finalValues[last];
      return sum + value;
    }, 0);
  }

  return {
    text: String(text ?? ""),
    normalized,
    total,
    letterCount: chars.length,
    breakdown: chars.map((letter, index) => ({ letter, value: values[index] }))
  };
}

export function compare(text, ciphers = CIPHERS) {
  return ciphers.map((cipher) => ({ cipher, result: calculate(text, cipher) }));
}

export function searchByNumber(query, entries = []) {
  const target = Number(query);
  if (!Number.isFinite(target) || String(query).trim() === "") return [];
  return entries.filter((entry) => Number(entry.value) === target);
}
