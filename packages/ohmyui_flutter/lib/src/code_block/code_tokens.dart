// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file code_tokens.dart
// @description Splits code into lines of pieces, such as comments, strings and
// keywords, to give them a color: TypeScript, JavaScript, JSON, HTML, CSS,
// Bash, Python, Java, Dart, SQL and YAML.

/// Kind of a piece of code.
enum CodeTokenType {
  /// A comment.
  comment,

  /// A string.
  string,

  /// A number, also with a unit.
  number,

  /// A word of the language.
  keyword,

  /// A value of the language, such as `true`.
  literal,

  /// Name of a type or of a class.
  type,

  /// Name of a function.
  function,

  /// Tag of HTML.
  tag,

  /// Attribute of a tag, annotation, or option of a command.
  attribute,

  /// Key of an object.
  property,

  /// Variable.
  variable,
}

/// Piece of a line of code. The [type] is null for plain text.
typedef CodeToken = ({CodeTokenType? type, String text});

/// Rule of a language: the kind of the text that has a pattern.
typedef _Rule = (CodeTokenType?, RegExp);

/// Pattern of a whole word of a list.
RegExp _words(String list, {bool caseSensitive = true}) => RegExp(
  '\\b(?:${list.trim().split(RegExp(r'\s+')).join('|')})\\b',
  caseSensitive: caseSensitive,
);

final RegExp _lineComment = RegExp('//.*');
final RegExp _blockComment = RegExp(r'/\*[\s\S]*?(?:\*/|$)');
final RegExp _hashComment = RegExp('#.*');
final RegExp _doubleString = RegExp(r'"(?:\\.|[^"\\\n])*"?');
final RegExp _singleString = RegExp(r"'(?:\\.|[^'\\\n])*'?");
final RegExp _templateString = RegExp(r'`(?:\\[\s\S]|[^`\\])*`?');
final RegExp _number = RegExp(
  r'\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|'
  r'\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[nLlFfDd]?\b',
);
final RegExp _type = RegExp(r'\b[A-Z][A-Za-z0-9_]*\b');
final RegExp _function = RegExp(r'\b[A-Za-z_$][\w$]*(?=\s*\()');
final RegExp _decorator = RegExp(r'@[A-Za-z_][\w.]*');
final RegExp _identifier = RegExp(r'[A-Za-z_$][\w$]*');

/// Rules of a language with the syntax of C.
List<_Rule> _cLike({
  required String keywords,
  required String literals,
  String types = '',
  required List<RegExp> strings,
}) => <_Rule>[
  (CodeTokenType.comment, _lineComment),
  (CodeTokenType.comment, _blockComment),
  for (final RegExp string in strings) (CodeTokenType.string, string),
  (CodeTokenType.attribute, _decorator),
  (CodeTokenType.number, _number),
  (CodeTokenType.keyword, _words(keywords)),
  (CodeTokenType.literal, _words(literals)),
  if (types != '') (CodeTokenType.type, _words(types)),
  (CodeTokenType.function, _function),
  (CodeTokenType.type, _type),
  (null, _identifier),
];

/// Rules of each language.
final Map<String, List<_Rule>> _languages = <String, List<_Rule>>{
  'typescript': _cLike(
    keywords: '''
      abstract as async await break case catch class const constructor continue
      debugger declare default delete do else enum export extends finally for
      from function get if implements import in infer instanceof interface keyof
      let module namespace new of override package private protected public
      readonly return satisfies set static super switch throw try type typeof
      var void while with yield''',
    literals: 'true false null undefined NaN Infinity this',
    types: 'any bigint boolean never number object string symbol unknown',
    strings: <RegExp>[_doubleString, _singleString, _templateString],
  ),
  'java': _cLike(
    keywords: '''
      abstract assert boolean break byte case catch char class const continue
      default do double else enum extends final finally float for goto if
      implements import instanceof int interface long native new non-sealed
      package permits private protected public record return sealed short static
      strictfp super switch synchronized throw throws transient try var void
      volatile while yield''',
    literals: 'true false null this',
    strings: <RegExp>[
      RegExp(r'"""[\s\S]*?(?:"""|$)'),
      _doubleString,
      _singleString,
    ],
  ),
  'dart': _cLike(
    keywords: '''
      abstract as assert async await base break case catch class const continue
      covariant default deferred do dynamic else enum export extends extension
      external factory final finally for get hide if implements import in
      interface is late library mixin new of on operator part required rethrow
      return sealed set show static super switch sync throw try typedef var void
      when while with yield''',
    literals: 'true false null this',
    types: 'bool double int num',
    strings: <RegExp>[
      RegExp(r"'''[\s\S]*?(?:'''|$)"),
      RegExp(r'"""[\s\S]*?(?:"""|$)'),
      _doubleString,
      _singleString,
    ],
  ),
  'json': <_Rule>[
    (CodeTokenType.property, RegExp(r'"(?:\\.|[^"\\\n])*"(?=\s*:)')),
    (CodeTokenType.string, _doubleString),
    (CodeTokenType.number, RegExp(r'-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?')),
    (CodeTokenType.literal, _words('true false null')),
  ],
  'html': <_Rule>[
    (CodeTokenType.comment, RegExp(r'<!--[\s\S]*?(?:-->|$)')),
    (CodeTokenType.keyword, RegExp('<!DOCTYPE[^>]*>', caseSensitive: false)),
    (CodeTokenType.tag, RegExp(r'</?[A-Za-z][\w:.-]*')),
    (CodeTokenType.tag, RegExp('/?>')),
    (CodeTokenType.variable, RegExp(r'\{\{[\s\S]*?\}\}')),
    (CodeTokenType.keyword, RegExp('@[a-z]+')),
    (CodeTokenType.attribute, RegExp(r'[\w:@.\[\]()*#-]+(?==)')),
    (CodeTokenType.string, _doubleString),
    (CodeTokenType.string, _singleString),
  ],
  'css': <_Rule>[
    (CodeTokenType.comment, _blockComment),
    (CodeTokenType.comment, _lineComment),
    (CodeTokenType.string, _doubleString),
    (CodeTokenType.string, _singleString),
    (CodeTokenType.keyword, RegExp(r'@[\w-]+|!important')),
    (CodeTokenType.variable, RegExp(r'--[\w-]+|\$[\w-]+')),
    (CodeTokenType.number, RegExp(r'#[\da-fA-F]{3,8}\b')),
    (CodeTokenType.number, RegExp(r'-?\d*\.?\d+(?:%|[a-zA-Z]+)?')),
    (CodeTokenType.function, RegExp(r'[\w-]+(?=\()')),
    (CodeTokenType.property, RegExp(r'[\w-]+(?=\s*:[^:])')),
    (CodeTokenType.type, RegExp(r'[.#][\w-]+')),
    (null, RegExp(r'[\w-]+')),
  ],
  'bash': <_Rule>[
    (CodeTokenType.comment, _hashComment),
    (CodeTokenType.string, _doubleString),
    (CodeTokenType.string, _singleString),
    (CodeTokenType.variable, RegExp(r'\$\{[^}\n]*\}?|\$\w+|\$[@#?*!$-]')),
    (
      CodeTokenType.keyword,
      _words('''
        if then else elif fi for in do done while until case esac function
        return local export readonly declare select break continue exit'''),
    ),
    (CodeTokenType.attribute, RegExp(r'(?<![\w-])--?[A-Za-z][\w-]*')),
    (CodeTokenType.number, RegExp(r'\b\d+\b')),
    (null, RegExp(r'[\w./-]+')),
  ],
  'python': <_Rule>[
    (CodeTokenType.comment, _hashComment),
    (CodeTokenType.string, RegExp(r'[rbfuRBFU]{0,2}"""[\s\S]*?(?:"""|$)')),
    (CodeTokenType.string, RegExp(r"[rbfuRBFU]{0,2}'''[\s\S]*?(?:'''|$)")),
    (CodeTokenType.string, RegExp(r'[rbfuRBFU]{0,2}"(?:\\.|[^"\\\n])*"?')),
    (CodeTokenType.string, RegExp(r"[rbfuRBFU]{0,2}'(?:\\.|[^'\\\n])*'?")),
    (CodeTokenType.attribute, _decorator),
    (CodeTokenType.number, _number),
    (
      CodeTokenType.keyword,
      _words('''
        and as assert async await break case class continue def del elif else
        except finally for from global if import in is lambda match nonlocal not
        or pass raise return try while with yield'''),
    ),
    (CodeTokenType.literal, _words('True False None self cls')),
    (
      CodeTokenType.type,
      _words('bool bytes dict float int list object set str tuple'),
    ),
    (CodeTokenType.function, _function),
    (CodeTokenType.type, _type),
    (null, _identifier),
  ],
  'sql': <_Rule>[
    (CodeTokenType.comment, RegExp('--.*')),
    (CodeTokenType.comment, _blockComment),
    (CodeTokenType.string, RegExp("'(?:''|[^'])*'?")),
    (CodeTokenType.property, RegExp('"(?:""|[^"])*"?')),
    (CodeTokenType.number, _number),
    (CodeTokenType.literal, _words('true false', caseSensitive: false)),
    (
      CodeTokenType.keyword,
      _words(
        '''
        add all alter and as asc begin between by case check column commit
        constraint create cross database default delete desc distinct drop else
        end exists foreign from full grant group having if in index inner insert
        into is join key left like limit not null offset on or order outer
        primary references returning revoke right rollback select set table then
        transaction union unique update using values view when where with''',
        caseSensitive: false,
      ),
    ),
    (CodeTokenType.function, _function),
    (null, _identifier),
  ],
  'yaml': <_Rule>[
    (CodeTokenType.comment, _hashComment),
    (CodeTokenType.property, RegExp(r'[\w.-]+(?=:(?:\s|$))')),
    (CodeTokenType.string, _doubleString),
    (CodeTokenType.string, _singleString),
    (CodeTokenType.variable, RegExp(r'[&*][\w-]+')),
    (CodeTokenType.number, RegExp(r'-?\b\d+(?:\.\d+)?\b')),
    (CodeTokenType.literal, _words('true false null yes no on off')),
    (null, RegExp(r'[\w.-]+')),
  ],
};

/// Rules and name of each language, by its usual names.
const Map<String, (String rules, String label)> _names =
    <String, (String, String)>{
      'ts': ('typescript', 'TypeScript'),
      'tsx': ('typescript', 'TSX'),
      'typescript': ('typescript', 'TypeScript'),
      'js': ('typescript', 'JavaScript'),
      'jsx': ('typescript', 'JSX'),
      'mjs': ('typescript', 'JavaScript'),
      'cjs': ('typescript', 'JavaScript'),
      'javascript': ('typescript', 'JavaScript'),
      'json': ('json', 'JSON'),
      'jsonc': ('json', 'JSON'),
      'html': ('html', 'HTML'),
      'xml': ('html', 'XML'),
      'svg': ('html', 'SVG'),
      'angular': ('html', 'Angular'),
      'css': ('css', 'CSS'),
      'scss': ('css', 'SCSS'),
      'less': ('css', 'Less'),
      'bash': ('bash', 'Bash'),
      'sh': ('bash', 'Shell'),
      'shell': ('bash', 'Shell'),
      'zsh': ('bash', 'Zsh'),
      'python': ('python', 'Python'),
      'py': ('python', 'Python'),
      'java': ('java', 'Java'),
      'dart': ('dart', 'Dart'),
      'sql': ('sql', 'SQL'),
      'yaml': ('yaml', 'YAML'),
      'yml': ('yaml', 'YAML'),
    };

/// Name to show for a [language]: "TypeScript" for `ts`.
String languageLabel(String language) =>
    _names[language.trim().toLowerCase()]?.$2 ?? language.trim();

/// The [code] with one kind of line break, and without the last one.
String codeText(String code) {
  final String text = code.replaceAll(RegExp(r'\r\n?'), '\n');
  return text.endsWith('\n') ? text.substring(0, text.length - 1) : text;
}

/// The pieces of a line with spaces in place of its tabs, which go to the next
/// multiple of [size] characters.
List<CodeToken> expandTabs(List<CodeToken> line, {int size = 2}) {
  int column = 0;
  return <CodeToken>[
    for (final CodeToken token in line)
      (
        type: token.type,
        text: token.text.splitMapJoin(
          '\t',
          onMatch: (Match tab) {
            final int width = size - column % size;
            column += width;
            return ' ' * width;
          },
          onNonMatch: (String part) {
            column += part.length;
            return part;
          },
        ),
      ),
  ];
}

/// Pieces of each line of a code whose line breaks are `\n`. A language without
/// rules gives plain text. A piece on more lines, such as a comment, is split
/// at each of them.
List<List<CodeToken>> tokenizeCode(String code, String language) {
  final List<_Rule>? rules =
      _languages[_names[language.trim().toLowerCase()]?.$1];
  final List<List<CodeToken>> lines = <List<CodeToken>>[<CodeToken>[]];
  for (final CodeToken token
      in rules == null
          ? <CodeToken>[(type: null, text: code)]
          : _scan(code, rules)) {
    for (final (int index, String part) in token.text.split('\n').indexed) {
      if (index > 0) lines.add(<CodeToken>[]);
      if (part != '') lines.last.add((type: token.type, text: part));
    }
  }
  return lines;
}

/// Reads the pieces of a text with the rules of a language.
List<CodeToken> _scan(String text, List<_Rule> rules) {
  final List<CodeToken> tokens = <CodeToken>[];
  void add(CodeTokenType? type, String part) {
    if (tokens.lastOrNull case final CodeToken last when last.type == type) {
      tokens.last = (type: type, text: last.text + part);
    } else {
      tokens.add((type: type, text: part));
    }
  }

  int index = 0;
  while (index < text.length) {
    CodeTokenType? type;
    int length = 0;
    for (final (CodeTokenType? kind, RegExp pattern) in rules) {
      length = pattern.matchAsPrefix(text, index)?[0]!.length ?? 0;
      if (length == 0) continue;
      type = kind;
      break;
    }
    // A character that no rule takes is plain text.
    final int end = index + (length == 0 ? 1 : length);
    add(type, text.substring(index, end));
    index = end;
  }
  return tokens;
}
