// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file listbox_overlay.dart
// @description List of options below a text field that keeps the focus, such as
// the one of Combobox and TagInput: when it opens, its place and how the user
// leaves it.

import 'package:flutter/widgets.dart';

import '../utils/list_layout.dart';
import '../utils/outside_tap.dart';

/// Shows a list below a text field, above the page.
///
/// The list follows the field while the page scrolls, and goes above it where
/// there is more space. A tap on it leaves the focus in the field.
class ListboxOverlay extends StatefulWidget {
  /// Creates a field with its list.
  const ListboxOverlay({
    super.key,
    required this.isOpen,
    this.inset = 0,
    required this.onOpened,
    required this.onClosed,
    required this.onLeft,
    required this.listBuilder,
    required this.child,
  });

  /// Whether the list is open.
  final bool isOpen;

  /// Invisible space above and below the box of the field.
  final double inset;

  /// Called when the list is there.
  final VoidCallback onOpened;

  /// Called when the back gesture of Android closes the list.
  final VoidCallback onClosed;

  /// Called when the user leaves the field and its list, with a tap outside or
  /// when the focus goes away.
  final VoidCallback onLeft;

  /// Builds the list.
  final WidgetBuilder listBuilder;

  /// The field.
  final Widget child;

  @override
  State<ListboxOverlay> createState() => _ListboxOverlayState();
}

class _ListboxOverlayState extends State<ListboxOverlay>
    with WidgetsBindingObserver {
  final OverlayPortalController _overlay = OverlayPortalController();
  ListSide _side = ListSide();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void didUpdateWidget(ListboxOverlay oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isOpen == oldWidget.isOpen) return;
    // The overlay cannot change during a build.
    WidgetsBinding.instance.addPostFrameCallback((_) => _updateOverlay());
  }

  @override
  void didChangeMetrics() {
    // The keyboard of a phone changes the space of the list.
    if (widget.isOpen) setState(() => _side = ListSide());
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  void _updateOverlay() {
    if (!mounted || widget.isOpen == _overlay.isShowing) return;
    if (!widget.isOpen) {
      _overlay.hide();
      return;
    }
    _side = ListSide();
    _overlay.show();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && widget.isOpen) widget.onOpened();
    });
  }

  @override
  Widget build(BuildContext context) {
    final Object? outerGroup = OutsideTap.groupOf(context);
    return PopScope<Object?>(
      // The back gesture of Android closes the list, not the page.
      canPop: !widget.isOpen,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop && widget.isOpen) widget.onClosed();
      },
      child: OutsideTap(
        groupId: this,
        onTapOutside: widget.onLeft,
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onFocusChange: (bool hasFocus) {
            if (!hasFocus) widget.onLeft();
          },
          child: OverlayPortal.overlayChildLayoutBuilder(
            controller: _overlay,
            overlayChildBuilder:
                (BuildContext context, OverlayChildLayoutInfo info) =>
                    widget.isOpen
                    ? _list(context, info, outerGroup)
                    : const SizedBox.shrink(),
            child: widget.child,
          ),
        ),
      ),
    );
  }

  Widget _list(
    BuildContext context,
    OverlayChildLayoutInfo info,
    Object? outerGroup,
  ) {
    // The one of the screen: the page around the field can have a keyboard that
    // it already took away from its own space.
    final MediaQueryData screen = MediaQueryData.fromView(View.of(context));
    final Rect field = MatrixUtils.transformRect(
      info.childPaintTransform,
      Offset.zero & info.childSize,
    );
    return CustomSingleChildLayout(
      delegate: ListLayout(
        anchor: Rect.fromLTRB(
          field.left,
          field.top + widget.inset,
          field.right,
          field.bottom - widget.inset,
        ),
        covered: screen.padding + screen.viewInsets,
        direction: Directionality.of(context),
        fillsAnchor: true,
        side: _side,
      ),
      // The list belongs to the field, and to the panel around it.
      child: TapRegion(
        groupId: outerGroup,
        child: TapRegion(
          groupId: this,
          child: TextFieldTapRegion(
            child: ExcludeFocus(child: widget.listBuilder(context)),
          ),
        ),
      ),
    );
  }
}
