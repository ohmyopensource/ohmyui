// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file icons_test.dart
// @description Widget tests of OhmyuiIcons: an icon of the font of the package,
// shown by an Icon.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

void main() {
  testWidgets('should draw an icon with the font of the package', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const Directionality(
        textDirection: TextDirection.ltr,
        child: Center(
          child: Icon(OhmyuiIcons.circleCheck, size: OhmyuiTokens.iconSizeXl),
        ),
      ),
    );
    expect(tester.getSize(find.byType(Icon)), const Size.square(20));
    final RichText text = tester.widget(find.byType(RichText));
    expect(text.text.style?.fontFamily, 'packages/ohmyui_flutter/Lucide');
    final String glyph = String.fromCharCode(OhmyuiIcons.circleCheck.codePoint);
    expect(text.text.toPlainText(), glyph);
  });
}
