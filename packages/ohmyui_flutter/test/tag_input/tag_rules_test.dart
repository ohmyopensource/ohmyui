// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tag_rules_test.dart
// @description Unit tests of the rules of the tags: the check of a new one, the
// split of a list and the suggestions.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/tag_input/tag_rules.dart';

void main() {
  TagCheck check(
    String text, {
    List<String> tags = const <String>['Dart'],
    List<String>? suggestions,
    bool allowCustom = true,
    bool allowDuplicates = false,
    int? maxTags,
  }) => checkTag(
    text,
    tags,
    suggestions: suggestions,
    allowCustom: allowCustom,
    allowDuplicates: allowDuplicates,
    maxTags: maxTags,
  );

  test('should write a tag as its suggestion', () {
    expect(check(' java '), (tag: 'java', refusal: null));
    expect(check('java', suggestions: <String>['Java', 'JavaScript']), (
      tag: 'Java',
      refusal: null,
    ));
  });

  test('should tell why a text is not a tag', () {
    expect(check('  ').refusal, TagRefusal.empty);
    expect(check('DART').refusal, TagRefusal.duplicate);
    expect(check('DART', allowDuplicates: true).refusal, isNull);
    expect(check('Java', maxTags: 1).refusal, TagRefusal.limit);
    expect(
      check('Java', suggestions: <String>['Go'], allowCustom: false).refusal,
      TagRefusal.unknown,
    );
  });

  test('should split a list at the separators', () {
    expect(splitTags('a, b;c', const <String>[',', ';']), <String>[
      'a',
      ' b',
      'c',
    ]);
    expect(splitTags('a.b', const <String>['.']), <String>['a', 'b']);
    expect(splitTags('a b', const <String>[',']), isNull);
    expect(splitTags('a b', const <String>[]), isNull);
  });

  test('should suggest what matches and is not a tag', () {
    List<String> suggest(String text) => <String>[
      for (final TagSuggestion suggestion in suggestTags(
        const <String>['Dart', 'Java', 'JavaScript'],
        const <String>['java'],
        text,
      ))
        suggestion.label,
    ];
    expect(suggest(''), <String>['Dart', 'JavaScript']);
    expect(suggest('script'), <String>['JavaScript']);
  });
}
