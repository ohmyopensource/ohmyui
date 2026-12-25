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
 * @file generate.mjs
 * @description Generator of the translations: it checks that every language in
 * src/ has the same texts and placeholders as English (src/en.json) and writes
 * them as TypeScript in the JavaScript core (packages/ohmyui-core-js), which
 * the component packages read, and as Dart in the Flutter package
 * (packages/ohmyui_flutter). With --check it only reports whether the generated
 * files are up to date.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';
import {
  comment,
  dartHeader,
  dartList,
  dartName,
  dartString,
} from '../../tools/flutter/dart.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const WORKSPACE = join(ROOT, '../..');
const SOURCE_DIR = join(ROOT, 'src');
const REFERENCE_LOCALE = 'en';
const TYPESCRIPT_OUTPUT = 'packages/ohmyui-core-js/src/lib/i18n/messages.ts';
const DART_OUTPUT = 'packages/ohmyui_flutter/lib/src/i18n/messages.dart';

const LICENSE = `/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */`;

/** Reads every `<locale>.json` file of src/, English first. */
function readLocales() {
  const locales = {};
  const files = readdirSync(SOURCE_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.slice(0, -'.json'.length))
    .sort((a, b) =>
      a === REFERENCE_LOCALE ? -1 : b === REFERENCE_LOCALE ? 1 : a < b ? -1 : 1,
    );
  for (const locale of files) {
    const path = join(SOURCE_DIR, `${locale}.json`);
    locales[locale] = JSON.parse(readFileSync(path, 'utf8'));
  }
  if (!locales[REFERENCE_LOCALE]) {
    throw new Error(`Missing src/${REFERENCE_LOCALE}.json`);
  }
  return locales;
}

/** Sorted names of the `{placeholders}` of a text. */
function placeholders(text) {
  return [...text.matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort()
    .join(', ');
}

/** Whether a value is a plain object. */
function isGroup(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Errors of the sources: texts are grouped by component, and every language
 * has the keys and the placeholders of English.
 */
function validate(locales) {
  const errors = [];
  const reference = locales[REFERENCE_LOCALE];
  for (const [group, texts] of Object.entries(reference)) {
    if (!isGroup(texts)) {
      errors.push(`${REFERENCE_LOCALE}: ${group} must group texts`);
      continue;
    }
    for (const [key, text] of Object.entries(texts)) {
      if (typeof text !== 'string') {
        errors.push(`${REFERENCE_LOCALE}: ${group}.${key} must be a text`);
      }
    }
  }
  for (const [locale, messages] of Object.entries(locales)) {
    if (locale === REFERENCE_LOCALE) continue;
    const groups = new Set([
      ...Object.keys(reference),
      ...Object.keys(messages),
    ]);
    for (const group of groups) {
      const expected = reference[group];
      const actual = messages[group];
      if (!expected) {
        errors.push(`${locale}: unknown group ${group}`);
        continue;
      }
      if (!isGroup(actual)) {
        errors.push(`${locale}: missing group ${group}`);
        continue;
      }
      const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
      for (const key of keys) {
        const name = `${group}.${key}`;
        if (!(key in expected)) {
          errors.push(`${locale}: unknown text ${name}`);
        } else if (typeof actual[key] !== 'string') {
          errors.push(`${locale}: missing text ${name}`);
        } else if (placeholders(actual[key]) !== placeholders(expected[key])) {
          errors.push(
            `${locale}: ${name} must have the placeholders of ` +
              `${REFERENCE_LOCALE} (${placeholders(expected[key]) || 'none'})`,
          );
        }
      }
    }
  }
  return errors;
}

/** TypeScript source of the messages. */
function messagesSource(locales) {
  const reference = locales[REFERENCE_LOCALE];
  const localeType = Object.keys(locales)
    .map((locale) => `'${locale}'`)
    .join(' | ');
  const groups = Object.entries(reference)
    .map(
      ([group, texts]) =>
        `${group}: { ${Object.keys(texts)
          .map((key) => `${key}: string;`)
          .join(' ')} };`,
    )
    .join('\n');
  return `${LICENSE}

/**
 * @file messages.ts
 * @description Texts of the components in every language. Generated from
 * packages/ohmyui-i18n/src by \`pnpm nx run ohmyui-i18n:generate\`: edit the
 * JSON files there, not this file.
 */

/** Language of the texts of the components. */
export type OhmyuiLocale = ${localeType};

/** Texts of the components, grouped by component. */
export interface OhmyuiMessages {
${groups}
}

/** Texts of the components in every language. */
export const OHMYUI_TRANSLATIONS: Record<OhmyuiLocale, OhmyuiMessages> = ${JSON.stringify(locales, null, 2)};
`;
}

/** Name of the Dart class with the texts of a component. */
function dartClass(group) {
  return `Ohmyui${group[0].toUpperCase()}${group.slice(1)}Messages`;
}

/**
 * Dart class with some texts, or groups of texts.
 *
 * @param {string} name Name of the class.
 * @param {string} doc What the class holds.
 * @param {string[][]} fields Fields as `[type, name, doc]`.
 * @param {string} members Other members of the class.
 */
function dartMessagesClass(name, doc, fields, members = '') {
  const parameters = fields.map(([, field]) => `required this.${field}`);
  const changes = fields.map(([type, field]) => `${type}? ${field}`);
  const values = fields.map(
    ([, field]) => `${field}: ${field} ?? this.${field}`,
  );
  const declarations = fields.map(
    ([type, field, text]) =>
      `${comment(text, '  ///')}\n  final ${type} ${field};`,
  );
  return `${comment(doc, '///')}
@immutable
class ${name} {
  /// Creates the texts.
${dartList(`const ${name}({`, parameters, '});', 2)}
${members}
${declarations.join('\n\n')}

  /// The texts with some of them replaced.
${dartList(`${name} copyWith({`, changes, '}) {', 2)}
${dartList(`return ${name}(`, values, ');', 4)}
  }
}`;
}

/** Dart source of the messages. */
function dartSource(locales) {
  const reference = locales[REFERENCE_LOCALE];
  const groups = Object.entries(reference);
  const languages = Object.entries(locales).map(([locale, messages]) => {
    const values = groups.map(([group, texts]) => {
      const list = Object.keys(texts).map(
        (key) => `${dartName([key])}: ${dartString(messages[group][key])}`,
      );
      return `${dartName([group])}: ${dartList(`${dartClass(group)}(`, list, ')')}`;
    });
    return `
  /// Texts in the language \`${locale}\`.
  static const OhmyuiMessages ${locale} = ${dartList('OhmyuiMessages(', values, ')', 2).trim()};
`;
  });
  const codes = Object.keys(locales).map((locale) => `'${locale}': ${locale}`);
  const all = dartMessagesClass(
    'OhmyuiMessages',
    'Texts of the widgets, grouped by widget. A text between braces, such as `{count}`, is replaced by a value.',
    groups.map(([group]) => [
      dartClass(group),
      dartName([group]),
      `Texts of ${group[0].toUpperCase()}${group.slice(1)}.`,
    ]),
    `${languages.join('')}
  /// Texts of every language, by the code of the language.
  static const Map<String, OhmyuiMessages> byLanguage = <String, OhmyuiMessages>{${codes.join(', ')}};
`,
  );
  const classes = groups.map(([group, texts]) =>
    dartMessagesClass(
      dartClass(group),
      `Texts of ${group[0].toUpperCase()}${group.slice(1)}.`,
      Object.entries(texts).map(([key, text]) => [
        'String',
        dartName([key]),
        `In English: ${text}`,
      ]),
    ),
  );
  return `${dartHeader(
    'messages.dart',
    'The texts of the widgets in every language (`OhmyuiMessages`).',
    'Generated by `pnpm nx run ohmyui-i18n:generate` from packages/ohmyui-i18n/src: edit the JSON files there, not this file.',
  )}
import 'package:flutter/foundation.dart';

${[all, ...classes].join('\n\n')}
`;
}

/** Formats a generated file with the Prettier settings of the workspace. */
async function format(source, path) {
  const options = (await prettier.resolveConfig(path)) ?? {};
  return prettier.format(source, { ...options, filepath: path });
}

async function main() {
  const check = process.argv.includes('--check');
  const locales = readLocales();
  const errors = validate(locales);
  if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  const files = {
    [TYPESCRIPT_OUTPUT]: await format(
      messagesSource(locales),
      join(WORKSPACE, TYPESCRIPT_OUTPUT),
    ),
    [DART_OUTPUT]: dartSource(locales),
  };
  for (const [name, content] of Object.entries(files)) {
    const output = join(WORKSPACE, name);
    if (check) {
      const current = existsSync(output) ? readFileSync(output, 'utf8') : '';
      if (current === content) {
        console.log(`${name} is up to date`);
      } else {
        console.error(
          `${name} is not up to date: run pnpm nx run ohmyui-i18n:generate`,
        );
        process.exitCode = 1;
      }
      continue;
    }
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, content);
    console.log(`Wrote ${name}`);
  }
}

await main();
