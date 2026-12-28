// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file field_overlay.dart
// @description What opens next to a field and belongs to it: the list of a text
// field that keeps the focus, as in Combobox and TagInput, or a dialog that
// takes it, such as the calendar of a date field.

import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import '../utils/anchored_layout.dart';
import '../utils/list_layout.dart';
import '../utils/outside_tap.dart';
import '../utils/overlay_fit.dart';

/// Shows a list or a dialog below a field, above the page.
///
/// It follows the field while the page scrolls, and goes above it where there
/// is more space.
class FieldOverlay extends StatefulWidget {
  /// Creates a field with its list or its dialog.
  const FieldOverlay({
    super.key,
    required this.isOpen,
    this.isDialog = false,
    this.placed,
    this.inset = 0,
    this.onOpened,
    required this.onClosed,
    required this.onLeft,
    required this.overlayBuilder,
    required this.child,
  });

  /// Whether the list or the dialog is open.
  final bool isOpen;

  /// Whether it is a dialog: it has its own width and can take the focus. A
  /// list is as wide as the field, and a tap on it leaves the focus there.
  final bool isDialog;

  /// Gets the side of the field where the dialog is.
  final PlacedSide? placed;

  /// Invisible space above and below the box of the field.
  final double inset;

  /// Called when the list or the dialog is there.
  final VoidCallback? onOpened;

  /// Called when the back gesture of Android closes the list or the dialog.
  final VoidCallback onClosed;

  /// Called when the user leaves the field and what it opened, with a tap
  /// outside or when the focus goes away.
  final VoidCallback onLeft;

  /// Builds the list or the dialog.
  final WidgetBuilder overlayBuilder;

  /// The field.
  final Widget child;

  @override
  State<FieldOverlay> createState() => _FieldOverlayState();
}

class _FieldOverlayState extends State<FieldOverlay>
    with WidgetsBindingObserver {
  final OverlayPortalController _overlay = OverlayPortalController();
  ListSide _side = ListSide();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void didUpdateWidget(FieldOverlay oldWidget) {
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
      if (mounted && widget.isOpen) widget.onOpened?.call();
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
                    ? _panel(context, info, outerGroup)
                    : const SizedBox.shrink(),
            child: widget.child,
          ),
        ),
      ),
    );
  }

  Widget _panel(
    BuildContext context,
    OverlayChildLayoutInfo info,
    Object? outerGroup,
  ) {
    final Widget panel = widget.overlayBuilder(context);
    return CustomSingleChildLayout(
      delegate: _layoutOf(context, info),
      // The panel belongs to the field, and to the one around it.
      child: TapRegion(
        groupId: outerGroup,
        child: TapRegion(
          groupId: this,
          child: TextFieldTapRegion(
            child: widget.isDialog ? panel : ExcludeFocus(child: panel),
          ),
        ),
      ),
    );
  }

  SingleChildLayoutDelegate _layoutOf(
    BuildContext context,
    OverlayChildLayoutInfo info,
  ) {
    // The one of the screen: the page around the field can have a keyboard that
    // it already took away from its own space.
    final MediaQueryData screen = MediaQueryData.fromView(View.of(context));
    final EdgeInsets covered = screen.padding + screen.viewInsets;
    final TextDirection direction = Directionality.of(context);
    final Rect field = MatrixUtils.transformRect(
      info.childPaintTransform,
      Offset.zero & info.childSize,
    );
    final Rect anchor = Rect.fromLTRB(
      field.left,
      field.top + widget.inset,
      field.right,
      field.bottom - widget.inset,
    );
    if (!widget.isDialog) {
      return ListLayout(
        anchor: anchor,
        covered: covered,
        direction: direction,
        fillsAnchor: true,
        side: _side,
      );
    }
    return AnchoredLayout(
      anchor: anchor,
      covered: covered,
      side: OverlaySide.bottom,
      align: direction == TextDirection.ltr
          ? OverlayAlign.start
          : OverlayAlign.end,
      width: double.infinity,
      offset: OhmyuiTokens.spacing1,
      coversAnchor: true,
      placed: widget.placed,
    );
  }
}
