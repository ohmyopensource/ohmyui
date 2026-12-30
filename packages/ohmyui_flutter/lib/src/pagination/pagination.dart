// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file pagination.dart
// @description OhmyuiPagination: navigation between the pages of a list, with
// the number of items per page, a field to go to a page and the range of the
// items, in seven color variants, three emphases and four sizes.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'page_size_select.dart';
import 'pages.dart';

/// Color of the current page of an [OhmyuiPagination].
enum OhmyuiPaginationVariant {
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

/// Size of an [OhmyuiPagination].
enum OhmyuiPaginationSize {
  /// Extra small.
  xs,

  /// Small.
  sm,

  /// Medium.
  md,

  /// Large.
  lg,
}

/// Emphasis of the current page of an [OhmyuiPagination].
enum OhmyuiPaginationEmphasis {
  /// Filled button with a shadow.
  filled,

  /// Tinted button.
  soft,

  /// Colored text only.
  minimal,
}

/// Navigation between the pages of a list.
///
/// The application keeps the current page and the number of items per page. On a
/// screen up to 480 pixels wide, as a phone, there are only the arrows and the
/// current page; up to 768 pixels the range of the items is hidden.
///
/// ```dart
/// OhmyuiPagination(
///   totalItems: 237,
///   currentPage: _page,
///   pageSize: _pageSize,
///   onPageChanged: (int page) => setState(() => _page = page),
///   onPageSizeChanged: (int size) => setState(() => _pageSize = size),
/// )
/// ```
class OhmyuiPagination extends StatefulWidget {
  /// Creates a pagination.
  const OhmyuiPagination({
    super.key,
    required this.totalItems,
    this.pageSize = 10,
    this.currentPage = 1,
    this.pageSizeOptions = const <int>[10, 25, 50, 100],
    this.maxVisiblePages = 5,
    this.showPageSizeSelector = true,
    this.showInfo = true,
    this.showFirstLast = true,
    this.showFirstLastOnMobile = false,
    this.showJumpToPage = false,
    this.disabled = false,
    this.variant = OhmyuiPaginationVariant.primary,
    this.size = OhmyuiPaginationSize.md,
    this.emphasis = OhmyuiPaginationEmphasis.filled,
    this.semanticLabel = '',
    required this.onPageChanged,
    this.onPageSizeChanged,
  }) : assert(pageSize > 0, 'A page has at least one item.');

  /// Number of items of the list.
  final int totalItems;

  /// Number of items per page.
  final int pageSize;

  /// Current page, starting from 1.
  final int currentPage;

  /// Numbers of items per page to choose from.
  final List<int> pageSizeOptions;

  /// Highest number of page buttons, the first and the last page included.
  /// Ellipses take the place of the other pages.
  final int maxVisiblePages;

  /// Whether the user can choose the number of items per page.
  final bool showPageSizeSelector;

  /// Whether the range of the items is shown.
  final bool showInfo;

  /// Whether there are the buttons of the first and of the last page.
  final bool showFirstLast;

  /// Whether the buttons of the first and of the last page are also on a screen
  /// up to 480 pixels wide.
  final bool showFirstLastOnMobile;

  /// Whether there is a field to write the page to go to.
  final bool showJumpToPage;

  /// Whether the pagination is disabled. It is also disabled when
  /// [onPageChanged] is null.
  final bool disabled;

  /// Color of the current page.
  final OhmyuiPaginationVariant variant;

  /// Size of the pagination.
  final OhmyuiPaginationSize size;

  /// Emphasis of the current page.
  final OhmyuiPaginationEmphasis emphasis;

  /// Name of the navigation that screen readers read. When empty, the one of
  /// the language.
  final String semanticLabel;

  /// Called with the page to show: the one that the user chooses, 1 after a
  /// change of the items per page, or the last page when [currentPage] is past
  /// it.
  final ValueChanged<int>? onPageChanged;

  /// Called with the number of items per page that the user chooses.
  final ValueChanged<int>? onPageSizeChanged;

  @override
  State<OhmyuiPagination> createState() => _OhmyuiPaginationState();
}

class _OhmyuiPaginationState extends State<OhmyuiPagination> {
  int get _totalPages => pageCount(widget.totalItems, widget.pageSize);

  bool get _disabled => widget.disabled || widget.onPageChanged == null;

  @override
  void initState() {
    super.initState();
    _leaveMissingPage();
  }

  @override
  void didUpdateWidget(OhmyuiPagination oldWidget) {
    super.didUpdateWidget(oldWidget);
    _leaveMissingPage();
  }

  /// Goes to the last page when the current one is past it, after the frame:
  /// the application is still building.
  void _leaveMissingPage() {
    if (widget.currentPage <= _totalPages) return;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _goTo(_totalPages);
    });
  }

  void _goTo(int page) {
    if (_disabled) return;
    final int existing = page.clamp(1, _totalPages);
    if (existing != widget.currentPage) widget.onPageChanged!(existing);
  }

  void _changePageSize(int pageSize) {
    widget.onPageSizeChanged?.call(pageSize);
    widget.onPageChanged!(1);
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiPaginationMessages texts = OhmyuiI18n.of(context).pagination;
    final double screenWidth = MediaQuery.sizeOf(context).width;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.navigation,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      child: screenWidth <= 480
          ? _compact(texts)
          : _full(texts, isNarrow: screenWidth <= 768),
    );
  }

  /// Arrows around the current page, for a phone.
  Widget _compact(OhmyuiPaginationMessages texts) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _PaginationMetrics metrics = _metricsOf(widget.size);
    return Center(
      heightFactor: 1,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        spacing: _gapOf(metrics.compactBox, OhmyuiTokens.spacing2_5),
        children: <Widget>[
          ..._back(texts, metrics, isCompact: true),
          Flexible(
            child: Semantics(
              container: true,
              liveRegion: true,
              child: ConstrainedBox(
                constraints: const BoxConstraints(
                  minWidth: 5 * OhmyuiTokens.fontSizeSm,
                ),
                child: Text(
                  '${widget.currentPage} / $_totalPages',
                  textAlign: TextAlign.center,
                  maxLines: 1,
                  style: _textStyle(theme, weight: OhmyuiTokens.fontWeightBold),
                ),
              ),
            ),
          ),
          ..._forward(texts, metrics, isCompact: true),
        ],
      ),
    );
  }

  Widget _full(OhmyuiPaginationMessages texts, {required bool isNarrow}) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _PaginationMetrics metrics = isNarrow
        ? _metricsOf(widget.size, fontSize: OhmyuiTokens.fontSizeSm)
        : _metricsOf(widget.size);
    final double gap = isNarrow ? OhmyuiTokens.spacing1_5 : metrics.gap;
    final double fieldFont = widget.size == OhmyuiPaginationSize.xs
        ? OhmyuiTokens.fontSizeXs
        : OhmyuiTokens.fontSizeSm;
    final List<int?> pages = pageList(
      totalPages: _totalPages,
      currentPage: widget.currentPage,
      maxVisiblePages: widget.maxVisiblePages,
    );

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        Wrap(
          spacing: gap,
          runSpacing: gap,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: <Widget>[
            if (widget.showPageSizeSelector)
              _labeled(
                theme,
                isNarrow ? '' : texts.rows,
                PageSizeSelect(
                  label: texts.rows,
                  value: widget.pageSize,
                  options: widget.pageSizeOptions,
                  fontSize: fieldFont,
                  onChanged: _disabled ? null : _changePageSize,
                ),
              ),
            Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: _gapOf(metrics.iconBox, OhmyuiTokens.spacing1),
              runSpacing: _gapOf(metrics.iconBox, OhmyuiTokens.spacing1),
              children: <Widget>[
                ..._back(texts, metrics),
                Wrap(
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: <Widget>[
                    for (final int? page in pages)
                      page == null
                          ? _ellipsis(theme, metrics)
                          : _page(texts, metrics, page),
                  ],
                ),
                ..._forward(texts, metrics),
              ],
            ),
            if (widget.showJumpToPage)
              _labeled(
                theme,
                texts.goTo,
                _JumpField(
                  // A new list or page size starts from an empty field.
                  key: ValueKey<(int, int)>((
                    widget.totalItems,
                    widget.pageSize,
                  )),
                  label: texts.goToPage,
                  fontSize: fieldFont,
                  disabled: _disabled,
                  onSubmitted: _goTo,
                ),
              ),
          ],
        ),
        if (widget.showInfo && !isNarrow)
          Padding(
            padding: EdgeInsets.only(top: gap + OhmyuiTokens.spacing1),
            child: _info(theme, texts),
          ),
      ],
    );
  }

  /// Control with its label, both faded when the pagination is disabled.
  Widget _labeled(OhmyuiThemeData theme, String label, Widget control) {
    return Opacity(
      opacity: _disabled ? 0.5 : 1,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        spacing: OhmyuiTokens.spacing1_5,
        children: <Widget>[
          if (label != '')
            ExcludeSemantics(child: Text(label, style: _textStyle(theme))),
          control,
        ],
      ),
    );
  }

  /// Range of the items of the current page.
  Widget _info(OhmyuiThemeData theme, OhmyuiPaginationMessages texts) {
    final TextStyle style = _textStyle(theme);
    if (widget.totalItems == 0) {
      return Text(
        texts.noResults,
        textAlign: TextAlign.center,
        style: style.copyWith(fontStyle: FontStyle.italic),
      );
    }
    final int start = (widget.currentPage - 1) * widget.pageSize + 1;
    final int end = math.min(
      widget.currentPage * widget.pageSize,
      widget.totalItems,
    );
    final TextStyle strong = TextStyle(
      color: theme.colors.neutral.shade600,
      fontWeight: OhmyuiTokens.fontWeightBold,
    );
    return Text.rich(
      TextSpan(
        children: <InlineSpan>[
          TextSpan(text: '$start–$end', style: strong),
          TextSpan(text: ' ${texts.of} '),
          TextSpan(text: '${widget.totalItems}', style: strong),
        ],
      ),
      textAlign: TextAlign.center,
      style: style,
    );
  }

  Widget _ellipsis(OhmyuiThemeData theme, _PaginationMetrics metrics) {
    final double font = metrics.fontSize;
    return ExcludeSemantics(
      child: Opacity(
        opacity: _disabled ? 0.5 : 1,
        child: SizedBox(
          width: math.max(2.2 * font, touchTargetSize),
          child: Text(
            '…',
            textAlign: TextAlign.center,
            style: _textStyle(
              theme,
              color: theme.colors.textSubtle,
              weight: OhmyuiTokens.fontWeightBold,
            ).copyWith(fontSize: font),
          ),
        ),
      ),
    );
  }

  Widget _page(
    OhmyuiPaginationMessages texts,
    _PaginationMetrics metrics,
    int page,
  ) {
    return _PageButton(
      label: interpolate(texts.page, <String, Object>{'page': page}),
      text: '$page',
      metrics: metrics,
      isCurrent: page == widget.currentPage,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      emphasis: widget.emphasis,
      disabledOpacity: _disabledOpacity,
      onPressed: _disabled ? null : () => _goTo(page),
    );
  }

  /// Arrows before the pages.
  List<Widget> _back(
    OhmyuiPaginationMessages texts,
    _PaginationMetrics metrics, {
    bool isCompact = false,
  }) => <Widget>[
    if (widget.showFirstLast && (!isCompact || widget.showFirstLastOnMobile))
      _arrow(
        texts.firstPage,
        OhmyuiIcons.chevronsLeft,
        OhmyuiIcons.chevronsRight,
        metrics,
        1,
        isCompact: isCompact,
      ),
    _arrow(
      texts.previousPage,
      OhmyuiIcons.chevronLeft,
      OhmyuiIcons.chevronRight,
      metrics,
      widget.currentPage - 1,
      isCompact: isCompact,
    ),
  ];

  /// Arrows after the pages.
  List<Widget> _forward(
    OhmyuiPaginationMessages texts,
    _PaginationMetrics metrics, {
    bool isCompact = false,
  }) => <Widget>[
    _arrow(
      texts.nextPage,
      OhmyuiIcons.chevronRight,
      OhmyuiIcons.chevronLeft,
      metrics,
      widget.currentPage + 1,
      isCompact: isCompact,
    ),
    if (widget.showFirstLast && (!isCompact || widget.showFirstLastOnMobile))
      _arrow(
        texts.lastPage,
        OhmyuiIcons.chevronsRight,
        OhmyuiIcons.chevronsLeft,
        metrics,
        _totalPages,
        isCompact: isCompact,
      ),
  ];

  /// Button with an arrow to [page]: [icon] where the text goes from left to
  /// right, [mirroredIcon] in the other direction.
  Widget _arrow(
    String label,
    IconData icon,
    IconData mirroredIcon,
    _PaginationMetrics metrics,
    int page, {
    required bool isCompact,
  }) {
    final bool leadsNowhere =
        page < 1 || page > _totalPages || page == widget.currentPage;
    return _PageButton(
      label: label,
      icon: Directionality.of(context) == TextDirection.ltr
          ? icon
          : mirroredIcon,
      metrics: metrics,
      isCompact: isCompact,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      disabledOpacity: _disabledOpacity,
      onPressed: _disabled || leadsNowhere ? null : () => _goTo(page),
    );
  }

  double get _disabledOpacity => _disabled ? 0.175 : 0.35;

  /// Space between two buttons of [box] pixels, of which the touch areas are a
  /// part.
  double _gapOf(double box, double gap) =>
      math.max(0, gap - math.max(0, touchTargetSize - box));

  TextStyle _textStyle(
    OhmyuiThemeData theme, {
    Color? color,
    FontWeight weight = OhmyuiTokens.fontWeightMedium,
  }) => TextStyle(
    color: color ?? theme.colors.neutral.shade500,
    fontFamily: theme.bodyFontFamily,
    fontSize: OhmyuiTokens.fontSizeSm,
    fontWeight: weight,
    decoration: TextDecoration.none,
  );

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiPaginationVariant.primary => colors.primary,
    OhmyuiPaginationVariant.secondary => colors.secondary,
    OhmyuiPaginationVariant.tertiary => colors.tertiary,
    OhmyuiPaginationVariant.success => colors.success,
    OhmyuiPaginationVariant.warning => colors.warning,
    OhmyuiPaginationVariant.error => colors.error,
    OhmyuiPaginationVariant.info => colors.info,
  };
}

const double _borderWidth = 1.5;

/// Measures of a pagination. The paddings of a page are parts of the size of
/// its text.
typedef _PaginationMetrics = ({
  double fontSize,
  double gap,
  double iconSize,
  double iconBox,
  double compactBox,
  double pageWidth,
  double pagePaddingY,
  double pagePaddingX,
});

_PaginationMetrics _metricsOf(OhmyuiPaginationSize size, {double? fontSize}) {
  // Size of the text of a button of the browsers, which the icons follow.
  const double em = 13.333;
  final (
    double font,
    double gap,
    double icon,
    double iconPadding,
    double width,
    double y,
    double x,
  ) = switch (size) {
    OhmyuiPaginationSize.xs => (
      OhmyuiTokens.fontSizeXs,
      OhmyuiTokens.spacing1,
      OhmyuiTokens.iconSizeXs,
      0.25,
      1.8,
      0.25,
      0.4,
    ),
    OhmyuiPaginationSize.sm => (
      OhmyuiTokens.fontSizeSm,
      OhmyuiTokens.spacing1_5,
      OhmyuiTokens.iconSizeSm,
      0.3,
      2,
      0.3,
      0.45,
    ),
    OhmyuiPaginationSize.md => (
      OhmyuiTokens.fontSizeMd,
      OhmyuiTokens.spacing2,
      OhmyuiTokens.iconSizeMd,
      0.4,
      2.2,
      0.35,
      0.5,
    ),
    OhmyuiPaginationSize.lg => (
      OhmyuiTokens.fontSizeLg,
      OhmyuiTokens.spacing2_5,
      OhmyuiTokens.iconSizeLg,
      0.5,
      2.5,
      0.45,
      0.6,
    ),
  };
  final double compactPadding = size == OhmyuiPaginationSize.md ? 0.6 : 0;
  return (
    fontSize: fontSize ?? font,
    gap: gap,
    iconSize: icon,
    iconBox: icon + 2 * (iconPadding * em + _borderWidth),
    compactBox: math.max(
      2.4 * em,
      icon + 2 * (math.max(iconPadding, compactPadding) * em + _borderWidth),
    ),
    pageWidth: width,
    pagePaddingY: y,
    pagePaddingX: x,
  );
}

/// Button of a page, or with an arrow.
class _PageButton extends StatelessWidget {
  const _PageButton({
    required this.label,
    this.text = '',
    this.icon,
    required this.metrics,
    this.isCurrent = false,
    this.isCompact = false,
    required this.color,
    this.emphasis = OhmyuiPaginationEmphasis.filled,
    required this.disabledOpacity,
    required this.onPressed,
  });

  final String label;
  final String text;
  final IconData? icon;
  final _PaginationMetrics metrics;
  final bool isCurrent;
  final bool isCompact;
  final OhmyuiColorSet color;
  final OhmyuiPaginationEmphasis emphasis;
  final double disabledOpacity;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final VoidCallback? onPressed = this.onPressed;
    return Pressable(
      label: label,
      semantics: SemanticsProperties(
        button: true,
        selected: isCurrent ? true : null,
      ),
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final OhmyuiThemeData theme = OhmyuiTheme.of(context);
        final bool isStill = isCurrent || reducesMotionOf(context);
        final bool isPressed = states.contains(WidgetState.pressed);
        final bool isLifted =
            states.contains(WidgetState.hovered) &&
            !isPressed &&
            !isTouchPlatform;
        return Opacity(
          opacity: states.contains(WidgetState.disabled) ? disabledOpacity : 1,
          child: TweenAnimationBuilder<_PageLook>(
            tween: _PageLookTween(
              _lookOf(
                theme,
                isActive: isPressed || states.contains(WidgetState.hovered),
                lift: isLifted && !isStill ? -OhmyuiTokens.spacingPx : 0,
                scale: isPressed && !isStill ? 0.95 : 1,
              ),
            ),
            duration: OhmyuiTokens.transitionDurationFast,
            curve: OhmyuiTokens.transitionEasingEaseInOut,
            builder: (BuildContext context, _PageLook look, Widget? child) {
              return Transform.translate(
                offset: Offset(0, look.lift),
                child: Transform.scale(
                  scale: look.scale,
                  child: CustomPaint(
                    painter: SurfacePainter(
                      radius: OhmyuiTokens.radiusSm,
                      color: look.background,
                      gradient:
                          isCurrent &&
                              emphasis == OhmyuiPaginationEmphasis.filled
                          ? DiagonalGradient(color.light, color.dark)
                          : null,
                      borderColor: look.border,
                      borderWidth: _borderWidth,
                      shadows: <BoxShadow>[
                        if (isCurrent &&
                            emphasis == OhmyuiPaginationEmphasis.filled)
                          cssShadow(color.shadow, y: 2, blur: 8),
                      ],
                      ringColor: states.contains(WidgetState.focused)
                          ? theme.colors.primary.focus
                          : null,
                      ringOffset: OhmyuiTokens.spacing0_5,
                    ),
                    child: _content(theme, look),
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }

  Widget _content(OhmyuiThemeData theme, _PageLook look) {
    if (icon != null) {
      return SizedBox.square(
        dimension: isCompact ? metrics.compactBox : metrics.iconBox,
        child: Center(
          child: Icon(icon, size: metrics.iconSize, color: look.text),
        ),
      );
    }
    final double font = metrics.fontSize;
    return ConstrainedBox(
      constraints: BoxConstraints(minWidth: metrics.pageWidth * font),
      child: Padding(
        padding: EdgeInsets.symmetric(
          vertical: metrics.pagePaddingY * font + _borderWidth,
          horizontal: metrics.pagePaddingX * font + _borderWidth,
        ),
        child: Center(
          widthFactor: 1,
          heightFactor: 1,
          child: Text(
            text,
            style: TextStyle(
              color: look.text,
              fontFamily: theme.bodyFontFamily,
              fontSize: font,
              fontWeight:
                  isCurrent && emphasis == OhmyuiPaginationEmphasis.minimal
                  ? OhmyuiTokens.fontWeightExtrabold
                  : OhmyuiTokens.fontWeightSemibold,
              height: OhmyuiTokens.fontLineHeightNone,
              leadingDistribution: TextLeadingDistribution.even,
              decoration: TextDecoration.none,
            ),
          ),
        ),
      ),
    );
  }

  _PageLook _lookOf(
    OhmyuiThemeData theme, {
    required bool isActive,
    required double lift,
    required double scale,
  }) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Color clear = neutral.shade100.withValues(alpha: 0);
    final (Color background, Color border, Color text) = isCurrent
        ? switch (emphasis) {
            OhmyuiPaginationEmphasis.filled || OhmyuiPaginationEmphasis.soft =>
              (color.light, color.dark, color.text),
            OhmyuiPaginationEmphasis.minimal => (clear, clear, color.strong),
          }
        : isActive
        ? theme.isDark
              ? (neutral.shade600, neutral.shade500, neutral.shade200)
              : (neutral.shade100, neutral.shade300, neutral.shade600)
        : isCompact
        ? (neutral.shade100, neutral.shade200, neutral.shade600)
        : (clear, clear, neutral.shade500);
    return (
      background: background,
      border: border,
      text: text,
      lift: lift,
      scale: scale,
    );
  }
}

/// What changes with a transition when a page is hovered or pressed.
typedef _PageLook = ({
  Color background,
  Color border,
  Color text,
  double lift,
  double scale,
});

class _PageLookTween extends Tween<_PageLook> {
  _PageLookTween(_PageLook end) : super(end: end);

  @override
  _PageLook lerp(double t) {
    final _PageLook a = begin!;
    final _PageLook b = end!;
    return (
      background: Color.lerp(a.background, b.background, t)!,
      border: Color.lerp(a.border, b.border, t)!,
      text: Color.lerp(a.text, b.text, t)!,
      lift: a.lift + (b.lift - a.lift) * t,
      scale: a.scale + (b.scale - a.scale) * t,
    );
  }
}

/// Field with the page to go to. It goes there on Enter and when it loses the
/// focus, and becomes empty.
class _JumpField extends StatefulWidget {
  const _JumpField({
    super.key,
    required this.label,
    required this.fontSize,
    required this.disabled,
    required this.onSubmitted,
  });

  final String label;
  final double fontSize;
  final bool disabled;
  final ValueChanged<int> onSubmitted;

  @override
  State<_JumpField> createState() => _JumpFieldState();
}

class _JumpFieldState extends State<_JumpField> {
  final TextEditingController _controller = TextEditingController();
  late final FocusNode _focusNode = FocusNode()..addListener(_handleFocus);
  bool _hasFocus = false;

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  void _handleFocus() {
    if (_focusNode.hasFocus == _hasFocus) return;
    setState(() => _hasFocus = _focusNode.hasFocus);
    if (!_hasFocus) _submit();
  }

  void _submit() {
    final int? page = int.tryParse(_controller.text);
    if (page == null) return;
    _controller.clear();
    widget.onSubmitted(page);
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final double font = widget.fontSize;
    final double height =
        MediaQuery.textScalerOf(context).scale(font) *
            OhmyuiTokens.fontLineHeightTight +
        2 * (0.3 * font + _borderWidth);
    final double inset = FieldBox.insetOf(height);
    return ExcludeFocus(
      excluding: widget.disabled,
      child: TextFieldTapRegion(
        child: SizedBox(
          width: 5 * font + 2 * _borderWidth,
          height: height + 2 * inset,
          child: Stack(
            fit: StackFit.expand,
            children: <Widget>[
              Positioned.fill(
                top: inset,
                bottom: inset,
                child: AnimatedSurface(
                  radius: OhmyuiTokens.radiusSm,
                  color: colors.neutral.shade100,
                  borderColor: _hasFocus
                      ? colors.primary.strong
                      : colors.borderControl,
                  ringColor: _hasFocus
                      ? colors.primary.focus
                      : colors.primary.focus.withValues(alpha: 0),
                  ringWidth: 3,
                  ringOffset: 0,
                ),
              ),
              TextEditor(
                controller: _controller,
                focusNode: _focusNode,
                semanticLabel: widget.label,
                style: TextStyle(
                  color: colors.neutral.shade600,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: font,
                  fontWeight: OhmyuiTokens.fontWeightSemibold,
                  height: OhmyuiTokens.fontLineHeightTight,
                  leadingDistribution: TextLeadingDistribution.even,
                ),
                align: TextAlign.center,
                accent: colors.primary.strong,
                disabled: widget.disabled,
                keyboardType: TextInputType.number,
                inputAction: TextInputAction.go,
                formatters: <TextInputFormatter>[
                  FilteringTextInputFormatter.digitsOnly,
                  // More digits are not a page.
                  LengthLimitingTextInputFormatter(9),
                ],
                onSubmitted: (String text) => _submit(),
                builder: (BuildContext context, Widget text) => Padding(
                  padding: EdgeInsets.symmetric(
                    horizontal: 0.5 * font + _borderWidth,
                  ),
                  child: Center(child: text),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
