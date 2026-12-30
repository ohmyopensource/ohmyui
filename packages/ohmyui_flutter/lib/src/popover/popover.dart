// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file popover.dart
// @description OhmyuiPopover: a panel that opens next to its trigger, with an
// optional title, a close button and any content, in three widths. It moves to
// the side that has room.

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/anchored_layout.dart';
import '../utils/corner_button.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/outside_tap.dart';
import '../utils/overlay_fit.dart';

/// Side of the trigger where an [OhmyuiPopover] opens.
enum OhmyuiPopoverSide {
  /// Above the trigger.
  top,

  /// Below the trigger.
  bottom,

  /// Before the trigger: on the left where the text goes from left to right.
  start,

  /// After the trigger.
  end,
}

/// Alignment of an [OhmyuiPopover] along the side of its trigger.
enum OhmyuiPopoverAlign {
  /// With the start of the trigger, or with its top edge when the popover is
  /// beside it.
  start,

  /// With the center.
  center,

  /// With the end of the trigger, or with its bottom edge.
  end,
}

/// Width of an [OhmyuiPopover], less on a screen that is too narrow.
enum OhmyuiPopoverSize {
  /// 240 pixels.
  sm,

  /// 320 pixels.
  md,

  /// 400 pixels.
  lg,
}

/// Panel that opens next to its trigger.
///
/// It closes with its button, a tap outside, Escape or the back gesture of
/// Android. Opened with the keyboard, it gives the focus to the first control
/// of its content; when it closes, the focus goes back to the trigger. A long
/// content scrolls.
///
/// ```dart
/// OhmyuiPopover(
///   title: 'Exam session',
///   trigger: (BuildContext context, VoidCallback toggle) =>
///       OhmyuiButton(label: 'Session', onPressed: toggle),
///   child: const OhmyuiText('From 12 January to 28 February.'),
/// )
/// ```
class OhmyuiPopover extends StatefulWidget {
  /// Creates a trigger with its popover.
  const OhmyuiPopover({
    super.key,
    required this.trigger,
    this.title = '',
    this.side = OhmyuiPopoverSide.bottom,
    this.align = OhmyuiPopoverAlign.center,
    this.size = OhmyuiPopoverSize.md,
    this.closable = true,
    this.semanticLabel = '',
    this.controller,
    this.onOpened,
    this.onClosed,
    required this.child,
  });

  /// Builds the control that opens and closes the popover: it calls `toggle`
  /// when it is pressed.
  final Widget Function(BuildContext context, VoidCallback toggle) trigger;

  /// Title of the popover, also its name for screen readers.
  final String title;

  /// Side of the trigger where the popover opens.
  final OhmyuiPopoverSide side;

  /// Alignment along the side of the trigger.
  final OhmyuiPopoverAlign align;

  /// Width of the popover.
  final OhmyuiPopoverSize size;

  /// Whether the popover has a close button.
  final bool closable;

  /// Name that screen readers read without a [title]. When empty, "Details" in
  /// the language of the application.
  final String semanticLabel;

  /// Opens and closes the popover from the application, such as from a button
  /// of its content.
  final MenuController? controller;

  /// Called when the popover opens.
  final VoidCallback? onOpened;

  /// Called when the popover closes.
  final VoidCallback? onClosed;

  /// Content of the popover.
  final Widget child;

  @override
  State<OhmyuiPopover> createState() => _OhmyuiPopoverState();
}

class _OhmyuiPopoverState extends State<OhmyuiPopover>
    with WidgetsBindingObserver {
  static const double _border = OhmyuiTokens.borderWidthXs;

  final MenuController _ownMenu = MenuController();
  final FocusNode _triggerNode = FocusNode();
  final FocusScopeNode _panelNode = FocusScopeNode();
  final FocusNode _contentNode = FocusNode();
  final PlacedSide _placed = PlacedSide();
  bool _isOpen = false;

  MenuController get _menu => widget.controller ?? _ownMenu;

  @override
  void didChangeMetrics() {
    // The keyboard of a phone changes the space of the popover.
    setState(() {});
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _triggerNode.dispose();
    _panelNode.dispose();
    _contentNode.dispose();
    super.dispose();
  }

  void _handleOpened() {
    final bool isWithKeyboard = _triggerNode.hasFocus;
    setState(() => _isOpen = true);
    WidgetsBinding.instance
      ..addObserver(this)
      // The popover takes the focus when it is there.
      ..addPostFrameCallback((_) {
        if (!mounted || !_isOpen) return;
        (isWithKeyboard ? _firstControl : _panelNode).requestFocus();
      });
    widget.onOpened?.call();
  }

  void _handleClosed() {
    WidgetsBinding.instance.removeObserver(this);
    setState(() => _isOpen = false);
    if (_panelNode.hasFocus) {
      _triggerNode.traversalDescendants.firstOrNull?.requestFocus();
    }
    widget.onClosed?.call();
  }

  /// First control of the content, or else the close button, or else the
  /// popover itself.
  FocusNode get _firstControl =>
      _contentNode.traversalDescendants.firstOrNull ??
      _panelNode.traversalDescendants.firstOrNull ??
      _panelNode;

  @override
  Widget build(BuildContext context) {
    return PopScope<Object?>(
      // The back gesture of Android closes the popover, not the page.
      canPop: !_isOpen,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop) _menu.close();
      },
      child: RawMenuAnchor(
        controller: _menu,
        onOpen: _handleOpened,
        onClose: _handleClosed,
        overlayBuilder: _panel,
        child: Focus(
          focusNode: _triggerNode,
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          child: MergeSemantics(
            child: Semantics(
              expanded: _isOpen,
              child: widget.trigger(
                context,
                () => _isOpen ? _menu.close() : _menu.open(),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _panel(BuildContext context, RawMenuOverlayInfo info) {
    final OhmyuiPopoverMessages texts = OhmyuiI18n.of(context).popover;
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    // The one of the screen: the page around the trigger can have a keyboard
    // that it already took away from its own space.
    final MediaQueryData screen = MediaQueryData.fromView(View.of(context));
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final OverlaySide side = switch (widget.side) {
      OhmyuiPopoverSide.top => OverlaySide.top,
      OhmyuiPopoverSide.bottom => OverlaySide.bottom,
      OhmyuiPopoverSide.start => isLtr ? OverlaySide.left : OverlaySide.right,
      OhmyuiPopoverSide.end => isLtr ? OverlaySide.right : OverlaySide.left,
    };
    final bool isMirrored = side.isVertical && !isLtr;

    return CustomSingleChildLayout(
      delegate: AnchoredLayout(
        anchor: info.anchorRect,
        covered: screen.padding + screen.viewInsets,
        side: side,
        align: switch (widget.align) {
          OhmyuiPopoverAlign.start =>
            isMirrored ? OverlayAlign.end : OverlayAlign.start,
          OhmyuiPopoverAlign.center => OverlayAlign.center,
          OhmyuiPopoverAlign.end =>
            isMirrored ? OverlayAlign.start : OverlayAlign.end,
        },
        width: switch (widget.size) {
          OhmyuiPopoverSize.sm => 240,
          OhmyuiPopoverSize.md => 320,
          OhmyuiPopoverSize.lg => 400,
        },
        fillsWidth: true,
        placed: _placed,
      ),
      child: OutsideTap(
        groupId: info.tapRegionGroupId,
        onTapOutside: _menu.close,
        child: CallbackShortcuts(
          bindings: <ShortcutActivator, VoidCallback>{
            const SingleActivator(LogicalKeyboardKey.escape): _menu.close,
          },
          child: FocusScope(
            node: _panelNode,
            child: Semantics(
              container: true,
              explicitChildNodes: true,
              scopesRoute: true,
              namesRoute: true,
              role: SemanticsRole.dialog,
              label: widget.title != ''
                  ? widget.title
                  : widget.semanticLabel != ''
                  ? widget.semanticLabel
                  : texts.label,
              child: _entering(
                context,
                side,
                CustomPaint(
                  painter: SurfacePainter(
                    radius: OhmyuiTokens.radiusLg,
                    color: theme.colors.surfaceDefault,
                    borderColor: theme.colors.borderDefault,
                    borderWidth: _border,
                    shadows: OhmyuiTokens.shadowMd,
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(_border),
                    child: _content(theme, texts),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The panel while it appears: it grows a little from the trigger.
  Widget _entering(BuildContext context, OverlaySide side, Widget panel) {
    final double scale = reducesMotionOf(context) ? 1 : 0.96;
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: 1),
      duration: OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseOut,
      builder: (BuildContext context, double progress, Widget? child) =>
          Opacity(
            opacity: progress,
            child: Transform.scale(
              scale: scale + (1 - scale) * progress,
              alignment: switch (_placed.value ?? side) {
                OverlaySide.top => Alignment.bottomCenter,
                OverlaySide.bottom => Alignment.topCenter,
                OverlaySide.left => Alignment.centerRight,
                OverlaySide.right => Alignment.centerLeft,
              },
              child: child,
            ),
          ),
      child: panel,
    );
  }

  Widget _content(OhmyuiThemeData theme, OhmyuiPopoverMessages texts) {
    final OhmyuiColors colors = theme.colors;
    final bool hasHeader = widget.title != '' || widget.closable;
    final Widget content = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        if (hasHeader)
          Padding(
            padding: EdgeInsetsDirectional.only(
              top: OhmyuiTokens.spacing3,
              start: OhmyuiTokens.spacing4,
              // Room for the close button.
              end:
                  OhmyuiTokens.spacing3 +
                  (widget.closable
                      ? CornerButton.size + OhmyuiTokens.spacing2
                      : 0),
            ),
            child: ConstrainedBox(
              constraints: BoxConstraints(
                minHeight: widget.closable ? CornerButton.size : 0,
              ),
              child: widget.title == '' ? null : _title(theme),
            ),
          ),
        Flexible(
          child: SingleChildScrollView(
            primary: false,
            padding: EdgeInsets.fromLTRB(
              OhmyuiTokens.spacing4,
              hasHeader ? OhmyuiTokens.spacing2 : OhmyuiTokens.spacing4,
              OhmyuiTokens.spacing4,
              OhmyuiTokens.spacing4,
            ),
            child: Focus(
              focusNode: _contentNode,
              canRequestFocus: false,
              skipTraversal: true,
              includeSemantics: false,
              child: widget.child,
            ),
          ),
        ),
      ],
    );
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      excludeFromSemantics: true,
      // The list of a select in the popover closes with a tap around it.
      onTap: () => _menu.closeChildren(),
      child: IconTheme.merge(
        data: IconThemeData(color: colors.textDefault),
        child: DefaultTextStyle(
          style: TextStyle(
            color: colors.textDefault,
            fontFamily: theme.bodyFontFamily,
            fontSize: OhmyuiTokens.fontSizeSm,
            fontWeight: OhmyuiTokens.fontWeightRegular,
            height: OhmyuiTokens.fontLineHeightNormal,
            leadingDistribution: TextLeadingDistribution.even,
            decoration: TextDecoration.none,
          ),
          child: Stack(
            children: <Widget>[
              content,
              if (widget.closable)
                PositionedDirectional(
                  top: 0,
                  end: 0,
                  child: CornerButton(
                    label: texts.close,
                    color: colors.textSubtle,
                    ringColor: colors.primary.strong,
                    top: OhmyuiTokens.spacing3,
                    end: OhmyuiTokens.spacing3,
                    radius: OhmyuiTokens.radiusSm,
                    ringOffset: 0,
                    onPressed: _menu.close,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _title(OhmyuiThemeData theme) {
    return Padding(
      padding: const EdgeInsets.only(top: OhmyuiTokens.spacing1),
      child: Semantics(
        container: true,
        header: true,
        child: Text(
          widget.title,
          style: TextStyle(
            fontFamily: theme.headingFontFamily,
            fontSize: OhmyuiTokens.fontSizeMd,
            fontWeight: OhmyuiTokens.fontWeightSemibold,
            height: OhmyuiTokens.fontLineHeightSnug,
          ),
        ),
      ),
    );
  }
}
