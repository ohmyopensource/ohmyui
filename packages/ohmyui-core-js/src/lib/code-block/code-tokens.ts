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
 * @file code-tokens.ts
 * @description Splits code into lines of tokens (comments, strings,
 * numbers, keywords, types, functions, tags, attributes, properties,
 * variables) for the CodeBlock components, without dependencies, for
 * TypeScript, JavaScript, JSON, HTML, CSS, Bash, Python, Java, Dart, SQL and
 * YAML.
 */

/** Kind of a token; `null` for plain text. */
export type CodeTokenType =
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'literal'
  | 'type'
  | 'function'
  | 'tag'
  | 'attribute'
  | 'property'
  | 'variable'
  | null;

/** A piece of a line of code. */
export interface CodeToken {
  /** Kind of the token, `null` for plain text. */
  type: CodeTokenType;
  /** Text of the token. */
  text: string;
}

/** A rule of a language: a kind and a sticky pattern. */
interface Rule {
  type: CodeTokenType;
  pattern: RegExp;
}

/** Builds a sticky pattern. */
const sticky = (source: string, flags = ''): RegExp =>
  new RegExp(source, `y${flags}`);

/** Pattern of a whole word among some words. */
const words = (list: string, flags = ''): RegExp =>
  sticky(`\\b(?:${list.trim().split(/\s+/).join('|')})\\b`, flags);

const LINE_COMMENT = sticky('//.*');
const BLOCK_COMMENT = sticky('/\\*[\\s\\S]*?(?:\\*/|$)');
const HASH_COMMENT = sticky('#.*');
const DOUBLE_STRING = sticky('"(?:\\\\.|[^"\\\\\\n])*"?');
const SINGLE_STRING = sticky("'(?:\\\\.|[^'\\\\\\n])*'?");
const TEMPLATE_STRING = sticky('`(?:\\\\[\\s\\S]|[^`\\\\])*`?');
const NUMBER = sticky(
  '\\b(?:0[xX][\\da-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.\\d[\\d_]*)?(?:[eE][+-]?\\d+)?)[nLlFfDd]?\\b',
);
const TYPE = sticky('\\b[A-Z][A-Za-z0-9_]*\\b');
const FUNCTION = sticky('\\b[A-Za-z_$][\\w$]*(?=\\s*\\()');
const DECORATOR = sticky('@[A-Za-z_][\\w.]*');
const IDENTIFIER = sticky('[A-Za-z_$][\\w$]*');

/** Rules of a language with the syntax of C. */
function cLike(
  keywords: string,
  literals: string,
  types: string,
  strings: RegExp[],
): Rule[] {
  return [
    { type: 'comment', pattern: LINE_COMMENT },
    { type: 'comment', pattern: BLOCK_COMMENT },
    ...strings.map((pattern) => ({ type: 'string' as const, pattern })),
    { type: 'attribute', pattern: DECORATOR },
    { type: 'number', pattern: NUMBER },
    { type: 'keyword', pattern: words(keywords) },
    { type: 'literal', pattern: words(literals) },
    ...(types ? [{ type: 'type' as const, pattern: words(types) }] : []),
    { type: 'function', pattern: FUNCTION },
    { type: 'type', pattern: TYPE },
    { type: null, pattern: IDENTIFIER },
  ];
}

const TS_KEYWORDS = `abstract as async await break case catch class const
  constructor continue debugger declare default delete do else enum export
  extends finally for from function get if implements import in infer
  instanceof interface keyof let module namespace new of override package
  private protected public readonly return satisfies set static super switch
  throw try type typeof var void while with yield`;
const TS_LITERALS = 'true false null undefined NaN Infinity this';
const TS_TYPES = 'any bigint boolean never number object string symbol unknown';

const JAVA_KEYWORDS = `abstract assert boolean break byte case catch char
  class const continue default do double else enum extends final finally
  float for goto if implements import instanceof int interface long native
  new non-sealed package permits private protected public record return
  sealed short static strictfp super switch synchronized throw throws
  transient try var void volatile while yield`;

const DART_KEYWORDS = `abstract as assert async await base break case catch
  class const continue covariant default deferred do dynamic else enum
  export extends extension external factory final finally for get hide if
  implements import in interface is late library mixin new of on operator
  part required rethrow return sealed set show static super switch sync
  throw try typedef var void when while with yield`;

const PYTHON_KEYWORDS = `and as assert async await break case class continue
  def del elif else except finally for from global if import in is lambda
  match nonlocal not or pass raise return try while with yield`;

const SQL_KEYWORDS = `add all alter and as asc begin between by case check
  column commit constraint create cross database default delete desc
  distinct drop else end exists foreign from full grant group having if in
  index inner insert into is join key left like limit not null offset on
  or order outer primary references returning revoke right rollback select
  set table then transaction union unique update using values view when
  where with`;

const BASH_KEYWORDS = `if then else elif fi for in do done while until case
  esac function return local export readonly declare select break continue
  exit`;

/** Rules of each language. */
const LANGUAGES: Record<string, Rule[]> = {
  typescript: cLike(TS_KEYWORDS, TS_LITERALS, TS_TYPES, [
    DOUBLE_STRING,
    SINGLE_STRING,
    TEMPLATE_STRING,
  ]),
  java: cLike(JAVA_KEYWORDS, 'true false null this', '', [
    sticky('"""[\\s\\S]*?(?:"""|$)'),
    DOUBLE_STRING,
    SINGLE_STRING,
  ]),
  dart: cLike(DART_KEYWORDS, 'true false null this', 'bool double int num', [
    sticky("'''[\\s\\S]*?(?:'''|$)"),
    sticky('"""[\\s\\S]*?(?:"""|$)'),
    DOUBLE_STRING,
    SINGLE_STRING,
  ]),
  json: [
    { type: 'property', pattern: sticky('"(?:\\\\.|[^"\\\\\\n])*"(?=\\s*:)') },
    { type: 'string', pattern: DOUBLE_STRING },
    { type: 'number', pattern: sticky('-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?') },
    { type: 'literal', pattern: words('true false null') },
  ],
  html: [
    { type: 'comment', pattern: sticky('<!--[\\s\\S]*?(?:-->|$)') },
    { type: 'keyword', pattern: sticky('<!DOCTYPE[^>]*>', 'i') },
    { type: 'tag', pattern: sticky('</?[A-Za-z][\\w:.-]*') },
    { type: 'tag', pattern: sticky('/?>') },
    { type: 'variable', pattern: sticky('\\{\\{[\\s\\S]*?\\}\\}') },
    { type: 'keyword', pattern: sticky('@[a-z]+') },
    { type: 'attribute', pattern: sticky('[\\w:@.\\[\\]()*#-]+(?==)') },
    { type: 'string', pattern: DOUBLE_STRING },
    { type: 'string', pattern: SINGLE_STRING },
  ],
  css: [
    { type: 'comment', pattern: BLOCK_COMMENT },
    { type: 'comment', pattern: LINE_COMMENT },
    { type: 'string', pattern: DOUBLE_STRING },
    { type: 'string', pattern: SINGLE_STRING },
    { type: 'keyword', pattern: sticky('@[\\w-]+|!important') },
    { type: 'variable', pattern: sticky('--[\\w-]+|\\$[\\w-]+') },
    { type: 'number', pattern: sticky('#[\\da-fA-F]{3,8}\\b') },
    {
      type: 'number',
      pattern: sticky('-?\\d*\\.?\\d+(?:%|[a-zA-Z]+)?'),
    },
    { type: 'function', pattern: sticky('[\\w-]+(?=\\()') },
    { type: 'property', pattern: sticky('[\\w-]+(?=\\s*:[^:])') },
    { type: 'type', pattern: sticky('[.#][\\w-]+') },
    { type: null, pattern: sticky('[\\w-]+') },
  ],
  bash: [
    { type: 'comment', pattern: HASH_COMMENT },
    { type: 'string', pattern: DOUBLE_STRING },
    { type: 'string', pattern: SINGLE_STRING },
    { type: 'variable', pattern: sticky('\\$\\{[^}\\n]*\\}?|\\$[\\w@#?*!$-]') },
    { type: 'variable', pattern: sticky('\\$\\w+') },
    { type: 'keyword', pattern: words(BASH_KEYWORDS) },
    { type: 'attribute', pattern: sticky('(?<![\\w-])--?[A-Za-z][\\w-]*') },
    { type: 'number', pattern: sticky('\\b\\d+\\b') },
    { type: null, pattern: sticky('[\\w./-]+') },
  ],
  python: [
    { type: 'comment', pattern: HASH_COMMENT },
    {
      type: 'string',
      pattern: sticky('[rbfuRBFU]{0,2}"""[\\s\\S]*?(?:"""|$)'),
    },
    {
      type: 'string',
      pattern: sticky("[rbfuRBFU]{0,2}'''[\\s\\S]*?(?:'''|$)"),
    },
    {
      type: 'string',
      pattern: sticky('[rbfuRBFU]{0,2}"(?:\\\\.|[^"\\\\\\n])*"?'),
    },
    {
      type: 'string',
      pattern: sticky("[rbfuRBFU]{0,2}'(?:\\\\.|[^'\\\\\\n])*'?"),
    },
    { type: 'attribute', pattern: DECORATOR },
    { type: 'number', pattern: NUMBER },
    { type: 'keyword', pattern: words(PYTHON_KEYWORDS) },
    { type: 'literal', pattern: words('True False None self cls') },
    {
      type: 'type',
      pattern: words('bool bytes dict float int list object set str tuple'),
    },
    { type: 'function', pattern: FUNCTION },
    { type: 'type', pattern: TYPE },
    { type: null, pattern: IDENTIFIER },
  ],
  sql: [
    { type: 'comment', pattern: sticky('--.*') },
    { type: 'comment', pattern: BLOCK_COMMENT },
    { type: 'string', pattern: sticky("'(?:''|[^'])*'?") },
    { type: 'property', pattern: sticky('"(?:""|[^"])*"?') },
    { type: 'number', pattern: NUMBER },
    { type: 'literal', pattern: words('true false', 'i') },
    { type: 'keyword', pattern: words(SQL_KEYWORDS, 'i') },
    { type: 'function', pattern: FUNCTION },
    { type: null, pattern: IDENTIFIER },
  ],
  yaml: [
    { type: 'comment', pattern: sticky('#.*') },
    { type: 'property', pattern: sticky('[\\w.-]+(?=:(?:\\s|$))') },
    { type: 'string', pattern: DOUBLE_STRING },
    { type: 'string', pattern: SINGLE_STRING },
    { type: 'variable', pattern: sticky('[&*][\\w-]+') },
    { type: 'number', pattern: sticky('-?\\b\\d+(?:\\.\\d+)?\\b') },
    { type: 'literal', pattern: words('true false null yes no on off ~') },
    { type: null, pattern: sticky('[\\w.-]+') },
  ],
};

/** Names of the languages and of their aliases. */
const ALIASES: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  typescript: 'typescript',
  js: 'typescript',
  jsx: 'typescript',
  mjs: 'typescript',
  cjs: 'typescript',
  javascript: 'typescript',
  json: 'json',
  jsonc: 'json',
  html: 'html',
  xml: 'html',
  svg: 'html',
  angular: 'html',
  css: 'css',
  scss: 'css',
  less: 'css',
  bash: 'bash',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  python: 'python',
  py: 'python',
  java: 'java',
  dart: 'dart',
  sql: 'sql',
  yaml: 'yaml',
  yml: 'yaml',
};

/** Names shown for the languages. */
const LABELS: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TSX',
  typescript: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JSX',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  javascript: 'JavaScript',
  json: 'JSON',
  jsonc: 'JSON',
  html: 'HTML',
  xml: 'XML',
  svg: 'SVG',
  angular: 'Angular',
  css: 'CSS',
  scss: 'SCSS',
  less: 'Less',
  bash: 'Bash',
  sh: 'Shell',
  shell: 'Shell',
  zsh: 'Zsh',
  python: 'Python',
  py: 'Python',
  java: 'Java',
  dart: 'Dart',
  sql: 'SQL',
  yaml: 'YAML',
  yml: 'YAML',
};

/** Name shown for a language, as "TypeScript" for `ts`. */
export function languageLabel(language: string): string {
  const key = language.trim().toLowerCase();
  return LABELS[key] ?? language.trim();
}

/** Whether a language has colors. */
export function isKnownLanguage(language: string): boolean {
  return language.trim().toLowerCase() in ALIASES;
}

/**
 * Splits code into lines of tokens. A language without rules gives plain
 * text; tokens that span more lines, as block comments, are split at each
 * line break.
 */
export function tokenizeCode(code: string, language: string): CodeToken[][] {
  const text = code.replace(/\r\n?/g, '\n');
  const rules = LANGUAGES[ALIASES[language.trim().toLowerCase()] ?? ''];
  const tokens = rules ? scan(text, rules) : [{ type: null, text }];
  const lines: CodeToken[][] = [[]];
  for (const token of tokens) {
    const parts = token.text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ type: token.type, text: part });
    });
  }
  return lines;
}

/** Reads the tokens of a text with the rules of a language. */
function scan(text: string, rules: Rule[]): CodeToken[] {
  const tokens: CodeToken[] = [];
  let index = 0;
  let plain = '';
  const push = (type: CodeTokenType, value: string): void => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === type) last.text += value;
    else tokens.push({ type, text: value });
  };
  outer: while (index < text.length) {
    for (const rule of rules) {
      rule.pattern.lastIndex = index;
      const match = rule.pattern.exec(text);
      if (!match || match[0].length === 0) continue;
      if (rule.type === null) {
        plain += match[0];
      } else {
        if (plain) push(null, plain);
        plain = '';
        push(rule.type, match[0]);
      }
      index += match[0].length;
      continue outer;
    }
    plain += text[index];
    index++;
  }
  if (plain) push(null, plain);
  return tokens;
}
