// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file outside_tap.dart
// @description Tells when the user taps outside of a panel or of a field that
// can have text fields.

import 'package:flutter/widgets.dart';

/// Calls [onTapOutside] when the user taps outside of a panel.
///
/// The handles and the menu of a text field are above the panel, not inside it:
/// a tap on them is not outside. A tap on another text field is, once that
/// field takes the focus.
class OutsideTap extends StatefulWidget {
  /// Creates the area of a panel.
  const OutsideTap({
    super.key,
    required this.groupId,
    required this.onTapOutside,
    required this.child,
  });

  /// Group of the areas that belong to the panel, such as its trigger.
  final Object? groupId;

  /// Called when the user taps outside.
  final VoidCallback onTapOutside;

  /// The panel.
  final Widget child;

  /// Group of the panel around [context], or null. A list that opens above that
  /// panel belongs to it too.
  static Object? groupOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<_OutsideTapScope>()?.groupId;

  @override
  State<OutsideTap> createState() => _OutsideTapState();
}

class _OutsideTapScope extends InheritedWidget {
  const _OutsideTapScope({required this.groupId, required super.child});

  final Object? groupId;

  @override
  bool updateShouldNotify(_OutsideTapScope oldWidget) =>
      groupId != oldWidget.groupId;
}

class _OutsideTapState extends State<OutsideTap> {
  /// Last tap outside of the panel, and last one outside of every text field.
  int? _outsidePanel;
  int? _outsideFields;

  void _checkTap() {
    if (_outsidePanel == _outsideFields) widget.onTapOutside();
  }

  @override
  Widget build(BuildContext context) {
    return TapRegion(
      groupId: widget.groupId,
      onTapOutside: (PointerDownEvent event) {
        _outsidePanel = event.pointer;
        _checkTap();
      },
      child: TextFieldTapRegion(
        onTapOutside: (PointerDownEvent event) {
          _outsideFields = event.pointer;
          _checkTap();
        },
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onFocusChange: (bool hasFocus) {
            if (!hasFocus && _outsidePanel != null) widget.onTapOutside();
          },
          child: _OutsideTapScope(groupId: widget.groupId, child: widget.child),
        ),
      ),
    );
  }
}
