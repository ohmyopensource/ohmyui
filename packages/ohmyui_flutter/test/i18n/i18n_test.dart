// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file i18n_test.dart
// @description Unit tests of OhmyuiI18n: the language of the application, the
// one that is set, the texts replaced and added; and of the placeholders.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/i18n/interpolate.dart';

void main() {
  late OhmyuiMessages messages;

  final Widget reader = Builder(
    builder: (BuildContext context) {
      messages = OhmyuiI18n.of(context);
      return const SizedBox();
    },
  );

  Widget inLanguage(String language, Widget child) {
    return Localizations(
      locale: Locale(language),
      delegates: const <LocalizationsDelegate<Object>>[
        DefaultWidgetsLocalizations.delegate,
      ],
      child: child,
    );
  }

  testWidgets('should be in English without a language', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(reader);
    expect(messages, same(OhmyuiMessages.en));
  });

  testWidgets('should follow the language of the application', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(inLanguage('it', reader));
    expect(messages, same(OhmyuiMessages.it));
  });

  testWidgets('should be in English when a language has no texts', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(inLanguage('fr', reader));
    expect(messages, same(OhmyuiMessages.en));
  });

  testWidgets('should use the language that is set', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      inLanguage('en', OhmyuiI18n(locale: const Locale('it'), child: reader)),
    );
    expect(messages, same(OhmyuiMessages.it));
  });

  testWidgets('should use the texts replaced or added by the application', (
    WidgetTester tester,
  ) async {
    final OhmyuiMessages french = OhmyuiMessages.en.copyWith(
      spinner: const OhmyuiSpinnerMessages(label: 'Chargement'),
    );
    final Map<String, OhmyuiMessages> texts = <String, OhmyuiMessages>{
      'fr': french,
    };
    await tester.pumpWidget(
      inLanguage('fr', OhmyuiI18n(messages: texts, child: reader)),
    );
    expect(messages, same(french));

    await tester.pumpWidget(
      inLanguage('it', OhmyuiI18n(messages: texts, child: reader)),
    );
    expect(messages, same(OhmyuiMessages.it));
  });

  test('should replace the placeholders with their values', () {
    expect(
      interpolate('Page {page} of {total}', <String, Object>{
        'page': 2,
        'total': 9,
      }),
      'Page 2 of 9',
    );
  });

  test('should keep the placeholders without a value', () {
    expect(interpolate('Remove {label}', <String, Object>{}), 'Remove {label}');
  });
}
