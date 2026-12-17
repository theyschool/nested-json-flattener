# Nested JSON Flattener

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/theyschool/nested-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/theyschool/nested-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce).

`main.ts` (a one-line shim into `main.mjs`) runs on Node.js 22. It reads the
JSON array of objects in `/input/<id>.in`, flattens nested plain objects into
dotted column names (`user.name`, `a.b.c`), keeps arrays as compact JSON,
writes null/missing fields as empty cells, sorts the columns in JavaScript's
default string order, and writes deterministic CSV (LF line ends, quoting
only fields that hold a comma, quote, LF or CR) to `/output/<id>.out`.

Design notes for speed: one `JSON.parse`, a single recursive walk that
records each row as a flat `[columnIndex, cell, ...]` list with columns
numbered in a null-prototype map (so `__proto__` and `constructor` are
ordinary columns), then a column sort, a permutation of the indices, and
row emission by filling a reused cell array and joining. No dependencies.
