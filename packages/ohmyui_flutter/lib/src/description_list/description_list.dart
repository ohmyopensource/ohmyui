// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file description_list.dart
// @description OhmyuiDescriptionList: pairs of a term and its value, side by
// side, one under the other or in columns, with icons, widgets as values, a
// title and a frame like a card, in eight colors and three sizes.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/gradient_tile.dart';
import '../utils/neutral_set.dart';
import 'description_columns.dart';

/// Color of the icons of an [OhmyuiDescriptionList].
enum OhmyuiDescriptionListVariant {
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

/// Size of the texts and of the spaces of an [OhmyuiDescriptionList].
enum OhmyuiDescriptionListSize {
  /// Text of 13 pixels.
  sm,

  /// Text of 15 pixels.
  md,

  /// Text of 17 pixels.
  lg,
}

/// Place of the values of an [OhmyuiDescriptionList].
enum OhmyuiDescriptionListLayout {
  /// Beside their term. In a narrow list they go under it.
  inline,

  /// Under their term.
  stacked,

  /// Under their term, with the pairs in columns.
  grid,
}

/// Look of the pairs of an [OhmyuiDescriptionList].
enum OhmyuiDescriptionListAppearance {
  /// Nothing between the pairs.
  plain,

  /// A line between the pairs.
  divided,

  /// A background on every other pair, or on every pair of a grid.
  striped,
}

/// Pair of a term and its value in an [OhmyuiDescriptionList].
///
/// Without a [value], [values] and a [child], the pair says that it has none.
@immutable
class OhmyuiDescription {
  /// Creates a pair.
  const OhmyuiDescription({
    required this.term,
    this.value = '',
    this.values = const <String>[],
    this.icon,
    this.span = 1,
    this.child,
  }) : assert(span > 0, 'A pair takes at least one column.');

  /// Term, such as "Email".
  final String term;

  /// Value of the term.
  final String value;

  /// Values of a term that has more than one, each on its line.
  final List<String> values;

  /// Icon before the term, usually an [Icon].
  final Widget? icon;

  /// Columns that the pair takes in a grid.
  final int span;

  /// Widget in place of the value, such as an `OhmyuiBadge`.
  final Widget? child;

  List<String> get _texts => <String>[
    for (final String text in <String>[value, ...values])
      if (text != '') text,
  ];
}

/// Pairs of a term and its value, such as the data of a person.
///
/// ```dart
/// const OhmyuiDescriptionList(
///   title: 'Student',
///   framed: true,
///   items: <OhmyuiDescription>[
///     OhmyuiDescription(term: 'Name', value: 'Ada Lovelace'),
///     OhmyuiDescription(term: 'Email', value: 'ada@example.com'),
///     OhmyuiDescription(
///       term: 'Status',
///       child: OhmyuiBadge(label: 'Enrolled', variant: .success),
///     ),
///   ],
/// )
/// ```
class OhmyuiDescriptionList extends StatelessWidget {
  /// Creates a list of pairs.
  const OhmyuiDescriptionList({
    super.key,
    required this.items,
    this.layout = OhmyuiDescriptionListLayout.inline,
    this.columns = 2,
    this.appearance = OhmyuiDescriptionListAppearance.divided,
    this.variant = OhmyuiDescriptionListVariant.primary,
    this.size = OhmyuiDescriptionListSize.md,
    this.title = '',
    this.subtitle = '',
    this.headingLevel = 3,
    this.actions = const <Widget>[],
    this.framed = false,
    this.emptyText = '',
    this.stackBelow = 480,
  }) : assert(columns > 0, 'A grid has at least one column.'),
       assert(
         headingLevel >= 1 && headingLevel <= 6,
         'The level of a heading goes from 1 to 6.',
       );

  static const double _lineWidth = OhmyuiTokens.borderWidthXs;
  static const double _frameWidth = 1.5;

  /// Pairs, in order.
  final List<OhmyuiDescription> items;

  /// Place of the values.
  final OhmyuiDescriptionListLayout layout;

  /// Most columns of a grid. A grid that is not wide enough has less.
  final int columns;

  /// Look of the pairs.
  final OhmyuiDescriptionListAppearance appearance;

  /// Color of the icons.
  final OhmyuiDescriptionListVariant variant;

  /// Size of the texts and of the spaces.
  final OhmyuiDescriptionListSize size;

  /// Title above the pairs.
  final String title;

  /// Text under the title.
  final String subtitle;

  /// Level of the title for screen readers, from 1 to 6.
  final int headingLevel;

  /// Actions beside the title, such as an `OhmyuiButton`. Each one is as wide
  /// as its content.
  final List<Widget> actions;

  /// Whether the list is in a frame like a card.
  final bool framed;

  /// Text of a pair without a value, in place of a dash that screen readers
  /// read as "Not provided".
  final String emptyText;

  /// Width in pixels below which the values beside their term go under it.
  final double stackBelow;

  bool get _isStriped => appearance == OhmyuiDescriptionListAppearance.striped;

  bool get _hasHeader => title != '' || subtitle != '' || actions.isNotEmpty;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Widget list = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: _metrics.headerGap,
      children: <Widget>[
        if (_hasHeader) _header(theme),
        LayoutBuilder(
          builder: (BuildContext context, BoxConstraints constraints) =>
              layout == OhmyuiDescriptionListLayout.grid &&
                  constraints.hasBoundedWidth
              ? _grid(context, constraints.maxWidth)
              : _rows(context, constraints.maxWidth),
        ),
      ],
    );
    return DefaultTextStyle.merge(
      style: TextStyle(
        color: theme.colors.textDefault,
        fontFamily: theme.bodyFontFamily,
        fontSize: _metrics.fontSize,
        height: OhmyuiTokens.fontLineHeightNormal,
        leadingDistribution: TextLeadingDistribution.even,
      ),
      child: FillWidth(
        child: !framed
            ? list
            : CustomPaint(
                painter: SurfacePainter(
                  radius: OhmyuiTokens.radiusMd,
                  color: theme.isDark ? neutral.shade100 : neutral.shade0,
                  borderColor: theme.colors.borderDefault,
                  borderWidth: _frameWidth,
                  shadows: OhmyuiTokens.shadowSm,
                ),
                child: Padding(
                  padding: EdgeInsets.all(_metrics.framePadding + _frameWidth),
                  child: list,
                ),
              ),
      ),
    );
  }

  Widget _header(OhmyuiThemeData theme) {
    final Widget header = FillWidth(
      child: Wrap(
        alignment: WrapAlignment.spaceBetween,
        spacing: OhmyuiTokens.spacing3,
        runSpacing: OhmyuiTokens.spacing3,
        children: <Widget>[
          Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 0.25 * _metrics.fontSize,
            children: <Widget>[
              if (title != '')
                Semantics(
                  container: true,
                  header: true,
                  headingLevel: headingLevel,
                  child: Text(
                    title,
                    style: TextStyle(
                      fontFamily: theme.headingFontFamily,
                      fontSize: _metrics.title,
                      fontWeight: OhmyuiTokens.fontWeightSemibold,
                      height: OhmyuiTokens.fontLineHeightSnug,
                    ),
                  ),
                ),
              if (subtitle != '')
                Text(subtitle, style: TextStyle(color: theme.colors.textMuted)),
            ],
          ),
          if (actions.isNotEmpty)
            Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: OhmyuiTokens.spacing2,
              runSpacing: OhmyuiTokens.spacing2,
              children: <Widget>[
                for (final Widget action in actions)
                  IntrinsicWidth(child: action),
              ],
            ),
        ],
      ),
    );
    if (!framed) return header;
    return DecoratedBox(
      decoration: BoxDecoration(border: Border(bottom: _line(theme))),
      child: Padding(
        padding: EdgeInsets.only(bottom: _metrics.headerGap + _lineWidth),
        child: header,
      ),
    );
  }

  BorderSide _line(OhmyuiThemeData theme) =>
      BorderSide(color: theme.colors.borderDefault, width: _lineWidth);

  /// Pairs one under the other, with the values beside or under their term.
  Widget _rows(BuildContext context, double width) {
    final bool isInline =
        layout == OhmyuiDescriptionListLayout.inline &&
        width >= stackBelow &&
        width.isFinite;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        for (final (int index, OhmyuiDescription item) in items.indexed)
          _box(
            context,
            _pair(
              context,
              item,
              termWidth: isInline ? _termWidth(width) : null,
            ),
            isFirst: index == 0,
            hasBackground: _isStriped && index.isOdd,
            radius: OhmyuiTokens.radiusSm,
          ),
      ],
    );
  }

  /// Width of the terms in a list, in the space inside its pairs.
  double _termWidth(double width) => math.max(
    6 * _metrics.fontSize,
    0.33 * (width - (_isStriped ? 2 * _metrics.stripePadding : 0)),
  );

  Widget _grid(BuildContext context, double width) {
    final double gap = _isStriped ? OhmyuiTokens.spacing2 : _metrics.columnGap;
    final int count = fittingColumns(
      width,
      most: columns,
      gap: gap,
      fontSize: _metrics.fontSize,
    );
    final double column = (width - gap * (count - 1)) / count;
    final List<Widget> rows = <Widget>[
      for (final (int row, List<({int index, int span})> pairs)
          in descriptionRows(<int>[
            for (final OhmyuiDescription item in items) item.span,
          ], count).indexed)
        _gridRow(<Widget>[
          for (final (:int index, :int span) in pairs)
            SizedBox(
              width: span * column + (span - 1) * gap,
              child: _box(
                context,
                _pair(context, items[index]),
                isFirst: row == 0,
                hasBackground: _isStriped,
                radius: OhmyuiTokens.radiusMd,
              ),
            ),
        ], gap),
    ];
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: _isStriped ? gap : 0,
      children: rows,
    );
  }

  /// Pairs side by side. The ones with a background are all as high as their
  /// row.
  Widget _gridRow(List<Widget> pairs, double gap) {
    final Widget row = Row(
      crossAxisAlignment: _isStriped
          ? CrossAxisAlignment.stretch
          : CrossAxisAlignment.start,
      spacing: gap,
      children: pairs,
    );
    return _isStriped ? IntrinsicHeight(child: row) : row;
  }

  /// A pair with the line above it, or its background.
  Widget _box(
    BuildContext context,
    Widget pair, {
    required bool isFirst,
    required bool hasBackground,
    required double radius,
  }) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool hasLine =
        appearance == OhmyuiDescriptionListAppearance.divided && !isFirst;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: !hasBackground
            ? null
            : theme.isDark
            ? neutral.shade200
            : neutral.shade50,
        border: hasLine ? Border(top: _line(theme)) : null,
        borderRadius: hasLine ? null : BorderRadius.circular(radius),
      ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          vertical: _metrics.itemPadding,
          horizontal: _isStriped ? _metrics.stripePadding : 0,
        ).copyWith(top: _metrics.itemPadding + (hasLine ? _lineWidth : 0)),
        child: pair,
      ),
    );
  }

  /// A term with its value beside it, or under it without a [termWidth].
  Widget _pair(
    BuildContext context,
    OhmyuiDescription item, {
    double? termWidth,
  }) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final List<String> texts = item._texts;
    final Widget term = _term(theme, item);
    final Widget value =
        item.child ??
        (texts.isEmpty
            ? Text(
                emptyText != '' ? emptyText : '—',
                style: TextStyle(color: theme.colors.textSubtle),
              )
            : Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: _metrics.termGap,
                children: <Widget>[for (final String text in texts) Text(text)],
              ));
    final Widget pair = termWidth == null
        ? Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: _metrics.termGap,
            children: <Widget>[term, value],
          )
        : Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: _metrics.columnGap,
            children: <Widget>[
              SizedBox(width: termWidth, child: term),
              Expanded(
                child: Align(
                  alignment: AlignmentDirectional.topStart,
                  heightFactor: 1,
                  child: value,
                ),
              ),
            ],
          );
    // Screen readers read each term with its value.
    if (item.child != null) return Semantics(container: true, child: pair);
    final String spoken = texts.isNotEmpty
        ? texts.join(', ')
        : emptyText != ''
        ? emptyText
        : OhmyuiI18n.of(context).descriptionList.empty;
    return Semantics(
      container: true,
      excludeSemantics: true,
      label: '${item.term}: $spoken',
      child: pair,
    );
  }

  Widget _term(OhmyuiThemeData theme, OhmyuiDescription item) {
    final double font = _metrics.fontSize;
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: 0.5 * font,
      children: <Widget>[
        if (item.icon case final Widget icon)
          GradientTile(
            icon: icon,
            color: _colorOf(theme.colors),
            isNeutral: variant == OhmyuiDescriptionListVariant.neutral,
            neutralIconColor: theme.colors.textMuted,
            size: 1.5 * font,
            iconSize: _metrics.icon,
            radius: OhmyuiTokens.radiusSm,
          ),
        Flexible(
          child: Text(
            item.term,
            style: TextStyle(
              color: theme.colors.textSubtle,
              fontFamily: theme.headingFontFamily,
              fontWeight: OhmyuiTokens.fontWeightMedium,
            ),
          ),
        ),
      ],
    );
  }

  ({
    double fontSize,
    double title,
    double icon,
    double termGap,
    double itemPadding,
    double stripePadding,
    double columnGap,
    double headerGap,
    double framePadding,
  })
  get _metrics => switch (size) {
    OhmyuiDescriptionListSize.sm => (
      fontSize: OhmyuiTokens.fontSizeSm,
      title: OhmyuiTokens.fontSizeMd,
      icon: OhmyuiTokens.iconSize2xs,
      termGap: OhmyuiTokens.spacing0_5,
      itemPadding: OhmyuiTokens.spacing2,
      stripePadding: OhmyuiTokens.spacing2,
      columnGap: OhmyuiTokens.spacing4,
      headerGap: OhmyuiTokens.spacing2,
      framePadding: OhmyuiTokens.spacing4,
    ),
    OhmyuiDescriptionListSize.md => (
      fontSize: OhmyuiTokens.fontSizeMd,
      title: OhmyuiTokens.fontSizeLg,
      icon: OhmyuiTokens.iconSizeXs,
      termGap: OhmyuiTokens.spacing1,
      itemPadding: OhmyuiTokens.spacing3,
      stripePadding: OhmyuiTokens.spacing3,
      columnGap: OhmyuiTokens.spacing6,
      headerGap: OhmyuiTokens.spacing3,
      framePadding: OhmyuiTokens.spacing5,
    ),
    OhmyuiDescriptionListSize.lg => (
      fontSize: OhmyuiTokens.fontSizeLg,
      title: OhmyuiTokens.fontSizeXl,
      icon: OhmyuiTokens.iconSizeSm,
      termGap: OhmyuiTokens.spacing1_5,
      itemPadding: OhmyuiTokens.spacing4,
      stripePadding: OhmyuiTokens.spacing4,
      columnGap: OhmyuiTokens.spacing8,
      headerGap: OhmyuiTokens.spacing4,
      framePadding: OhmyuiTokens.spacing6,
    ),
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiDescriptionListVariant.primary => colors.primary,
    OhmyuiDescriptionListVariant.secondary => colors.secondary,
    OhmyuiDescriptionListVariant.tertiary => colors.tertiary,
    OhmyuiDescriptionListVariant.success => colors.success,
    OhmyuiDescriptionListVariant.warning => colors.warning,
    OhmyuiDescriptionListVariant.error => colors.error,
    OhmyuiDescriptionListVariant.info => colors.info,
    OhmyuiDescriptionListVariant.neutral => neutralSetOf(colors),
  };
}
