// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file code_tokens_test.dart
// @description Unit tests of the pieces of a code: the languages with colors,
// the pieces on more lines, the plain text, the tabs and the line breaks.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/code_block/code_tokens.dart';

/// Kinds and texts of the colored pieces of the first line of a code.
List<String> _colored(String code, String language) => <String>[
  for (final CodeToken token in tokenizeCode(code, language).first)
    if (token.type case final CodeTokenType type) '${type.name}:${token.text}',
];

void main() {
  test('should color TypeScript', () {
    expect(
      _colored("const name: User = load('x', 42); // done", 'ts'),
      <String>[
        'keyword:const',
        'type:User',
        'function:load',
        "string:'x'",
        'number:42',
        'comment:// done',
      ],
    );
  });

  test('should color Dart', () {
    expect(
      _colored("@override final int a = f(true, '''b''');", 'dart'),
      <String>[
        'attribute:@override',
        'keyword:final',
        'type:int',
        'function:f',
        'literal:true',
        "string:'''b'''",
      ],
    );
  });

  test('should color JSON, HTML, CSS and Bash', () {
    expect(_colored('{ "id": "a", "on": true }', 'json'), <String>[
      'property:"id"',
      'string:"a"',
      'property:"on"',
      'literal:true',
    ]);
    expect(_colored('<a href="/x">{{ name }}</a>', 'html'), <String>[
      'tag:<a',
      'attribute:href',
      'string:"/x"',
      'tag:>',
      'variable:{{ name }}',
      'tag:</a>',
    ]);
    expect(_colored('.card { color: var(--x); }', 'css'), <String>[
      'type:.card',
      'property:color',
      'function:var',
      'variable:--x',
    ]);
    expect(_colored(r'pnpm add --save "$HOME" # go', 'sh'), <String>[
      'attribute:--save',
      r'string:"$HOME"',
      'comment:# go',
    ]);
  });

  test('should color Python, SQL and YAML', () {
    expect(_colored('def mean(a: list) -> None: # b', 'py'), <String>[
      'keyword:def',
      'function:mean',
      'type:list',
      'literal:None',
      'comment:# b',
    ]);
    expect(_colored("select AVG(e.grade) = 28 -- 'a'", 'sql'), <String>[
      'keyword:select',
      'function:AVG',
      'number:28',
      "comment:-- 'a'",
    ]);
    expect(_colored('on: yes # a', 'yml'), <String>[
      'property:on',
      'literal:yes',
      'comment:# a',
    ]);
  });

  test('should split a comment at each line', () {
    expect(tokenizeCode('/* one\ntwo */ let a', 'js'), <List<CodeToken>>[
      <CodeToken>[(type: CodeTokenType.comment, text: '/* one')],
      <CodeToken>[
        (type: CodeTokenType.comment, text: 'two */'),
        (type: null, text: ' '),
        (type: CodeTokenType.keyword, text: 'let'),
        (type: null, text: ' a'),
      ],
    ]);
  });

  test('should keep plain text for other languages', () {
    expect(tokenizeCode('a\n\nb', 'cobol'), <List<CodeToken>>[
      <CodeToken>[(type: null, text: 'a')],
      <CodeToken>[],
      <CodeToken>[(type: null, text: 'b')],
    ]);
  });

  test('should name the languages', () {
    expect(languageLabel(' TS '), 'TypeScript');
    expect(languageLabel('sh'), 'Shell');
    expect(languageLabel(' Cobol'), 'Cobol');
    expect(languageLabel(''), '');
  });

  test('should use one kind of line break and drop the last one', () {
    expect(codeText('a\r\nb\rc\n'), 'a\nb\nc');
    expect(codeText('a\n\n'), 'a\n');
    expect(codeText(''), '');
  });

  test('should put spaces in place of the tabs', () {
    String expand(List<String> parts, {int size = 2}) => expandTabs(<CodeToken>[
      for (final String part in parts) (type: null, text: part),
    ], size: size).map((CodeToken token) => token.text).join('|');
    expect(expand(<String>['\t\ta']), '    a');
    expect(expand(<String>['a\tb']), 'a b');
    // The column goes on from a piece to the next one.
    expect(expand(<String>['abc', '\td'], size: 4), 'abc| d');
  });
}
