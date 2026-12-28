// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file menu_rows.dart
// @description Entries of a menu divided into groups, with their labels and
// separators, and the items that the keys move to.

import 'package:flutter/widgets.dart';

import '../link/open_link.dart';
import '../listbox/listbox.dart';
import 'menu_entry.dart';

/// Item of a menu, whatever it does.
@immutable
class MenuRow implements ListboxItem {
  const MenuRow._({
    required this.label,
    this.icon,
    this.shortcut = '',
    this.isDanger = false,
    required this.disabled,
    this.isChecked,
    this.isRadio = false,
    this.href = '',
    this.children = const <OhmyuiMenuEntry>[],
    required this.choose,
  });

  @override
  final String label;

  /// Icon before the label.
  final Widget? icon;

  /// Shortcut of the keyboard at the end.
  final String shortcut;

  /// Whether the item is in the color of the errors.
  final bool isDanger;

  @override
  final bool disabled;

  /// Whether the item is checked, or null when it has no check.
  final bool? isChecked;

  /// Whether the check is the one of a choice.
  final bool isRadio;

  /// Address of a link.
  final String href;

  /// Entries of the submenu.
  final List<OhmyuiMenuEntry> children;

  /// Does what the item is for. A submenu has nothing to do.
  final void Function(BuildContext context) choose;

  @override
  String get description => '';

  @override
  String get group => '';
}

/// Items between two separators or labels.
typedef MenuSection = ({String label, bool isSeparated, List<MenuRow> rows});

/// Groups of the [entries] of a menu. The ones without items are left out, with
/// their label and their separator.
List<MenuSection> menuSections(List<OhmyuiMenuEntry> entries) {
  final List<MenuSection> sections = <MenuSection>[];
  String label = '';
  bool isSeparated = false;
  bool isNew = true;
  for (final OhmyuiMenuEntry entry in entries) {
    switch (entry) {
      case OhmyuiMenuSeparator():
        label = '';
        isSeparated = true;
        isNew = true;
      case OhmyuiMenuLabel(:final String text):
        label = text;
        isNew = true;
      default:
        if (isNew) {
          sections.add((
            label: label,
            isSeparated: isSeparated && sections.isNotEmpty,
            rows: <MenuRow>[],
          ));
          isSeparated = false;
          isNew = false;
        }
        sections.last.rows.add(_rowOf(entry));
    }
  }
  return sections;
}

MenuRow _rowOf(OhmyuiMenuEntry entry) => switch (entry) {
  final OhmyuiMenuItem item => MenuRow._(
    label: item.label,
    icon: item.icon,
    shortcut: item.shortcut,
    isDanger: item.danger,
    disabled:
        item.disabled ||
        (item.onPressed == null && item.href == '' && item.children.isEmpty),
    href: item.href,
    children: item.children,
    choose: (BuildContext context) {
      if (item.onPressed case final VoidCallback onPressed) {
        onPressed();
      } else if (item.href != '') {
        openLink(context, item.href, item.linkMode);
      }
    },
  ),
  final OhmyuiMenuCheckbox item => MenuRow._(
    label: item.label,
    shortcut: item.shortcut,
    disabled: item.disabled || item.onChanged == null,
    isChecked: item.checked,
    choose: (BuildContext context) => item.onChanged!(!item.checked),
  ),
  final OhmyuiMenuRadio item => MenuRow._(
    label: item.label,
    shortcut: item.shortcut,
    disabled: item.disabled || item.onSelected == null,
    isChecked: item.selected,
    isRadio: true,
    choose: (BuildContext context) => item.onSelected!(),
  ),
  OhmyuiMenuSeparator() || OhmyuiMenuLabel() => throw ArgumentError.value(
    entry,
    'entry',
    'It is not an item.',
  ),
};

/// Index of the item that can be chosen after [index], or before it with a
/// negative [step]. It goes around the ends of the menu, and starts from one of
/// them without an index. Null when no item can be chosen.
int? nextRow(List<MenuRow> rows, int? index, int step) {
  final int start = index ?? (step > 0 ? -1 : rows.length);
  for (int distance = 1; distance <= rows.length; distance++) {
    final int next = (start + step * distance) % rows.length;
    if (!rows[next].disabled) return next;
  }
  return null;
}
