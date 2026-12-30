// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file no_browser_menu.dart
// @description Area where a right click does not open the menu of the browser,
// for the widgets that open their own.

import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

/// Area where a right click does not open the menu of the browser. It does
/// nothing in the applications that do not run in a browser.
///
/// Flutter turns that menu on and off for the whole page: this does it while the
/// mouse is on the area.
class NoBrowserMenu extends StatefulWidget {
  /// Creates an area.
  const NoBrowserMenu({super.key, this.enabled = true, required this.child});

  /// Whether the area stops the menu of the browser.
  final bool enabled;

  /// The area.
  final Widget child;

  @override
  State<NoBrowserMenu> createState() => _NoBrowserMenuState();
}

class _NoBrowserMenuState extends State<NoBrowserMenu> {
  /// Areas under the mouse: one can be inside another.
  static int _areas = 0;

  /// Whether the menu of the browser is off because of them.
  static bool _isOff = false;

  bool _isUnderMouse = false;
  bool _isCounted = false;

  void _update() {
    final bool counts = widget.enabled && _isUnderMouse;
    if (!kIsWeb || counts == _isCounted) return;
    _isCounted = counts;
    _areas += counts ? 1 : -1;
    // The mouse leaves an area and enters the next one at the same time.
    scheduleMicrotask(_updateBrowser);
  }

  static void _updateBrowser() {
    if (_areas > 0 && !_isOff && BrowserContextMenu.enabled) {
      _isOff = true;
      BrowserContextMenu.disableContextMenu();
    } else if (_areas == 0 && _isOff) {
      _isOff = false;
      BrowserContextMenu.enableContextMenu();
    }
  }

  @override
  void didUpdateWidget(NoBrowserMenu oldWidget) {
    super.didUpdateWidget(oldWidget);
    _update();
  }

  @override
  void dispose() {
    _isUnderMouse = false;
    _update();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      opaque: false,
      hitTestBehavior: HitTestBehavior.deferToChild,
      onEnter: (PointerEnterEvent event) {
        _isUnderMouse = true;
        _update();
      },
      onExit: (PointerExitEvent event) {
        _isUnderMouse = false;
        _update();
      },
      child: widget.child,
    );
  }
}
