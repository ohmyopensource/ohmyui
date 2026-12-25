// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file messages_test.dart
// @description Unit tests of OhmyuiMessages: the texts of each language and the
// texts replaced by the application.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

void main() {
  test('should have the texts of every language', () {
    expect(OhmyuiMessages.byLanguage.keys, <String>['en', 'it']);
    expect(OhmyuiMessages.en.badge.remove, 'Remove {label}');
    expect(OhmyuiMessages.byLanguage['it']?.badge.remove, 'Rimuovi {label}');
  });

  test('should replace some texts and keep the others', () {
    const OhmyuiMessages en = OhmyuiMessages.en;
    final OhmyuiMessages changed = en.copyWith(
      alert: en.alert.copyWith(close: 'Hide'),
    );
    expect(changed.alert.close, 'Hide');
    expect(changed.alert.success, en.alert.success);
    expect(changed.badge, same(en.badge));
  });
}
