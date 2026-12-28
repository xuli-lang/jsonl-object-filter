// JSONL object filter.
// Reads the single *.in file from the input directory and writes the kept
// lines to the same-named *.out file in the output directory.
// A line is kept only when the whole line is one JSON value (RFC 8259) and
// that value is an object. Kept lines are written byte-for-byte unchanged,
// each followed by one LF. Lines are split on LF only: a CR is a byte of
// its line, never a line ending. An empty output file is still created
// when no line passes (including for an empty input file).
//
// Run by the grader as: node /bot/main.ts  (no arguments, empty stdin)
// Local grading hands the directories over as MAKEFUN_INPUT_DIR and
// MAKEFUN_OUTPUT_DIR; they fall back to /input and /output.

const fs = require('node:fs');
const path = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The input directory holds exactly one file, <id>.in.
const inputName = fs.readdirSync(inputDir).find((name) => name.endsWith('.in'));
if (inputName === undefined) {
  // No input file: nothing to do, but still exit 0.
  process.exit(0);
}
const id = inputName.slice(0, -'.in'.length);
const data = fs.readFileSync(path.join(inputDir, inputName));

const LF = 0x0a;
const kept = [];
let start = 0;

for (;;) {
  const nl = data.indexOf(LF, start);
  const line = nl === -1 ? data.subarray(start) : data.subarray(start, nl);
  if (line.length > 0) {
    // A JSON object must start with '{' after optional JSON whitespace
    // (space, tab, CR). Any line whose first non-whitespace byte is not
    // '{' cannot be an object, so skip the parse entirely — this is also
    // what keeps the 20 MB / 100,000-line cases fast, since most dropped
    // lines never reach JSON.parse.
    let i = 0;
    while (i < line.length && (line[i] === 0x20 || line[i] === 0x09 || line[i] === 0x0d)) i++;
    if (i < line.length && line[i] === 0x7b) {
      let value;
      try {
        // JSON.parse implements exactly the RFC 8259 grammar: it rejects
        // malformed JSON, non-JSON numbers (01, +1, 1., .5, NaN, ...),
        // bad escapes, raw control characters in strings, trailing values,
        // and anything that is not a single JSON value. It accepts lone
        // surrogate escapes (\ud800), duplicate keys and huge numbers,
        // exactly as the grammar does.
        value = JSON.parse(line.toString('utf8'));
      } catch {
        value = undefined;
      }
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        kept.push(line, Buffer.from('\n'));
      }
    }
  }
  if (nl === -1) break;
  start = nl + 1;
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, id + '.out'), Buffer.concat(kept));
