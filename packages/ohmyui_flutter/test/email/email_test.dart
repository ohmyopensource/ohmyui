// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file email_test.dart
// @description Unit tests of OhmyuiEmail: the text, what screen readers read in
// the language of the application and the address that it opens; and of the
// `mailto:` addresses.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/email/mailto.dart';

import '../harness.dart';

void main() {
  const String address = 'info@example.com';

  testWidgets('should show the address, or the label', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiEmail(email: address));
    expect(find.text(address), findsOne);
    expect(find.byIcon(OhmyuiIcons.mail), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiEmail(email: address, label: 'Office', showIcon: false),
    );
    expect(find.text('Office'), findsOne);
    expect(find.byIcon(OhmyuiIcons.mail), findsNothing);
  });

  testWidgets('should tell the address in the language of the application', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiEmail(email: address));
    expect(
      find.semantics.byLabel('Send an email to $address'),
      isSemantics(isLink: true, hasTapAction: true),
    );
    await pumpInApp(
      tester,
      const OhmyuiEmail(email: address, label: 'Segreteria'),
      locale: const Locale('it'),
    );
    expect(
      find.semantics.byLabel('Segreteria, invia email a $address'),
      findsOne,
    );
  });

  testWidgets('should open the email with its subject', (
    WidgetTester tester,
  ) async {
    Uri? opened;
    await pumpInApp(
      tester,
      OhmyuiRouter(
        launch: (Uri url) => opened = url,
        child: const OhmyuiEmail(email: address, subject: 'Exam dates'),
      ),
    );
    await tester.tap(find.text(address));
    expect('$opened', 'mailto:$address?subject=Exam%20dates');
  });

  test('should give the plain address without a subject and a body', () {
    expect('${mailtoUri(address)}', 'mailto:$address');
  });

  test('should encode the subject and the body, in this order', () {
    expect(
      '${mailtoUri(address, body: 'Hi,\nthanks\r\nLuca', subject: 'A&B = 1?')}',
      'mailto:$address?subject=A%26B%20%3D%201%3F'
          '&body=Hi%2C%0D%0Athanks%0D%0ALuca',
    );
  });
}
