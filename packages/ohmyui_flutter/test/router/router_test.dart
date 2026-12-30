// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file router_test.dart
// @description Unit tests of OhmyuiRouter: the paths of the application, the
// addresses outside it, and what happens without them.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  const Widget internal = OhmyuiLink(label: 'Exams', href: '/exams');
  const Widget external = OhmyuiLink(
    label: 'Site',
    href: 'https://example.com',
    mode: OhmyuiLinkMode.external,
  );

  testWidgets('should open the links with the functions of the application', (
    WidgetTester tester,
  ) async {
    final List<String> opened = <String>[];
    await pumpInApp(
      tester,
      OhmyuiRouter(
        navigate: (BuildContext context, String path) => opened.add(path),
        launch: (Uri url) => opened.add('$url'),
        child: const Column(children: <Widget>[internal, external]),
      ),
    );
    await tester.tap(find.text('Exams'));
    await tester.tap(find.text('Site'));
    expect(opened, <String>['/exams', 'https://example.com']);
  });

  testWidgets('should open a named route when navigate is not set', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      WidgetsApp(
        color: const Color(0xFFFFFFFF),
        onGenerateRoute: (RouteSettings settings) => PageRouteBuilder<void>(
          settings: settings,
          pageBuilder: (BuildContext context, _, _) => Center(
            child: settings.name == '/' ? internal : Text(settings.name!),
          ),
        ),
      ),
    );
    await tester.tap(find.text('Exams'));
    await tester.pumpAndSettle();
    expect(find.text('/exams'), findsOne);
  });

  testWidgets('should tell what is missing when launch is not set', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, external);
    await tester.tap(find.text('Site'));
    expect(tester.takeException(), isFlutterError);
  });
}
