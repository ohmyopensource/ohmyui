// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file listbox_test.dart
// @description Unit tests of the options of a list: the comparison without case
// and accents, the search, the groups and the moves between the options.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/listbox/listbox.dart';

OhmyuiSelectOption<String> _option(
  String label, {
  String group = '',
  bool disabled = false,
}) => OhmyuiSelectOption<String>(
  value: label,
  label: label,
  group: group,
  disabled: disabled,
);

final List<OhmyuiSelectOption<String>> _cities = <OhmyuiSelectOption<String>>[
  _option('Ancona', disabled: true),
  _option('Cantù'),
  _option('Forlì-Cesena'),
  _option('Roma'),
  _option('Romagna', disabled: true),
];

List<String> _labelsOf(List<ListboxItem> items) => <String>[
  for (final ListboxItem item in items) item.label,
];

void main() {
  test('should compare texts without case and accents', () {
    expect(foldText('Cantù'), 'cantu');
    expect(foldText('ÉLAN'), 'elan');
    expect(foldText('ΟΔΌΣ'), 'οδοσ');
  });

  test('should find the text that the user typed in a label', () {
    expect(matchRange('Forlì-Cesena', 'LI-c'), (3, 7));
    expect(matchRange('Cantù', ' tu '), (3, 5));
    expect(matchRange('Roma', '  '), isNull);
    expect(matchRange('Roma', 'x'), isNull);
    // An accent that is a character of its own stays with its letter.
    expect(matchRange('Cantu\u0300 Bianco', 'cantu'), (0, 6));
  });

  test('should split a label around the match', () {
    expect(splitMatch('Romagna', 'mag'), <LabelPart>[
      (text: 'Ro', isMatch: false),
      (text: 'mag', isMatch: true),
      (text: 'na', isMatch: false),
    ]);
    expect(splitMatch('Roma', 'roma'), <LabelPart>[
      (text: 'Roma', isMatch: true),
    ]);
    expect(splitMatch('Roma', ''), <LabelPart>[(text: 'Roma', isMatch: false)]);
  });

  test('should search the options and gather the ones of a group', () {
    expect(_labelsOf(searchItems(_cities, 'rom')), <String>['Roma', 'Romagna']);
    expect(searchItems(_cities, 'zzz'), isEmpty);
    expect(
      _labelsOf(
        searchItems(<OhmyuiSelectOption<String>>[
          _option('Angular', group: 'Frontend'),
          _option('Spring', group: 'Backend'),
          _option('React', group: 'Frontend'),
          _option('Other'),
        ], ''),
      ),
      <String>['Angular', 'React', 'Spring', 'Other'],
    );
  });

  test('should search only the start of the labels, or not at all', () {
    expect(
      _labelsOf(searchItems(_cities, 'an', filter: ListboxFilter.startsWith)),
      <String>['Ancona'],
    );
    expect(
      searchItems(_cities, 'zzz', filter: ListboxFilter.none),
      hasLength(_cities.length),
    );
  });

  test('should find the enabled option with a label', () {
    expect(labelIndex(_cities, ' CANTU '), 1);
    expect(labelIndex(_cities, 'cant'), -1);
    expect(labelIndex(_cities, 'Ancona'), -1);
  });

  test('should move between the enabled options without starting again', () {
    expect(firstEnabled(_cities), 1);
    expect(lastEnabled(_cities), 3);
    expect(stepEnabled(_cities, -1, 1), 1);
    expect(stepEnabled(_cities, -1, -1), 3);
    expect(stepEnabled(_cities, 1, 1), 2);
    expect(stepEnabled(_cities, 3, 1), 3);
    expect(stepEnabled(_cities, 1, -1), 1);
    expect(firstEnabled(const <ListboxItem>[]), -1);
  });

  test('should find the option that starts with the typed letters', () {
    final List<OhmyuiSelectOption<String>> languages =
        <OhmyuiSelectOption<String>>[
          _option('Dart'),
          _option('Java'),
          _option('JavaScript'),
        ];
    expect(typedIndex(languages, -1, 'j'), 1);
    expect(typedIndex(languages, 1, 'jj'), 2);
    expect(typedIndex(languages, 2, 'jjj'), 1);
    expect(typedIndex(languages, 1, 'ja'), 1);
    expect(typedIndex(languages, 1, 'javas'), 2);
    expect(typedIndex(languages, 1, 'x'), -1);
  });
}
