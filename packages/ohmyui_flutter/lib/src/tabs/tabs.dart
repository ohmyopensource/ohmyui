// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tabs.dart
// @description OhmyuiTabs: a list of tabs in four styles, seven color variants
// and three sizes, horizontal or vertical, with an icon and a badge.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/even_row.dart';
import '../utils/fill_width.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Color of the active tab of an [OhmyuiTabs].
enum OhmyuiTabVariant {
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
}

/// Size of an [OhmyuiTabs].
enum OhmyuiTabSize {
  /// Small text.
  sm,

  /// Medium text.
  md,

  /// Large text.
  lg,
}

/// Look of an [OhmyuiTabs].
enum OhmyuiTabStyle {
  /// Line under the active tab.
  line,

  /// Filled tab on a gray background.
  pill,

  /// Tabs with a border, the active one joined to what is below.
  card,

  /// Line that grows under the active tab.
  underline,
}

/// Tab of an [OhmyuiTabs].
@immutable
class OhmyuiTab {
  /// Creates a tab.
  const OhmyuiTab({
    required this.id,
    required this.label,
    this.icon,
    this.badge = '',
    this.disabled = false,
  });

  /// Id of the tab, passed to [OhmyuiTabs.onChanged].
  final String id;

  /// Text of the tab.
  final String label;

  /// Icon before the label, usually an [Icon]. The tab gives it its size and
  /// its color.
  final Widget? icon;

  /// Text of the badge after the label, such as a number.
  final String badge;

  /// Whether the tab cannot be chosen.
  final bool disabled;
}

/// List of tabs to switch between views.
///
/// The application keeps the active tab and shows its view. Tabs that do not
/// fit scroll, with the active one in view. With the keyboard, the arrow keys
/// move to another tab and choose it.
///
/// ```dart
/// OhmyuiTabs(
///   tabs: const <OhmyuiTab>[
///     OhmyuiTab(id: 'exams', label: 'Exams', badge: '3'),
///     OhmyuiTab(id: 'news', label: 'News'),
///   ],
///   activeTab: _tab,
///   onChanged: (String id) => setState(() => _tab = id),
/// )
/// ```
class OhmyuiTabs extends StatefulWidget {
  /// Creates a list of tabs.
  const OhmyuiTabs({
    super.key,
    required this.tabs,
    required this.activeTab,
    this.tabStyle = OhmyuiTabStyle.line,
    this.variant = OhmyuiTabVariant.primary,
    this.size = OhmyuiTabSize.md,
    this.fullWidth = false,
    this.vertical = false,
    this.semanticLabel = '',
    required this.onChanged,
  });

  /// Tabs to show, each with its own id.
  final List<OhmyuiTab> tabs;

  /// Id of the active tab.
  final String activeTab;

  /// Look of the tabs.
  final OhmyuiTabStyle tabStyle;

  /// Color of the active tab.
  final OhmyuiTabVariant variant;

  /// Size of the tabs.
  final OhmyuiTabSize size;

  /// Whether the tabs share the width of the container.
  final bool fullWidth;

  /// Whether the tabs are one below the other.
  final bool vertical;

  /// Name of the list that screen readers read. When empty, the one of the
  /// language.
  final String semanticLabel;

  /// Called with the id of the tab that the user chooses. When null, the tabs
  /// do not respond.
  final ValueChanged<String>? onChanged;

  @override
  State<OhmyuiTabs> createState() => _OhmyuiTabsState();
}

class _OhmyuiTabsState extends State<OhmyuiTabs> {
  final ScrollController _scroll = ScrollController();
  final Map<String, FocusNode> _focusNodes = <String, FocusNode>{};

  @override
  void initState() {
    super.initState();
    _updateFocusNodes();
    _revealActiveTab(animated: false);
  }

  @override
  void didUpdateWidget(OhmyuiTabs oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateFocusNodes();
    if (widget.activeTab != oldWidget.activeTab) {
      _revealActiveTab(animated: true);
    }
  }

  @override
  void dispose() {
    for (final FocusNode node in _focusNodes.values) {
      node.dispose();
    }
    _scroll.dispose();
    super.dispose();
  }

  bool _isEnabled(OhmyuiTab tab) => !tab.disabled && widget.onChanged != null;

  /// Keeps one focus for each tab. The Tab key reaches only the active one, or
  /// the first one when none is active: the arrow keys reach the others.
  void _updateFocusNodes() {
    final Map<String, FocusNode> old = Map<String, FocusNode>.of(_focusNodes);
    _focusNodes.clear();
    final Iterable<OhmyuiTab> enabled = widget.tabs.where(_isEnabled);
    final bool hasActive = enabled.any(
      (OhmyuiTab tab) => tab.id == widget.activeTab,
    );
    for (final OhmyuiTab tab in widget.tabs) {
      final bool isStop = hasActive
          ? tab.id == widget.activeTab
          : tab == enabled.firstOrNull;
      _focusNodes[tab.id] = (old.remove(tab.id) ?? FocusNode())
        ..skipTraversal = !isStop;
    }
    for (final FocusNode node in old.values) {
      node.dispose();
    }
  }

  void _select(OhmyuiTab tab) {
    if (tab.id != widget.activeTab) widget.onChanged!(tab.id);
  }

  /// Moves the focus to the next tab in a direction, and chooses it.
  void _step(int direction) {
    final int count = widget.tabs.length;
    final int from = widget.tabs.indexWhere(
      (OhmyuiTab tab) => _focusNodes[tab.id]!.hasFocus,
    );
    for (int step = 1; step <= count; step++) {
      if (_goTo((from + direction * step) % count)) return;
    }
  }

  /// Moves the focus to a tab and chooses it, unless it is disabled.
  bool _goTo(int index) {
    final OhmyuiTab tab = widget.tabs[index];
    if (!_isEnabled(tab)) return false;
    _focusNodes[tab.id]!.requestFocus();
    _select(tab);
    return true;
  }

  void _goToFirst() {
    for (int index = 0; index < widget.tabs.length; index++) {
      if (_goTo(index)) return;
    }
  }

  void _goToLast() {
    for (int index = widget.tabs.length - 1; index >= 0; index--) {
      if (_goTo(index)) return;
    }
  }

  /// Scrolls the tabs, and not the page around them, to the active tab.
  void _revealActiveTab({required bool animated}) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final RenderObject? tab = _focusNodes[widget.activeTab]?.context
          ?.findRenderObject();
      if (!mounted || !_scroll.hasClients || tab == null) return;
      _scroll.position.ensureVisible(
        tab,
        alignment: 0.5,
        duration: animated && !reducesMotionOf(context)
            ? OhmyuiTokens.transitionDurationNormal
            : Duration.zero,
        curve: OhmyuiTokens.transitionEasingEaseInOut,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    if (widget.tabs.isEmpty) return const SizedBox.shrink();
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final _TabMetrics metrics = _metricsOf(context);

    return CallbackShortcuts(
      bindings: <ShortcutActivator, VoidCallback>{
        if (widget.vertical) ...<ShortcutActivator, VoidCallback>{
          const SingleActivator(LogicalKeyboardKey.arrowDown): () => _step(1),
          const SingleActivator(LogicalKeyboardKey.arrowUp): () => _step(-1),
        } else ...<ShortcutActivator, VoidCallback>{
          const SingleActivator(LogicalKeyboardKey.arrowRight): () =>
              _step(isLtr ? 1 : -1),
          const SingleActivator(LogicalKeyboardKey.arrowLeft): () =>
              _step(isLtr ? -1 : 1),
        },
        const SingleActivator(LogicalKeyboardKey.home): _goToFirst,
        const SingleActivator(LogicalKeyboardKey.end): _goToLast,
      },
      child: Stack(
        fit: StackFit.passthrough,
        children: <Widget>[
          _track(OhmyuiTheme.of(context), metrics),
          if (widget.vertical) _column(metrics) else _row(metrics),
        ],
      ),
    );
  }

  Widget _list(Widget tabs) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.tabBar,
      label: widget.semanticLabel != ''
          ? widget.semanticLabel
          : OhmyuiI18n.of(context).tabs.label,
      child: tabs,
    );
  }

  Widget _column(_TabMetrics metrics) {
    final bool isPill = widget.tabStyle == OhmyuiTabStyle.pill;
    return FillWidth(
      child: Padding(
        padding: EdgeInsets.all(isPill ? _pillPadding + _borderWidth : 0),
        child: IntrinsicWidth(
          child: _list(
            Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: _gap,
              children: <Widget>[
                for (final OhmyuiTab tab in widget.tabs) _tab(tab, metrics),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _row(_TabMetrics metrics) {
    final bool isPill = widget.tabStyle == OhmyuiTabStyle.pill;
    final List<Widget> tabs = <Widget>[
      for (final OhmyuiTab tab in widget.tabs) _tab(tab, metrics),
    ];
    Widget scrollable(Widget child) {
      final Widget scrollable = ScrollConfiguration(
        behavior: ScrollConfiguration.of(context).copyWith(scrollbars: false),
        child: SingleChildScrollView(
          controller: _scroll,
          scrollDirection: Axis.horizontal,
          padding: EdgeInsets.symmetric(horizontal: isPill ? _pillPadding : 0),
          child: _list(child),
        ),
      );
      if (!isPill) return scrollable;
      return Padding(
        padding: const EdgeInsets.symmetric(horizontal: _borderWidth),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(
            OhmyuiTokens.radiusLg - _borderWidth,
          ),
          child: scrollable,
        ),
      );
    }

    if (!widget.fullWidth) {
      return Align(
        alignment: AlignmentDirectional.centerStart,
        heightFactor: 1,
        child: scrollable(
          Row(mainAxisSize: MainAxisSize.min, spacing: _gap, children: tabs),
        ),
      );
    }
    return LayoutBuilder(
      builder: (BuildContext context, BoxConstraints constraints) {
        final double width = constraints.hasBoundedWidth
            ? constraints.maxWidth -
                  (isPill ? 2 * (_pillPadding + _borderWidth) : 0)
            : 0;
        return scrollable(
          ConstrainedBox(
            constraints: BoxConstraints(minWidth: math.max(0, width)),
            child: EvenRow(spacing: _gap, children: tabs),
          ),
        );
      },
    );
  }

  /// Space between two tabs.
  double get _gap => switch (widget.tabStyle) {
    OhmyuiTabStyle.line || OhmyuiTabStyle.underline => 0,
    OhmyuiTabStyle.pill => OhmyuiTokens.spacing0_5,
    OhmyuiTabStyle.card => OhmyuiTokens.spacing1,
  };

  Widget _tab(OhmyuiTab tab, _TabMetrics metrics) {
    final bool isActive = tab.id == widget.activeTab;
    return Pressable(
      key: ValueKey<String>(tab.id),
      label: tab.badge == '' ? tab.label : '${tab.label} ${tab.badge}',
      semantics: SemanticsProperties(
        role: SemanticsRole.tab,
        selected: isActive,
      ),
      // The tab has its own space for the fingers.
      enlarged: false,
      focusNode: _focusNodes[tab.id],
      onPressed: _isEnabled(tab) ? (Offset? position) => _select(tab) : null,
      builder: (BuildContext context, Set<WidgetState> states) {
        final OhmyuiThemeData theme = OhmyuiTheme.of(context);
        return Opacity(
          opacity: states.contains(WidgetState.disabled) ? 0.4 : 1,
          child: Padding(
            padding: metrics.space,
            child: TweenAnimationBuilder<_TabLook>(
              tween: _TabLookTween(
                _lookOf(
                  theme,
                  isActive: isActive,
                  isHovered: states.contains(WidgetState.hovered),
                ),
              ),
              duration: OhmyuiTokens.transitionDurationFast,
              curve: OhmyuiTokens.transitionEasingEaseInOut,
              builder: (BuildContext context, _TabLook look, Widget? child) {
                return _box(
                  theme,
                  tab,
                  metrics,
                  look,
                  isActive: isActive,
                  isFocused: states.contains(WidgetState.focused),
                );
              },
            ),
          ),
        );
      },
    );
  }

  Widget _box(
    OhmyuiThemeData theme,
    OhmyuiTab tab,
    _TabMetrics metrics,
    _TabLook look, {
    required bool isActive,
    required bool isFocused,
  }) {
    final OhmyuiTabStyle style = widget.tabStyle;
    final bool isPill = style == OhmyuiTabStyle.pill;
    final bool isCard = style == OhmyuiTabStyle.card;
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final double font = metrics.fontSize;

    final Widget content = Row(
      mainAxisSize: MainAxisSize.min,
      spacing: 0.45 * font,
      children: <Widget>[
        ?tab.icon,
        Flexible(
          child: Text(
            tab.label,
            maxLines: 1,
            softWrap: false,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              color: look.text,
              fontFamily: theme.bodyFontFamily,
              fontSize: font,
              fontWeight: !isActive
                  ? OhmyuiTokens.fontWeightMedium
                  : style == OhmyuiTabStyle.underline
                  ? OhmyuiTokens.fontWeightBold
                  : OhmyuiTokens.fontWeightSemibold,
              height: OhmyuiTokens.fontLineHeightNone,
              leadingDistribution: TextLeadingDistribution.even,
              decoration: TextDecoration.none,
            ),
          ),
        ),
        if (tab.badge != '') _badge(theme, tab.badge, 0.7 * font, look),
      ],
    );

    return CustomPaint(
      painter: isPill
          ? SurfacePainter(
              radius: OhmyuiTokens.radiusMd,
              color: look.background,
              gradient: isActive
                  ? DiagonalGradient(color.light, color.dark)
                  : null,
              shadows: <BoxShadow>[
                if (isActive) cssShadow(color.shadow, y: 2, blur: 8),
              ],
            )
          : null,
      // The focus ring is inside the tab.
      foregroundPainter: SurfacePainter(
        radius: isPill || isCard
            ? OhmyuiTokens.radiusMd
            : OhmyuiTokens.radiusSm,
        ringColor: isFocused ? theme.colors.primary.focus : null,
        ringWidth: OhmyuiTokens.borderWidthSm,
        ringOffset: -OhmyuiTokens.borderWidthSm,
      ),
      child: DecoratedBox(
        decoration: isCard
            ? _cardOf(theme, look, isActive: isActive)
            : const BoxDecoration(),
        child: Stack(
          fit: StackFit.passthrough,
          children: <Widget>[
            Container(
              height: metrics.height,
              constraints: BoxConstraints(minWidth: touchTargetSize),
              padding: EdgeInsets.symmetric(horizontal: metrics.paddingX),
              child: Align(
                alignment:
                    widget.vertical && (isPill || style == OhmyuiTabStyle.line)
                    ? AlignmentDirectional.centerStart
                    : Alignment.center,
                widthFactor: 1,
                child: IconTheme.merge(
                  data: IconThemeData(color: look.text, size: metrics.iconSize),
                  child: content,
                ),
              ),
            ),
            if (!isPill && !isCard) _mark(look),
          ],
        ),
      ),
    );
  }

  /// Background and border of a card. In a row the active card has no line below
  /// it, as part of what follows.
  BoxDecoration _cardOf(
    OhmyuiThemeData theme,
    _TabLook look, {
    required bool isActive,
  }) {
    const Radius corner = Radius.circular(OhmyuiTokens.radiusMd);
    final BorderSide side = BorderSide(
      color: _cardBorderOf(theme),
      width: _borderWidth,
    );
    return BoxDecoration(
      color: look.background,
      border: Border(
        top: side,
        left: side,
        right: side,
        bottom: isActive && !widget.vertical ? BorderSide.none : side,
      ),
      borderRadius: widget.vertical
          ? const BorderRadius.all(corner)
          : const BorderRadius.vertical(top: corner),
    );
  }

  /// Line that marks the active tab, on the one that the tabs sit on.
  Widget _mark(_TabLook look) {
    const Radius round = Radius.circular(OhmyuiTokens.borderWidthSm);
    if (widget.vertical && widget.tabStyle == OhmyuiTabStyle.line) {
      return PositionedDirectional(
        start: 0,
        top: 0,
        bottom: 0,
        width: OhmyuiTokens.borderWidthSm,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: look.mark,
            borderRadius: const BorderRadiusDirectional.horizontal(end: round),
          ),
        ),
      );
    }
    return Positioned(
      left: 0,
      right: 0,
      bottom: 0,
      height: OhmyuiTokens.borderWidthSm,
      child: FractionallySizedBox(
        widthFactor: 1 - 2 * look.markInset,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: look.mark,
            borderRadius: const BorderRadius.vertical(top: round),
          ),
        ),
      ),
    );
  }

  Widget _badge(
    OhmyuiThemeData theme,
    String text,
    double fontSize,
    _TabLook look,
  ) {
    final double size = MediaQuery.textScalerOf(context).scale(fontSize) * 1.4;
    return Container(
      height: size,
      constraints: BoxConstraints(minWidth: 1.5 * size),
      padding: EdgeInsets.symmetric(horizontal: size / 4),
      decoration: BoxDecoration(
        color: look.badge,
        borderRadius: BorderRadius.circular(size / 2),
      ),
      child: Center(
        widthFactor: 1,
        child: Text(
          text,
          maxLines: 1,
          style: TextStyle(
            color: look.badgeText,
            fontFamily: theme.bodyFontFamily,
            fontSize: fontSize,
            fontWeight: OhmyuiTokens.fontWeightBold,
            height: OhmyuiTokens.fontLineHeightNone,
            leadingDistribution: TextLeadingDistribution.even,
            decoration: TextDecoration.none,
          ),
        ),
      ),
    );
  }

  /// Measures of the tabs, which are all as high as the highest one.
  _TabMetrics _metricsOf(BuildContext context) {
    final (
      double font,
      double icon,
      double paddingY,
      double paddingX,
    ) = switch (widget.size) {
      OhmyuiTabSize.sm => (
        OhmyuiTokens.fontSizeSm,
        OhmyuiTokens.iconSizeSm,
        0.45,
        0.85,
      ),
      OhmyuiTabSize.md => (
        OhmyuiTokens.fontSizeMd,
        OhmyuiTokens.iconSizeMd,
        0.6,
        1.1,
      ),
      OhmyuiTabSize.lg => (
        OhmyuiTokens.fontSizeLg,
        OhmyuiTokens.iconSizeLg,
        0.75,
        1.4,
      ),
    };
    final double text = MediaQuery.textScalerOf(context).scale(font);
    final bool hasIcon = widget.tabs.any((OhmyuiTab tab) => tab.icon != null);
    final double height =
        math.max(text, hasIcon ? icon : 0) +
        2 * paddingY * font +
        (widget.tabStyle == OhmyuiTabStyle.card ? _borderWidth : 0);

    // On a phone the tabs take the touch area of the platform: a column has
    // higher tabs, a row an empty space around them.
    const double frame = _pillPadding + _borderWidth;
    final bool isPill = widget.tabStyle == OhmyuiTabStyle.pill;
    final double missing = math.max(
      0,
      touchTargetSize - height - (isPill && !widget.vertical ? 2 * frame : 0),
    );
    return (
      fontSize: font,
      iconSize: icon,
      paddingX: paddingX * font,
      height: widget.vertical ? height + missing : height,
      space: widget.vertical
          ? EdgeInsets.zero
          : isPill
          ? EdgeInsets.symmetric(vertical: frame + missing / 2)
          : EdgeInsets.only(top: missing),
      frameInset: isPill && !widget.vertical ? missing / 2 : 0,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiTabVariant.primary => colors.primary,
    OhmyuiTabVariant.secondary => colors.secondary,
    OhmyuiTabVariant.tertiary => colors.tertiary,
    OhmyuiTabVariant.success => colors.success,
    OhmyuiTabVariant.warning => colors.warning,
    OhmyuiTabVariant.error => colors.error,
    OhmyuiTabVariant.info => colors.info,
  };

  Color _cardBorderOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade500
      : theme.colors.neutral.shade200;

  /// What is behind the tabs: the background of the pills, or the line that the
  /// other tabs sit on.
  Widget _track(OhmyuiThemeData theme, _TabMetrics metrics) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    if (widget.tabStyle == OhmyuiTabStyle.pill) {
      return Positioned.fill(
        top: metrics.frameInset,
        bottom: metrics.frameInset,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: theme.isDark ? neutral.shade200 : neutral.shade100,
            border: Border.all(
              color: theme.isDark ? neutral.shade500 : neutral.shade200,
              width: _borderWidth,
            ),
            borderRadius: BorderRadius.circular(OhmyuiTokens.radiusLg),
          ),
        ),
      );
    }
    final bool isLine = widget.tabStyle == OhmyuiTabStyle.line;
    final bool isCard = widget.tabStyle == OhmyuiTabStyle.card;
    final Widget line = ColoredBox(
      color: isCard ? _cardBorderOf(theme) : neutral.shade200,
    );
    if (widget.vertical) {
      return PositionedDirectional(
        start: 0,
        top: 0,
        bottom: 0,
        width: isLine ? OhmyuiTokens.borderWidthSm : 0,
        child: line,
      );
    }
    return Positioned(
      left: 0,
      right: 0,
      bottom: 0,
      height: isLine
          ? OhmyuiTokens.borderWidthSm
          : isCard
          ? _borderWidth
          : OhmyuiTokens.borderWidthXs,
      child: line,
    );
  }

  _TabLook _lookOf(
    OhmyuiThemeData theme, {
    required bool isActive,
    required bool isHovered,
  }) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final OhmyuiTabStyle style = widget.tabStyle;
    final Color cardBackground = theme.isDark
        ? neutral.shade300
        : neutral.shade0;
    final bool isUnderline = style == OhmyuiTabStyle.underline;
    final bool hasMark = style == OhmyuiTabStyle.line || isUnderline;
    final bool isPill = style == OhmyuiTabStyle.pill;

    final Color clear = neutral.shade200.withValues(alpha: 0);
    return (
      text: isActive
          ? isPill
                ? color.text
                : color.strong
          : isHovered
          ? style == OhmyuiTabStyle.line
                ? neutral.shade700
                : neutral.shade600
          : isUnderline
          ? theme.colors.textSubtle
          : neutral.shade500,
      background: switch (style) {
        OhmyuiTabStyle.line || OhmyuiTabStyle.underline => clear,
        OhmyuiTabStyle.pill =>
          isHovered && !isActive ? neutral.shade200 : clear,
        OhmyuiTabStyle.card =>
          isActive || isHovered
              ? cardBackground
              : theme.isDark
              ? neutral.shade200
              : neutral.shade100,
      },
      badge: !isActive || isUnderline
          ? neutral.shade200
          : isPill
          ? const Color.fromRGBO(255, 255, 255, 0.3)
          : color.strong,
      badgeText: !isActive || isUnderline
          ? neutral.shade500
          : isPill
          ? color.text
          : color.onStrong,
      mark: color.strong.withValues(
        alpha: isActive && hasMark ? color.strong.a : 0,
      ),
      markInset: isUnderline && !isActive && !reducesMotionOf(context)
          ? 0.15
          : 0,
    );
  }
}

/// Width of the border of the pills and of the cards.
const double _borderWidth = 1.5;

/// Space around the pills.
const double _pillPadding = OhmyuiTokens.spacing1;

/// Measures of the tabs: [height] is the one of the box that is drawn, [space]
/// the one around it that responds to the fingers too.
typedef _TabMetrics = ({
  double fontSize,
  double iconSize,
  double paddingX,
  double height,
  EdgeInsets space,
  double frameInset,
});

/// Colors of a tab, and the line that marks the active one: [markInset] is the
/// part of the width left empty at each of its ends.
typedef _TabLook = ({
  Color text,
  Color background,
  Color badge,
  Color badgeText,
  Color mark,
  double markInset,
});

class _TabLookTween extends Tween<_TabLook> {
  _TabLookTween(_TabLook end) : super(end: end);

  @override
  _TabLook lerp(double t) {
    final _TabLook a = begin!;
    final _TabLook b = end!;
    return (
      text: Color.lerp(a.text, b.text, t)!,
      background: Color.lerp(a.background, b.background, t)!,
      badge: Color.lerp(a.badge, b.badge, t)!,
      badgeText: Color.lerp(a.badgeText, b.badgeText, t)!,
      mark: Color.lerp(a.mark, b.mark, t)!,
      markInset: a.markInset + (b.markInset - a.markInset) * t,
    );
  }
}
