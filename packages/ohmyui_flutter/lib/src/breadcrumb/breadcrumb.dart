// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file breadcrumb.dart
// @description OhmyuiBreadcrumb: the path of pages that leads to the current
// one, with icons, four separators, a collapsed middle part, three looks, eight
// colors and four sizes.

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../link/link.dart';
import '../link/open_link.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/neutral_set.dart';
import '../utils/pressable.dart';
import 'collapsed_pages.dart';

/// Color of an [OhmyuiBreadcrumb].
enum OhmyuiBreadcrumbVariant {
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

/// Size of the text of an [OhmyuiBreadcrumb].
enum OhmyuiBreadcrumbSize {
  /// 11 pixels.
  xs,

  /// 13 pixels.
  sm,

  /// 15 pixels.
  md,

  /// 17 pixels.
  lg,
}

/// Look of an [OhmyuiBreadcrumb].
enum OhmyuiBreadcrumbAppearance {
  /// Links on the page.
  plain,

  /// Links on a tinted bar, with an accent at the start.
  soft,

  /// Pages as chips, with the current one in the gradient of the color.
  pill,
}

/// Icon between two pages of an [OhmyuiBreadcrumb].
enum OhmyuiBreadcrumbSeparator {
  /// A chevron.
  chevron,

  /// A slash.
  slash,

  /// A dot.
  dot,

  /// An arrow.
  arrow,
}

/// Page of an [OhmyuiBreadcrumb].
@immutable
class OhmyuiBreadcrumbItem {
  /// Creates a page.
  const OhmyuiBreadcrumbItem({
    required this.label,
    this.icon,
    this.iconOnly = false,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.onPressed,
  });

  /// Name of the page.
  final String label;

  /// Icon before the label, usually an [Icon]. The breadcrumb gives it its size
  /// and its color.
  final Widget? icon;

  /// Whether only the icon shows. Screen readers still read the label.
  final bool iconOnly;

  /// Destination: a path of the application, or an address when [linkMode] is
  /// [OhmyuiLinkMode.external].
  final String href;

  /// Kind of link.
  final OhmyuiLinkMode linkMode;

  /// Called when the page is pressed, in place of opening [href]. A page with
  /// neither of them is a text.
  final VoidCallback? onPressed;
}

/// Path of pages that leads to the current one, which is the last.
///
/// `OhmyuiRouter` opens the pages with an address. With [maxItems] the middle
/// of a long path hides behind a button that shows it again. The path wraps on
/// a narrow screen.
///
/// ```dart
/// const OhmyuiBreadcrumb(
///   items: <OhmyuiBreadcrumbItem>[
///     OhmyuiBreadcrumbItem(label: 'Home', href: '/'),
///     OhmyuiBreadcrumbItem(label: 'Courses', href: '/courses'),
///     OhmyuiBreadcrumbItem(label: 'Algorithms'),
///   ],
/// )
/// ```
class OhmyuiBreadcrumb extends StatefulWidget {
  /// Creates a path.
  const OhmyuiBreadcrumb({
    super.key,
    required this.items,
    this.variant = OhmyuiBreadcrumbVariant.primary,
    this.size = OhmyuiBreadcrumbSize.md,
    this.appearance = OhmyuiBreadcrumbAppearance.plain,
    this.separator = OhmyuiBreadcrumbSeparator.chevron,
    this.maxItems = 0,
    this.itemsBeforeCollapse = 1,
    this.itemsAfterCollapse = 2,
    this.semanticLabel = '',
  });

  /// Pages, from the first to the current one.
  final List<OhmyuiBreadcrumbItem> items;

  /// Color of the links under the pointer, of the focus, of the bar and of the
  /// current chip.
  final OhmyuiBreadcrumbVariant variant;

  /// Size of the text.
  final OhmyuiBreadcrumbSize size;

  /// Look of the path.
  final OhmyuiBreadcrumbAppearance appearance;

  /// Icon between two pages.
  final OhmyuiBreadcrumbSeparator separator;

  /// Number of pages above which the middle of the path hides. With 0 it never
  /// does.
  final int maxItems;

  /// Number of pages before the hidden ones.
  final int itemsBeforeCollapse;

  /// Number of pages after the hidden ones, with the current one.
  final int itemsAfterCollapse;

  /// Name of the navigation that screen readers read. When empty, the one of
  /// the language. Set it where a page has more than one path.
  final String semanticLabel;

  @override
  State<OhmyuiBreadcrumb> createState() => _OhmyuiBreadcrumbState();
}

/// Colors and space of the pages in a look.
typedef _PageLook = ({
  Color text,
  Color activeText,
  Color? chip,
  Color activeChip,
  bool isUnderlined,
  double radius,
  EdgeInsets padding,
  double gap,
});

class _OhmyuiBreadcrumbState extends State<OhmyuiBreadcrumb> {
  /// Focus of the first page that was hidden.
  final FocusNode _revealedNode = FocusNode();
  bool _isExpanded = false;

  double get _fontSize => switch (widget.size) {
    OhmyuiBreadcrumbSize.xs => OhmyuiTokens.fontSizeXs,
    OhmyuiBreadcrumbSize.sm => OhmyuiTokens.fontSizeSm,
    OhmyuiBreadcrumbSize.md => OhmyuiTokens.fontSizeMd,
    OhmyuiBreadcrumbSize.lg => OhmyuiTokens.fontSizeLg,
  };

  /// What makes a path a new one.
  static List<(String, String)> _pathOf(OhmyuiBreadcrumb widget) =>
      <(String, String)>[
        for (final OhmyuiBreadcrumbItem item in widget.items)
          (item.label, item.href),
      ];

  @override
  void didUpdateWidget(OhmyuiBreadcrumb oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!listEquals(_pathOf(widget), _pathOf(oldWidget))) _isExpanded = false;
  }

  @override
  void dispose() {
    _revealedNode.dispose();
    super.dispose();
  }

  /// Shows the hidden pages and gives the focus to the first of them: the
  /// button goes away.
  void _expand() {
    setState(() => _isExpanded = true);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _revealedNode.requestFocus();
    });
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiBreadcrumbMessages texts = OhmyuiI18n.of(context).breadcrumb;
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final _PageLook look = _lookOf(theme, color);
    final List<OhmyuiBreadcrumbItem> items = widget.items;
    final CollapsedPages? collapsed = collapsedPages(
      items.length,
      maxItems: widget.maxItems,
      before: widget.itemsBeforeCollapse,
      after: widget.itemsAfterCollapse,
    );
    final CollapsedPages? hidden = _isExpanded ? null : collapsed;
    final int last = items.length - 1;

    final Widget path = Wrap(
      crossAxisAlignment: WrapCrossAlignment.center,
      runSpacing: 0.25 * _fontSize,
      children: <Widget>[
        for (final (int index, OhmyuiBreadcrumbItem item) in items.indexed)
          if (hidden == null || index < hidden.start || index >= hidden.end)
            _entry(
              theme,
              look,
              _page(
                theme,
                color,
                look,
                item,
                isCurrent: index == last,
                focusNode: index == collapsed?.start ? _revealedNode : null,
              ),
              isLast: index == last,
            )
          else if (index == hidden.start)
            _entry(
              theme,
              look,
              _more(color, look, texts.expand),
              isLast: hidden.end > last,
            ),
      ],
    );

    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.navigation,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      child: FillWidth(
        child: widget.appearance == OhmyuiBreadcrumbAppearance.soft
            ? _bar(theme, color, path)
            : path,
      ),
    );
  }

  /// The tinted bar of the soft look.
  Widget _bar(OhmyuiThemeData theme, OhmyuiColorSet color, Widget path) {
    const double accent = OhmyuiTokens.borderWidthMd;
    final double font = _fontSize;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: Color.lerp(
          theme.colors.surfaceDefault,
          theme.isDark ? color.dark : color.light,
          0.25,
        ),
        borderRadius: BorderRadius.circular(OhmyuiTokens.radiusMd),
        border: BorderDirectional(
          start: BorderSide(
            color: widget.variant == OhmyuiBreadcrumbVariant.neutral
                ? theme.colors.neutral.shade500
                : theme.isDark
                ? color.light
                : color.dark,
            width: accent,
          ),
        ),
      ),
      child: Padding(
        padding: EdgeInsetsDirectional.fromSTEB(
          0.85 * font + accent,
          0.4 * font,
          0.85 * font,
          0.4 * font,
        ),
        child: path,
      ),
    );
  }

  /// A page, or the button of the hidden ones, with the separator after it.
  Widget _entry(
    OhmyuiThemeData theme,
    _PageLook look,
    Widget page, {
    required bool isLast,
  }) {
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Flexible(child: page),
        if (!isLast)
          Padding(
            padding: EdgeInsets.symmetric(horizontal: look.gap),
            child: Icon(
              switch (widget.separator) {
                OhmyuiBreadcrumbSeparator.chevron =>
                  isLtr ? OhmyuiIcons.chevronRight : OhmyuiIcons.chevronLeft,
                OhmyuiBreadcrumbSeparator.slash => OhmyuiIcons.slash,
                OhmyuiBreadcrumbSeparator.dot => OhmyuiIcons.dot,
                OhmyuiBreadcrumbSeparator.arrow =>
                  isLtr ? OhmyuiIcons.arrowRight : OhmyuiIcons.arrowLeft,
              },
              size: _fontSize,
              color: theme.colors.neutral.shade400,
            ),
          ),
      ],
    );
  }

  Widget _page(
    OhmyuiThemeData theme,
    OhmyuiColorSet color,
    _PageLook look,
    OhmyuiBreadcrumbItem item, {
    required bool isCurrent,
    required FocusNode? focusNode,
  }) {
    if (isCurrent || (item.href == '' && item.onPressed == null)) {
      return Semantics(
        container: true,
        label: item.label,
        selected: isCurrent ? true : null,
        excludeSemantics: true,
        child: _content(
          theme,
          color,
          look,
          item,
          const <WidgetState>{},
          isCurrent: isCurrent,
        ),
      );
    }
    return Pressable(
      label: item.label,
      semantics: item.href == ''
          ? const SemanticsProperties(button: true)
          : SemanticsProperties(link: true, linkUrl: Uri.parse(item.href)),
      focusNode: focusNode,
      onPressed: (Offset? position) {
        if (item.onPressed case final VoidCallback onPressed) {
          onPressed();
        } else {
          openLink(context, item.href, item.linkMode);
        }
      },
      builder: (BuildContext context, Set<WidgetState> states) =>
          _content(theme, color, look, item, states, isCurrent: false),
    );
  }

  /// Icon and label of a page.
  Widget _content(
    OhmyuiThemeData theme,
    OhmyuiColorSet color,
    _PageLook look,
    OhmyuiBreadcrumbItem item,
    Set<WidgetState> states, {
    required bool isCurrent,
  }) {
    final double font = _fontSize;
    final bool isChip = widget.appearance == OhmyuiBreadcrumbAppearance.pill;
    return _Surface(
      look: look,
      states: states,
      focusColor: color.focus,
      currentColor: isCurrent && isChip ? color : null,
      padding: look.padding,
      builder: (BuildContext context, double t) {
        final Color text = !isCurrent
            ? Color.lerp(look.text, look.activeText, t)!
            : isChip
            ? color.text
            : theme.colors.textDefault;
        return Row(
          mainAxisSize: MainAxisSize.min,
          spacing: 0.4 * font,
          children: <Widget>[
            if (item.icon case final Widget icon)
              IconTheme.merge(
                data: IconThemeData(size: 1.1 * font, color: text),
                child: icon,
              ),
            if (item.icon == null || !item.iconOnly)
              Flexible(
                child: Text(
                  item.label,
                  maxLines: 1,
                  softWrap: false,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: text,
                    fontFamily: theme.bodyFontFamily,
                    fontSize: font,
                    fontWeight: isCurrent
                        ? OhmyuiTokens.fontWeightSemibold
                        : OhmyuiTokens.fontWeightMedium,
                    height: OhmyuiTokens.fontLineHeightSnug,
                    leadingDistribution: TextLeadingDistribution.even,
                    decoration: look.isUnderlined
                        ? TextDecoration.underline
                        : TextDecoration.none,
                    decorationColor: text.withValues(alpha: text.a * t),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }

  /// Button of the hidden pages.
  Widget _more(OhmyuiColorSet color, _PageLook look, String label) {
    final double font = _fontSize;
    return Pressable(
      label: label,
      onPressed: (Offset? position) => _expand(),
      builder: (BuildContext context, Set<WidgetState> states) => _Surface(
        look: look,
        states: states,
        focusColor: color.focus,
        hasActiveChip: true,
        padding: EdgeInsets.symmetric(horizontal: 0.35 * font),
        builder: (BuildContext context, double t) => Icon(
          OhmyuiIcons.ellipsis,
          size: 1.1 * font,
          color: Color.lerp(look.text, look.activeText, t),
        ),
      ),
    );
  }

  _PageLook _lookOf(OhmyuiThemeData theme, OhmyuiColorSet color) {
    final double font = _fontSize;
    final OhmyuiColors colors = theme.colors;
    final OhmyuiNeutralColors neutral = colors.neutral;
    final bool isSoft = widget.appearance == OhmyuiBreadcrumbAppearance.soft;
    if (widget.appearance == OhmyuiBreadcrumbAppearance.pill) {
      return (
        text: colors.textSubtle,
        activeText: colors.textDefault,
        chip: theme.isDark ? neutral.shade200 : neutral.shade100,
        activeChip: theme.isDark ? neutral.shade300 : neutral.shade200,
        isUnderlined: false,
        radius: OhmyuiTokens.radiusFull,
        padding: EdgeInsets.symmetric(
          vertical: 0.2 * font,
          horizontal: 0.8 * font,
        ),
        gap: 0.25 * font,
      );
    }
    return (
      text: isSoft ? color.text : colors.textSubtle,
      activeText: color.strong,
      chip: null,
      activeChip: isSoft
          ? (theme.isDark ? color.dark : color.light).withValues(alpha: 0.25)
          : theme.isDark
          ? neutral.shade200
          : neutral.shade100,
      isUnderlined: true,
      radius: OhmyuiTokens.radiusSm,
      padding: EdgeInsets.symmetric(horizontal: 0.25 * font),
      gap: 0.3 * font,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiBreadcrumbVariant.primary => colors.primary,
    OhmyuiBreadcrumbVariant.secondary => colors.secondary,
    OhmyuiBreadcrumbVariant.tertiary => colors.tertiary,
    OhmyuiBreadcrumbVariant.success => colors.success,
    OhmyuiBreadcrumbVariant.warning => colors.warning,
    OhmyuiBreadcrumbVariant.error => colors.error,
    OhmyuiBreadcrumbVariant.info => colors.info,
    OhmyuiBreadcrumbVariant.neutral => neutralSetOf(colors),
  };
}

/// Box of a page, whose colors change with a transition.
class _Surface extends StatelessWidget {
  const _Surface({
    required this.look,
    required this.states,
    required this.focusColor,
    this.currentColor,
    this.hasActiveChip = false,
    required this.padding,
    required this.builder,
  });

  final _PageLook look;
  final Set<WidgetState> states;
  final Color focusColor;

  /// Colors of the current page when it is a chip.
  final OhmyuiColorSet? currentColor;

  /// Whether there is a chip under the pointer also in the looks without it.
  final bool hasActiveChip;
  final EdgeInsets padding;

  /// Builds the content. `t` goes from 0 to 1 when the page is hovered or
  /// pressed.
  final Widget Function(BuildContext context, double t) builder;

  @override
  Widget build(BuildContext context) {
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    final Color activeChip = look.activeChip;
    final Color? chip =
        look.chip ?? (hasActiveChip ? activeChip.withValues(alpha: 0) : null);
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(end: isActive ? 1 : 0),
      duration: OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      builder: (BuildContext context, double t, Widget? child) => CustomPaint(
        painter: SurfacePainter(
          radius: look.radius,
          color: chip == null ? null : Color.lerp(chip, activeChip, t),
          gradient: switch (currentColor) {
            final OhmyuiColorSet color => DiagonalGradient(
              color.light,
              color.dark,
            ),
            null => null,
          },
          shadows: <BoxShadow>[
            if (currentColor case final OhmyuiColorSet color)
              cssShadow(color.shadow, y: 2, blur: 8),
          ],
          ringColor: states.contains(WidgetState.focused) ? focusColor : null,
          ringOffset: 0,
        ),
        child: ConstrainedBox(
          constraints: const BoxConstraints(
            minWidth: OhmyuiTokens.controlTargetMin,
            minHeight: OhmyuiTokens.controlTargetMin,
          ),
          child: Padding(
            padding: padding,
            child: Align(
              widthFactor: 1,
              heightFactor: 1,
              child: builder(context, t),
            ),
          ),
        ),
      ),
    );
  }
}
