/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file dart.mjs
 * @description Helpers of the generators of Dart code: the header of a
 * generated file, the names and the texts as Dart writes them, and the lists of
 * parameters and arguments, on one line or on one line each.
 */

/** Words that Dart keeps for itself. */
const RESERVED = new Set(
  (
    'assert await break case catch class const continue default do else enum ' +
    'extends false final finally for if in is new null rethrow return super ' +
    'switch this throw true try var void while with yield'
  ).split(' '),
);

/** Longest line that the lists keep whole. */
const LINE_WIDTH = 80;

/**
 * Header of a generated file. The formatter of Dart leaves the file as it is,
 * so that a new version of it does not change the output of the generator.
 *
 * @param {string} name Name of the file.
 * @param {string} description What the file holds.
 * @param {string} source Where to edit it, and the command that writes it.
 */
export function dartHeader(name, description, source) {
  return `// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

${comment(`@file ${name}`)}
${comment(`@description ${description} ${source}`)}

// dart format off
`;
}

/** Text as lines of a comment, with the marks of the comment in front. */
export function comment(text, mark = '//') {
  const lines = [];
  let line = mark;
  for (const word of text.split(' ')) {
    if (line !== mark && line.length + word.length + 1 > LINE_WIDTH) {
      lines.push(line);
      line = mark;
    }
    line += ` ${word}`;
  }
  return [...lines, line].join('\n');
}

/**
 * Name of a Dart member from the parts of a name: `['font', 'size', '2xl']` is
 * `fontSize2xl`, `['spacing', '0.5']` is `spacing0_5` and `['circle-check']` is
 * `circleCheck`.
 *
 * @param {string[]} parts Parts of the name.
 */
export function dartName(parts) {
  const [first, ...others] = parts.join('-').replaceAll('.', '_').split('-');
  const name = others.reduce(
    (start, word) => start + word[0].toUpperCase() + word.slice(1),
    first,
  );
  if (RESERVED.has(name)) throw new Error(`Dart reserves the name ${name}`);
  return name;
}

/** Text as a Dart string, in double quotes when it holds an apostrophe. */
export function dartString(text) {
  const escaped = text
    .replaceAll('\\', '\\\\')
    .replaceAll('$', '\\$')
    .replaceAll('\n', '\\n');
  if (!escaped.includes("'")) return `'${escaped}'`;
  return `"${escaped.replaceAll('"', '\\"')}"`;
}

/**
 * List of parameters or arguments between its brackets: on one line when it
 * fits, or else one for each line.
 *
 * @param {string} start What comes before the items, with the open bracket.
 * @param {string[]} items Parameters or arguments.
 * @param {string} end What comes after them, with the closed bracket.
 * @param {number} indent Spaces in front of the lines.
 */
export function dartList(start, items, end, indent = 0) {
  const space = ' '.repeat(indent);
  const line = `${space}${start}${items.join(', ')}${end}`;
  if (line.length <= LINE_WIDTH && !line.includes('\n')) return line;
  const rows = items.map(
    (item) => `${space}  ${item.replaceAll('\n', `\n${space}  `)},`,
  );
  return [`${space}${start}`, ...rows, `${space}${end}`].join('\n');
}
