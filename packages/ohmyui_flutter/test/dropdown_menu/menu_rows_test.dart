// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file menu_rows_test.dart
// @description Unit tests of the items of a menu: the groups with their labels
// and separators, the items that cannot be chosen and the ones that the arrows
// move to.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/dropdown_menu/menu_rows.dart';

void main() {
  OhmyuiMenuItem item(String label, {bool disabled = false}) =>
      OhmyuiMenuItem(label: label, disabled: disabled, onPressed: () {});

  test('should divide the entries into groups', () {
    final List<MenuSection> sections = menuSections(<OhmyuiMenuEntry>[
      const OhmyuiMenuSeparator(),
      item('Edit'),
      const OhmyuiMenuSeparator(),
      const OhmyuiMenuLabel('Empty'),
      const OhmyuiMenuLabel('View'),
      item('Grid'),
      item('List'),
      const OhmyuiMenuLabel('Density'),
      item('Compact'),
      const OhmyuiMenuSeparator(),
    ]);
    expect(
      sections.map(
        (MenuSection section) => (
          section.label,
          section.isSeparated,
          section.rows.map((MenuRow row) => row.label).join(' '),
        ),
      ),
      <(String, bool, String)>[
        ('', false, 'Edit'),
        ('View', true, 'Grid List'),
        ('Density', false, 'Compact'),
      ],
    );
  });

  test('should disable the items that do nothing', () {
    final List<MenuRow> rows = menuSections(<OhmyuiMenuEntry>[
      const OhmyuiMenuItem(label: 'Nothing'),
      item('Disabled', disabled: true),
      const OhmyuiMenuCheckbox(label: 'Grid', checked: true, onChanged: null),
      const OhmyuiMenuRadio(label: 'Cozy', selected: true, onSelected: null),
      const OhmyuiMenuItem(label: 'Help', href: '/help'),
      OhmyuiMenuItem(label: 'Share', children: <OhmyuiMenuEntry>[item('Mail')]),
    ]).single.rows;
    expect(rows.map((MenuRow row) => row.disabled), <bool>[
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  test('should move around the ends, without the disabled items', () {
    final List<MenuRow> rows = menuSections(<OhmyuiMenuEntry>[
      item('One', disabled: true),
      item('Two'),
      item('Three', disabled: true),
      item('Four'),
    ]).single.rows;
    expect(nextRow(rows, null, 1), 1);
    expect(nextRow(rows, 1, 1), 3);
    expect(nextRow(rows, 3, 1), 1);
    expect(nextRow(rows, null, -1), 3);
    expect(nextRow(rows, 1, -1), 3);
    expect(nextRow(rows.take(1).toList(), null, 1), isNull);
    expect(nextRow(<MenuRow>[], null, 1), isNull);
  });
}
