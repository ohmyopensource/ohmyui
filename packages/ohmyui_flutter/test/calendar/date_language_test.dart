// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_language_test.dart
// @description Unit tests of the dates in a language: the names and the typed
// text.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/calendar/date_language.dart';

void main() {
  final DateLanguage english = DateLanguage.of('en');
  final DateLanguage italian = DateLanguage.of('it');
  final DateTime date = DateTime(2026, 12, 3);

  test('should write a date in each language', () {
    expect(english.label(date), 'Thursday, December 3, 2026');
    expect(english.monthTitle(date), 'December 2026');
    expect(english.shortWeekdayName(date), 'Thu');
    expect(english.shortLabel(date), 'Dec 3, 2026');
    expect(english.format(date), '12/03/2026');
    expect(italian.label(date), 'giovedì 3 dicembre 2026');
    expect(italian.monthTitle(date), 'Dicembre 2026');
    expect(italian.shortMonthName(date), 'Dic');
    expect(italian.shortLabel(date), '3 dic 2026');
    expect(italian.format(date), '03/12/2026');
    expect(DateLanguage.of('fr').monthName(date), 'December');
  });

  test('should read a typed date', () {
    expect(english.parse('12/3/2026'), date);
    expect(english.parse(' 12.03.26 '), date);
    expect(italian.parse('3-12-2026'), date);
    expect(italian.parse('2026-12-03'), date);
  });

  test('should not read a text that is not a date', () {
    for (final String text in <String>[
      '',
      '12/03',
      '13/03/2026',
      '02/30/2026',
      '12/03/202',
      'December 3, 2026',
      '2026-13-01',
    ]) {
      expect(english.parse(text), isNull, reason: text);
    }
  });

  test('should wait for the whole year while the user types', () {
    expect(english.parse('12/03/20', isTyping: true), isNull);
    expect(english.parse('12/03/2026', isTyping: true), date);
  });
}
