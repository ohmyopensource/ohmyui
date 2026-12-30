// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file accordion.dart
// @description OhmyuiAccordion: a list of items that open and close, each with a
// title, a badge and a text or other content, in eight accent colors, three
// sizes and three radii.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../badge/badge.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Accent color of the open items of an [OhmyuiAccordion].
enum OhmyuiAccordionVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Gray.
  neutral,
}

/// Size of an [OhmyuiAccordion].
enum OhmyuiAccordionSize {
  /// Small.
  sm,

  /// Medium.
  md,

  /// Large.
  lg,
}

/// Corner radius of the items of an [OhmyuiAccordion].
enum OhmyuiAccordionRadius {
  /// Small radius.
  sm,

  /// Medium radius.
  md,

  /// Large radius.
  lg,
}

/// Item of an [OhmyuiAccordion].
@immutable
class OhmyuiAccordionItem {
  /// Creates an item.
  const OhmyuiAccordionItem({
    required this.title,
    this.body = '',
    this.child,
    this.disabled = false,
    this.badge = '',
    this.badgeVariant = OhmyuiBadgeVariant.neutral,
  });

  /// Title, always visible.
  final String title;

  /// Text of the open item.
  final String body;

  /// Content of the open item, below the [body].
  final Widget? child;

  /// Whether the item cannot be opened or closed.
  final bool disabled;

  /// Text of the badge next to the title.
  final String badge;

  /// Variant of the badge.
  final OhmyuiBadgeVariant badgeVariant;
}

/// List of items that open and close.
///
/// It keeps which items are open. With the keyboard, the arrow keys move
/// between the titles. A closed item keeps the state of its content.
///
/// ```dart
/// OhmyuiAccordion(
///   initialOpenIndexes: const <int>[0],
///   items: const <OhmyuiAccordionItem>[
///     OhmyuiAccordionItem(title: 'How do I enroll?', body: 'From the exams.'),
///     OhmyuiAccordionItem(title: 'What does it cost?', child: FeeTable()),
///   ],
/// )
/// ```
class OhmyuiAccordion extends StatefulWidget {
  /// Creates a list of items.
  const OhmyuiAccordion({
    super.key,
    required this.items,
    this.initialOpenIndexes = const <int>[],
    this.variant = OhmyuiAccordionVariant.primary,
    this.size = OhmyuiAccordionSize.md,
    this.radius = OhmyuiAccordionRadius.md,
    this.multiple = false,
    this.onToggled,
  });

  /// Items of the list.
  final List<OhmyuiAccordionItem> items;

  /// Positions of the items that are open at the start: only the first one is
  /// used, unless [multiple] is true.
  final List<int> initialOpenIndexes;

  /// Accent color of the open items.
  final OhmyuiAccordionVariant variant;

  /// Size of the items.
  final OhmyuiAccordionSize size;

  /// Corner radius of the items.
  final OhmyuiAccordionRadius radius;

  /// Whether more items can be open together.
  final bool multiple;

  /// Called with the position of the item that the user opens or closes, and
  /// whether it is now open.
  final void Function(int index, bool isOpen)? onToggled;

  @override
  State<OhmyuiAccordion> createState() => _OhmyuiAccordionState();
}

class _OhmyuiAccordionState extends State<OhmyuiAccordion> {
  late Set<int> _openIndexes = widget.initialOpenIndexes
      .take(widget.multiple ? widget.initialOpenIndexes.length : 1)
      .toSet();
  final List<FocusNode> _focusNodes = <FocusNode>[];

  /// Open items. When [OhmyuiAccordion.multiple] turns off, the first of them
  /// stays open.
  Set<int> get _shownIndexes => widget.multiple || _openIndexes.length < 2
      ? _openIndexes
      : <int>{_openIndexes.reduce(math.min)};

  @override
  void initState() {
    super.initState();
    _updateFocusNodes();
  }

  @override
  void didUpdateWidget(OhmyuiAccordion oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateFocusNodes();
  }

  @override
  void dispose() {
    for (final FocusNode node in _focusNodes) {
      node.dispose();
    }
    super.dispose();
  }

  void _updateFocusNodes() {
    while (_focusNodes.length < widget.items.length) {
      _focusNodes.add(FocusNode());
    }
    while (_focusNodes.length > widget.items.length) {
      _focusNodes.removeLast().dispose();
    }
  }

  void _toggle(int index) {
    final Set<int> shown = _shownIndexes;
    final bool isOpen = !shown.contains(index);
    setState(() {
      _openIndexes = <int>{
        if (widget.multiple) ...shown.where((int other) => other != index),
        if (isOpen) index,
      };
    });
    widget.onToggled?.call(index, isOpen);
  }

  /// Moves the focus to the next title that is not disabled after the position
  /// [from], in the direction of [step].
  void _moveFocus(int from, int step) {
    final int count = widget.items.length;
    for (int distance = 1; distance <= count; distance++) {
      final int index = (from + step * distance) % count;
      if (widget.items[index].disabled) continue;
      FocusTraversalPolicy.defaultTraversalRequestFocusCallback(
        _focusNodes[index],
        alignmentPolicy: step > 0
            ? ScrollPositionAlignmentPolicy.keepVisibleAtEnd
            : ScrollPositionAlignmentPolicy.keepVisibleAtStart,
      );
      return;
    }
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _AccordionMetrics metrics = _metricsOf(widget.size);
    final Set<int> shown = _shownIndexes;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: OhmyuiTokens.spacing2_5,
      children: <Widget>[
        for (final (int index, OhmyuiAccordionItem item)
            in widget.items.indexed)
          FillWidth(
            child: _item(
              theme,
              metrics,
              index,
              item,
              isOpen: shown.contains(index),
            ),
          ),
      ],
    );
  }

  Widget _item(
    OhmyuiThemeData theme,
    _AccordionMetrics metrics,
    int index,
    OhmyuiAccordionItem item, {
    required bool isOpen,
  }) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final double radius = switch (widget.radius) {
      OhmyuiAccordionRadius.sm => 8,
      OhmyuiAccordionRadius.md => OhmyuiTokens.radiusLg,
      OhmyuiAccordionRadius.lg => 20,
    };
    return Opacity(
      opacity: item.disabled ? 0.45 : 1,
      child: TweenAnimationBuilder<_ItemLook>(
        tween: _ItemLookTween(_lookOf(theme, isOpen: isOpen)),
        duration: OhmyuiTokens.transitionDurationNormal,
        curve: OhmyuiTokens.transitionEasingEaseInOut,
        builder: (BuildContext context, _ItemLook look, Widget? panel) {
          return CustomPaint(
            painter: SurfacePainter(
              radius: radius,
              color: theme.isDark ? neutral.shade100 : neutral.shade0,
              borderColor: look.border,
              borderWidth: _borderWidth,
              shadows: <BoxShadow>[look.shadow],
            ),
            child: Padding(
              padding: const EdgeInsets.all(_borderWidth),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(radius - _borderWidth),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    FillWidth(
                      child: _header(
                        theme,
                        metrics,
                        index,
                        item,
                        look,
                        isOpen: isOpen,
                      ),
                    ),
                    panel!,
                  ],
                ),
              ),
            ),
          );
        },
        child: _panel(theme, metrics, item, isOpen: isOpen),
      ),
    );
  }

  Widget _header(
    OhmyuiThemeData theme,
    _AccordionMetrics metrics,
    int index,
    OhmyuiAccordionItem item,
    _ItemLook look, {
    required bool isOpen,
  }) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Color hoverBackground = theme.isDark
        ? neutral.shade200
        : neutral.shade50;
    return CallbackShortcuts(
      bindings: <ShortcutActivator, VoidCallback>{
        const SingleActivator(LogicalKeyboardKey.arrowDown): () =>
            _moveFocus(index, 1),
        const SingleActivator(LogicalKeyboardKey.arrowUp): () =>
            _moveFocus(index, -1),
        const SingleActivator(LogicalKeyboardKey.home): () => _moveFocus(-1, 1),
        const SingleActivator(LogicalKeyboardKey.end): () =>
            _moveFocus(widget.items.length, -1),
      },
      child: Pressable(
        label: item.badge == '' ? item.title : '${item.title} ${item.badge}',
        semantics: SemanticsProperties(button: true, expanded: isOpen),
        focusNode: _focusNodes[index],
        onPressed: item.disabled ? null : (Offset? position) => _toggle(index),
        builder: (BuildContext context, Set<WidgetState> states) {
          final bool isHovered =
              states.contains(WidgetState.hovered) && !isTouchPlatform;
          return CustomPaint(
            // The focus ring is inside the item.
            foregroundPainter: SurfacePainter(
              ringColor: states.contains(WidgetState.focused)
                  ? theme.colors.primary.focus
                  : null,
              ringOffset: -3,
            ),
            child: AnimatedContainer(
              duration: OhmyuiTokens.transitionDurationNormal,
              curve: OhmyuiTokens.transitionEasingEaseInOut,
              color: hoverBackground.withValues(alpha: isHovered ? 1 : 0),
              padding: EdgeInsets.symmetric(
                vertical: metrics.paddingY,
                horizontal: metrics.paddingX,
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                spacing: OhmyuiTokens.spacing4,
                children: <Widget>[
                  Flexible(
                    child: Text(
                      item.title,
                      style: TextStyle(
                        color: look.title,
                        fontFamily: theme.bodyFontFamily,
                        fontSize: metrics.fontSize,
                        fontWeight: OhmyuiTokens.fontWeightBold,
                        height: OhmyuiTokens.fontLineHeightSnug,
                        leadingDistribution: TextLeadingDistribution.even,
                        decoration: TextDecoration.none,
                      ),
                    ),
                  ),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    spacing: OhmyuiTokens.spacing4,
                    children: <Widget>[
                      if (item.badge != '')
                        OhmyuiBadge(
                          label: item.badge,
                          variant: item.badgeVariant,
                          size: OhmyuiBadgeSize.sm,
                        ),
                      _chevron(look, isOpen: isOpen),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _chevron(_ItemLook look, {required bool isOpen}) {
    return AnimatedRotation(
      turns: isOpen ? 0.5 : 0,
      duration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      child: DecoratedBox(
        decoration: ShapeDecoration(
          shape: const CircleBorder(),
          color: look.chevronBackground,
        ),
        child: SizedBox.square(
          dimension: OhmyuiTokens.spacing7,
          child: Center(
            child: Icon(
              OhmyuiIcons.chevronDown,
              size: OhmyuiTokens.iconSizeMd,
              color: look.chevron,
            ),
          ),
        ),
      ),
    );
  }

  /// Content of the item, which opens to its height. A closed one stays out of
  /// the reach of the keyboard and of screen readers.
  Widget _panel(
    OhmyuiThemeData theme,
    _AccordionMetrics metrics,
    OhmyuiAccordionItem item, {
    required bool isOpen,
  }) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Widget content = DecoratedBox(
      decoration: BoxDecoration(
        border: Border(
          top: BorderSide(
            color: theme.isDark ? neutral.shade200 : neutral.shade100,
          ),
        ),
      ),
      child: Padding(
        padding: EdgeInsets.fromLTRB(
          metrics.paddingX,
          metrics.bodyTop + OhmyuiTokens.borderWidthXs,
          metrics.paddingX,
          metrics.bodyBottom,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OhmyuiTokens.spacing3,
          children: <Widget>[
            if (item.body != '')
              Text(
                item.body,
                style: TextStyle(
                  color: theme.colors.textMuted,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: OhmyuiTokens.fontSizeMd,
                  height: OhmyuiTokens.fontLineHeightRelaxed,
                  leadingDistribution: TextLeadingDistribution.even,
                  decoration: TextDecoration.none,
                ),
              ),
            ?item.child,
          ],
        ),
      ),
    );
    return ClipRect(
      child: AnimatedAlign(
        alignment: AlignmentDirectional.topStart,
        heightFactor: isOpen ? 1 : 0,
        duration: reducesMotionOf(context)
            ? Duration.zero
            : OhmyuiTokens.transitionDurationSlow,
        curve: OhmyuiTokens.transitionEasingEaseInOut,
        child: TickerMode(
          enabled: isOpen,
          child: ExcludeFocus(
            excluding: !isOpen,
            child: ExcludeSemantics(
              excluding: !isOpen,
              // The texts of two open items stay apart for screen readers.
              child: Semantics(
                container: true,
                child: FillWidth(child: content),
              ),
            ),
          ),
        ),
      ),
    );
  }

  _ItemLook _lookOf(OhmyuiThemeData theme, {required bool isOpen}) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiNeutralColors neutral = colors.neutral;
    final Color chevronBackground = theme.isDark
        ? neutral.shade200
        : neutral.shade100;
    if (!isOpen) {
      return (
        border: theme.isDark ? neutral.shade300 : neutral.shade200,
        shadow: cssShadow(_shadowColor.withValues(alpha: 0.04), y: 2, blur: 8),
        title: colors.textDefault,
        chevronBackground: chevronBackground,
        chevron: colors.textMuted,
      );
    }
    final OhmyuiColorSet? color = switch (widget.variant) {
      OhmyuiAccordionVariant.primary => colors.primary,
      OhmyuiAccordionVariant.secondary => colors.secondary,
      OhmyuiAccordionVariant.tertiary => colors.tertiary,
      OhmyuiAccordionVariant.success => colors.success,
      OhmyuiAccordionVariant.warning => colors.warning,
      OhmyuiAccordionVariant.error => colors.error,
      OhmyuiAccordionVariant.info => colors.info,
      OhmyuiAccordionVariant.neutral => null,
    };
    if (color == null) {
      return (
        border: neutral.shade400,
        shadow: cssShadow(_shadowColor.withValues(alpha: 0.08), y: 8, blur: 24),
        title: colors.textDefault,
        chevronBackground: chevronBackground,
        chevron: colors.textMuted,
      );
    }
    return (
      border: color.strong,
      shadow: cssShadow(color.strong.withValues(alpha: 0.18), y: 8, blur: 24),
      title: color.strong,
      chevronBackground: color.strong,
      chevron: color.onStrong,
    );
  }
}

const double _borderWidth = 1.5;

/// Color of the shadows that have no color of a variant.
const Color _shadowColor = Color(0xFF0F172A);

/// Measures of an accordion.
typedef _AccordionMetrics = ({
  double fontSize,
  double paddingX,
  double paddingY,
  double bodyTop,
  double bodyBottom,
});

_AccordionMetrics _metricsOf(OhmyuiAccordionSize size) => switch (size) {
  OhmyuiAccordionSize.sm => (
    fontSize: OhmyuiTokens.fontSizeSm,
    paddingX: OhmyuiTokens.spacing4,
    paddingY: OhmyuiTokens.spacing3_5,
    bodyTop: OhmyuiTokens.spacing3,
    bodyBottom: OhmyuiTokens.spacing3_5,
  ),
  OhmyuiAccordionSize.md => (
    fontSize: OhmyuiTokens.fontSizeMd,
    paddingX: OhmyuiTokens.spacing5,
    paddingY: OhmyuiTokens.spacing4,
    bodyTop: OhmyuiTokens.spacing3_5,
    bodyBottom: OhmyuiTokens.spacing4,
  ),
  OhmyuiAccordionSize.lg => (
    fontSize: OhmyuiTokens.fontSizeLg,
    paddingX: OhmyuiTokens.spacing6,
    paddingY: OhmyuiTokens.spacing5,
    bodyTop: OhmyuiTokens.spacing4,
    bodyBottom: OhmyuiTokens.spacing5,
  ),
};

/// Colors and shadow of an item.
typedef _ItemLook = ({
  Color border,
  BoxShadow shadow,
  Color title,
  Color chevronBackground,
  Color chevron,
});

class _ItemLookTween extends Tween<_ItemLook> {
  _ItemLookTween(_ItemLook end) : super(end: end);

  @override
  _ItemLook lerp(double t) {
    final _ItemLook a = begin!;
    final _ItemLook b = end!;
    return (
      border: Color.lerp(a.border, b.border, t)!,
      shadow: BoxShadow.lerp(a.shadow, b.shadow, t)!,
      title: Color.lerp(a.title, b.title, t)!,
      chevronBackground: Color.lerp(
        a.chevronBackground,
        b.chevronBackground,
        t,
      )!,
      chevron: Color.lerp(a.chevron, b.chevron, t)!,
    );
  }
}
