// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file dial_panel.dart
// @description Open actions of OhmyuiSpeedDial: the round icons with their
// labels on one side of the button, one after the other, with the keyboard of
// the menus.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../fab/fab_options.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/motion.dart';
import '../utils/overlay_fit.dart';
import '../utils/pressable.dart';
import '../utils/reveal_item.dart';
import '../utils/touch_target.dart';
import 'dial_keys.dart';
import 'speed_dial_action.dart';

/// Where the labels of the actions show.
enum DialLabels {
  /// Always, beside the icons.
  visible,

  /// Beside the icon that has the mouse, the finger or the focus.
  beside,

  /// Above the icon that has the mouse, the finger or the focus.
  above,
}

/// Open actions of a speed dial.
class DialPanel extends StatefulWidget {
  /// Creates the panel of the actions.
  const DialPanel({
    super.key,
    required this.actions,
    required this.button,
    required this.side,
    required this.labels,
    required this.areLabelsAtStart,
    required this.semanticLabel,
    required this.color,
    required this.size,
    required this.focusesFirst,
    required this.focusNode,
    required this.tapRegionGroupId,
    required this.onClosed,
    required this.onLeft,
  });

  /// Actions, from the one nearest to the button.
  final List<OhmyuiSpeedDialAction> actions;

  /// Place of the round button.
  final Rect button;

  /// Side of the button where the actions are.
  final OverlaySide side;

  /// Where the labels show.
  final DialLabels labels;

  /// Whether the labels beside the icons are on the side where the lines start.
  final bool areLabelsAtStart;

  /// Name that screen readers read.
  final String semanticLabel;

  /// Colors of the icons and of the focus.
  final OhmyuiColorSet color;

  /// Size of the button.
  final OhmyuiFabSize size;

  /// Whether the first action takes the focus when the panel appears.
  final bool focusesFirst;

  /// Focus around the actions.
  final FocusNode focusNode;

  /// Group of the areas that belong to the speed dial.
  final Object tapRegionGroupId;

  /// Called to close the actions.
  final VoidCallback onClosed;

  /// Called when the keyboard moves from the first action back to the button.
  final VoidCallback onLeft;

  @override
  State<DialPanel> createState() => DialPanelState();
}

/// State of a [DialPanel].
class DialPanelState extends State<DialPanel> {
  /// Space between the actions, and between an icon and its label.
  static const double _gap = OhmyuiTokens.spacing3;

  /// Time between the entrance of an action and the one of the next.
  static const Duration _stagger = Duration(milliseconds: 30);

  final List<FocusNode> _nodes = <FocusNode>[];
  final ScrollController _scroll = ScrollController();

  /// Diameter of an icon with its circle.
  double get _diameter => switch (widget.size) {
    OhmyuiFabSize.sm => OhmyuiTokens.spacing8,
    OhmyuiFabSize.md => OhmyuiTokens.spacing10,
    OhmyuiFabSize.lg => OhmyuiTokens.spacing12,
  };

  double get _iconSize => switch (widget.size) {
    OhmyuiFabSize.sm => OhmyuiTokens.iconSizeMd,
    OhmyuiFabSize.md => OhmyuiTokens.iconSizeLg,
    OhmyuiFabSize.lg => OhmyuiTokens.iconSizeXl,
  };

  double get _fontSize => switch (widget.size) {
    OhmyuiFabSize.sm => OhmyuiTokens.fontSizeXs,
    OhmyuiFabSize.md => OhmyuiTokens.fontSizeSm,
    OhmyuiFabSize.lg => OhmyuiTokens.fontSizeMd,
  };

  /// Space that the touch area adds on each side of a circle. The space between
  /// the actions gets smaller by the same amount.
  double get _touchSpace => math.max(0, touchTargetSize - _diameter) / 2;

  bool get _isVertical => widget.side.isVertical;

  List<bool> get _disabled => <bool>[
    for (final OhmyuiSpeedDialAction action in widget.actions)
      action.disabled || action.onPressed == null,
  ];

  @override
  void initState() {
    super.initState();
    _updateNodes();
    if (!widget.focusesFirst) return;
    // The actions take the focus when they are there.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) focusFirst();
    });
  }

  @override
  void didUpdateWidget(DialPanel oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateNodes();
  }

  @override
  void dispose() {
    _scroll.dispose();
    for (final FocusNode node in _nodes) {
      node.dispose();
    }
    super.dispose();
  }

  void _updateNodes() {
    while (_nodes.length < widget.actions.length) {
      // The arrows reach the actions, not Tab.
      _nodes.add(FocusNode(skipTraversal: true));
    }
    while (_nodes.length > widget.actions.length) {
      _nodes.removeLast().dispose();
    }
  }

  /// Moves the focus to the first action that can be chosen.
  void focusFirst() => _focusAction(firstDialAction(_disabled));

  void _focusAction(int index) {
    if (index == -1) return;
    _nodes[index].requestFocus();
    revealItem(_scroll, _nodes[index]);
  }

  KeyEventResult _handleKey(int index, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.escape || LogicalKeyboardKey.tab:
        widget.onClosed();
        return KeyEventResult.handled;
      case LogicalKeyboardKey.enter ||
          LogicalKeyboardKey.numpadEnter ||
          LogicalKeyboardKey.space:
        // The key that opened the actions can still be down.
        return event is KeyRepeatEvent
            ? KeyEventResult.handled
            : KeyEventResult.ignored;
    }
    final int? next = dialKeyMove(
      event.logicalKey,
      side: widget.side,
      disabled: _disabled,
      current: index,
    );
    if (next == null) return KeyEventResult.ignored;
    if (next == -1) {
      widget.onLeft();
    } else {
      _focusAction(next);
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    // The one of the screen: the page around the button can have a keyboard
    // that it already took away from its own space.
    final MediaQueryData screen = MediaQueryData.fromView(View.of(context));
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final OverlaySide side = widget.side;
    return CustomSingleChildLayout(
      delegate: _DialLayout(
        button: widget.button,
        covered: screen.padding + screen.viewInsets,
        side: side,
        gap: _gap - _touchSpace,
        reach:
            _diameter / 2 +
            (widget.labels == DialLabels.visible ? 0 : _touchSpace),
        areLabelsOnLeft: widget.areLabelsAtStart == isLtr,
      ),
      child: TapRegion(
        groupId: widget.tapRegionGroupId,
        onTapOutside: (PointerDownEvent event) => widget.onClosed(),
        child: Focus(
          focusNode: widget.focusNode,
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          child: Semantics(
            container: true,
            explicitChildNodes: true,
            scopesRoute: true,
            namesRoute: true,
            role: SemanticsRole.menu,
            label: widget.semanticLabel,
            // Many actions scroll on a small screen.
            child: SingleChildScrollView(
              controller: _scroll,
              primary: false,
              scrollDirection: _isVertical ? Axis.vertical : Axis.horizontal,
              reverse:
                  side == OverlaySide.top ||
                  side == (isLtr ? OverlaySide.left : OverlaySide.right),
              child: Flex(
                direction: _isVertical ? Axis.vertical : Axis.horizontal,
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: _isVertical && widget.areLabelsAtStart
                    ? CrossAxisAlignment.end
                    : CrossAxisAlignment.start,
                // The first action is the one nearest to the button.
                verticalDirection: side == OverlaySide.top
                    ? VerticalDirection.up
                    : VerticalDirection.down,
                textDirection: switch (side) {
                  OverlaySide.left => TextDirection.rtl,
                  OverlaySide.right => TextDirection.ltr,
                  OverlaySide.top || OverlaySide.bottom => null,
                },
                spacing: math.max(0, _gap - 2 * _touchSpace),
                children: <Widget>[
                  for (int index = 0; index < widget.actions.length; index++)
                    _entering(index, _action(index)),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// An action while it appears: it grows and moves away from the button, a
  /// little after the one before it.
  Widget _entering(int index, Widget action) {
    final bool moves = !reducesMotionOf(context);
    final Duration delay = moves ? _stagger * index : Duration.zero;
    final Duration time = delay + OhmyuiTokens.transitionDurationNormal;
    final double distance = moves ? _diameter / 2 : 0;
    final Offset start = switch (widget.side) {
      OverlaySide.top => Offset(0, distance),
      OverlaySide.bottom => Offset(0, -distance),
      OverlaySide.left => Offset(distance, 0),
      OverlaySide.right => Offset(-distance, 0),
    };
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: 1),
      duration: time,
      curve: Interval(
        delay.inMicroseconds / time.inMicroseconds,
        1,
        curve: OhmyuiTokens.transitionEasingEaseInOut,
      ),
      builder: (BuildContext context, double t, Widget? child) => Opacity(
        opacity: t,
        // A menu always has its items for screen readers.
        alwaysIncludeSemantics: true,
        child: Transform.translate(
          offset: start * (1 - t),
          child: Transform.scale(
            scale: moves ? 0.6 + 0.4 * t : 1,
            child: child,
          ),
        ),
      ),
      child: action,
    );
  }

  Widget _action(int index) {
    final OhmyuiSpeedDialAction action = widget.actions[index];
    final bool isEnabled = !_disabled[index];
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onKeyEvent: (FocusNode node, KeyEvent event) => _handleKey(index, event),
      child: Pressable(
        label: action.label,
        semantics: SemanticsProperties(
          role: SemanticsRole.menuItem,
          button: true,
          // From the one nearest to the button, also when they open up.
          sortKey: OrdinalSortKey(index.toDouble()),
        ),
        focusNode: _nodes[index],
        onPressed: !isEnabled
            ? null
            : (Offset? position) {
                // A dialog of the application gets the focus after the button.
                widget.onClosed();
                action.onPressed!();
              },
        builder: (BuildContext context, Set<WidgetState> states) {
          final Widget icon = _icon(action, states, isEnabled: isEnabled);
          final Widget label = _label(action.label, isEnabled: isEnabled);
          return widget.labels == DialLabels.visible
              ? _withLabel(icon, label)
              : _withHint(
                  icon,
                  label,
                  isShown:
                      states.contains(WidgetState.hovered) ||
                      states.contains(WidgetState.focused) ||
                      states.contains(WidgetState.pressed),
                );
        },
      ),
    );
  }

  /// An icon with its label beside it.
  Widget _withLabel(Widget icon, Widget label) {
    final Widget text = Flexible(child: label);
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: _gap,
      children: widget.areLabelsAtStart
          ? <Widget>[text, icon]
          : <Widget>[icon, text],
    );
  }

  /// An icon with a label that takes no space: it is not a part of the area to
  /// press.
  Widget _withHint(Widget icon, Widget label, {required bool isShown}) {
    final Widget hint = AnimatedOpacity(
      opacity: isShown ? 1 : 0,
      duration: OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      child: label,
    );
    final double beside = _diameter + _gap;
    return Stack(
      clipBehavior: Clip.none,
      children: <Widget>[
        icon,
        if (widget.labels == DialLabels.above)
          Positioned(
            left: 0,
            right: 0,
            bottom: _diameter + 0.5 * _fontSize,
            child: OverflowBox(
              minWidth: 0,
              maxWidth: double.infinity,
              fit: OverflowBoxFit.deferToChild,
              child: hint,
            ),
          )
        else
          PositionedDirectional(
            start: widget.areLabelsAtStart ? null : beside,
            end: widget.areLabelsAtStart ? beside : null,
            top: 0,
            bottom: 0,
            child: Center(widthFactor: 1, child: hint),
          ),
      ],
    );
  }

  Widget _icon(
    OhmyuiSpeedDialAction action,
    Set<WidgetState> states, {
    required bool isEnabled,
  }) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final OhmyuiColorSet color = widget.color;
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    final bool isFocused = states.contains(WidgetState.focused);
    return Opacity(
      opacity: isEnabled ? 1 : 0.5,
      child: AnimatedSurface(
        radius: OhmyuiTokens.radiusFull,
        color: isActive
            ? Color.lerp(colors.surfaceDefault, color.light, 0.35)!
            : colors.surfaceDefault,
        borderColor: colors.borderDefault,
        borderWidth: OhmyuiTokens.borderWidthXs,
        ringColor: isFocused ? color.focus : color.focus.withValues(alpha: 0),
        ringWidth: isFocused ? 3 : 0,
        ringOffset: 0,
        shadows: isEnabled ? OhmyuiTokens.shadowMd : const <BoxShadow>[],
        duration: OhmyuiTokens.transitionDurationNormal,
        child: SizedBox.square(
          dimension: _diameter,
          child: Center(
            child: IconTheme.merge(
              data: IconThemeData(size: _iconSize, color: color.strong),
              child: action.icon,
            ),
          ),
        ),
      ),
    );
  }

  Widget _label(String text, {required bool isEnabled}) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final double font = _fontSize;
    return DecoratedBox(
      decoration: ShapeDecoration(
        shape: const StadiumBorder(),
        color: theme.colors.surfaceDefault,
        shadows: OhmyuiTokens.shadowSm,
      ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          vertical: 0.375 * font,
          horizontal: 0.75 * font,
        ),
        child: Text(
          text,
          maxLines: 1,
          softWrap: false,
          overflow: TextOverflow.ellipsis,
          style: TextStyle(
            color: isEnabled
                ? theme.colors.textDefault
                : theme.colors.textSubtle,
            fontFamily: theme.bodyFontFamily,
            fontSize: font,
            fontWeight: OhmyuiTokens.fontWeightMedium,
            height: OhmyuiTokens.fontLineHeightSnug,
            leadingDistribution: TextLeadingDistribution.even,
            decoration: TextDecoration.none,
          ),
        ),
      ),
    );
  }
}

/// Puts the actions on a side of the button, with their icons in line with it.
class _DialLayout extends SingleChildLayoutDelegate {
  const _DialLayout({
    required this.button,
    required this.covered,
    required this.side,
    required this.gap,
    required this.reach,
    required this.areLabelsOnLeft,
  });

  /// Place of the round button.
  final Rect button;

  /// Parts of the screen that the device covers.
  final EdgeInsets covered;

  /// Side of the button where the actions are.
  final OverlaySide side;

  /// Space between the button and the first action.
  final double gap;

  /// Distance from the center of the icons to the edge of the panel, on the
  /// side without labels.
  final double reach;

  /// Whether the labels are on the left of the icons.
  final bool areLabelsOnLeft;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) {
    final Rect screen = covered
        .deflateRect(Offset.zero & constraints.biggest)
        .deflate(OhmyuiTokens.spacing2);
    final double room = math.max(
      0,
      overlayRoom(anchor: button, screen: screen, side: side, offset: gap),
    );
    if (!side.isVertical) {
      return BoxConstraints(maxWidth: room, maxHeight: constraints.maxHeight);
    }
    final double center = button.center.dx;
    return BoxConstraints(
      maxWidth: math.max(
        0,
        reach +
            (areLabelsOnLeft ? center - screen.left : screen.right - center),
      ),
      maxHeight: room,
    );
  }

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    final Offset center = button.center;
    final double left = areLabelsOnLeft
        ? center.dx + reach - childSize.width
        : center.dx - reach;
    final double top = center.dy - childSize.height / 2;
    return switch (side) {
      OverlaySide.top => Offset(left, button.top - gap - childSize.height),
      OverlaySide.bottom => Offset(left, button.bottom + gap),
      OverlaySide.left => Offset(button.left - gap - childSize.width, top),
      OverlaySide.right => Offset(button.right + gap, top),
    };
  }

  @override
  bool shouldRelayout(_DialLayout oldDelegate) =>
      button != oldDelegate.button ||
      covered != oldDelegate.covered ||
      side != oldDelegate.side ||
      gap != oldDelegate.gap ||
      reach != oldDelegate.reach ||
      areLabelsOnLeft != oldDelegate.areLabelsOnLeft;
}
