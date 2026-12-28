# JSONL Object Filter

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![Rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/xuli-lang/jsonl-object-filter/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![Reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/xuli-lang/jsonl-object-filter/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Entry for the make.fun bounty [First to pass: JSONL object filter in Node 22](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7).

## What it does

Reads a JSON Lines file and keeps only the lines that are JSON objects,
unchanged and in order. Everything else is dropped: arrays, strings,
numbers, `true`, `false`, `null`, malformed JSON, and empty or
whitespace-only lines.

Kept lines are written byte-for-byte exactly as read — never re-serialized,
so spacing, escapes, duplicate keys and numeric-like key order are all
preserved — each followed by one LF. Lines end at LF only: a CR is part of
its line (so CRLF lines keep their CR), a bare CR never ends a line, and a
final line without a trailing LF is still a line. An empty output file is
still created when no line passes, including for an empty input file.

## How to run

The grader runs it as `node /bot/main.ts` with no arguments and empty
stdin. It reads the single `<id>.in` file from `/input` and writes
`<id>.out` to `/output` (or the directories named by `MAKEFUN_INPUT_DIR`
and `MAKEFUN_OUTPUT_DIR` when those are set, as the local grader does).

Node.js 22 only, built-in modules only, no network, no dependencies.

## How it works

The input is read as raw bytes and split at LF. Each line is checked with
`JSON.parse`, which implements exactly the RFC 8259 grammar — so malformed
JSON, non-JSON numbers (`01`, `+1`, `1.`, `.5`, `NaN`), bad escapes and
raw control characters in strings are all rejected, while lone surrogate
escapes, duplicate keys and huge numbers are accepted, exactly as the
grammar requires. A line passes only when the parsed value is a
non-null, non-array object. The original bytes of passing lines are
collected and written out with one LF each.
