// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file empty_state.dart
// @description OhmyuiEmptyState: the message in place of a list, of a table or
// of the results of a search with nothing to show, with an icon, a title, a
// description and actions, in eight colors, three sizes and two looks.

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/dashed_surface.dart';
import '../utils/fill_width.dart';
import '../utils/gradient_tile.dart';
import '../utils/neutral_set.dart';

/// Color of the icon of an [OhmyuiEmptyState].
enum OhmyuiEmptyStateVariant {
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

/// Size of an [OhmyuiEmptyState].
enum OhmyuiEmptyStateSize {
  /// Icon on 40 pixels.
  sm,

  /// Icon on 56 pixels.
  md,

  /// Icon on 80 pixels.
  lg,
}

/// Look of an [OhmyuiEmptyState].
enum OhmyuiEmptyStateAppearance {
  /// On the page.
  plain,

  /// Inside a border with dashes.
  dashed,
}

/// Message in place of a content that is not there: an empty list, a table
/// without rows, a search without results.
///
/// ```dart
/// OhmyuiEmptyState(
///   icon: const Icon(OhmyuiIcons.searchX),
///   title: 'No exam found',
///   description: 'Try with another name.',
///   actions: <Widget>[OhmyuiButton(label: 'Clear', onPressed: clear)],
/// )
/// ```
class OhmyuiEmptyState extends StatelessWidget {
  /// Creates a message.
  const OhmyuiEmptyState({
    super.key,
    this.icon = const Icon(OhmyuiIcons.inbox),
    this.title = '',
    this.description = '',
    this.variant = OhmyuiEmptyStateVariant.primary,
    this.size = OhmyuiEmptyStateSize.md,
    this.appearance = OhmyuiEmptyStateAppearance.plain,
    this.headingLevel = 3,
    this.actions = const <Widget>[],
    this.child,
  }) : assert(
         headingLevel >= 1 && headingLevel <= 6,
         'The level of a heading goes from 1 to 6.',
       );

  /// Icon in the colored square, usually an [Icon]. When null, there is no
  /// square.
  final Widget? icon;

  /// Title of the message.
  final String title;

  /// Text under the title.
  final String description;

  /// Color of the icon.
  final OhmyuiEmptyStateVariant variant;

  /// Size of the icon and of the texts.
  final OhmyuiEmptyStateSize size;

  /// Look of the area.
  final OhmyuiEmptyStateAppearance appearance;

  /// Level of the title for screen readers, from 1 to 6.
  final int headingLevel;

  /// Actions in a row at the end, such as an `OhmyuiButton`. Each one is as
  /// wide as its content.
  final List<Widget> actions;

  /// More content, between the description and the actions.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final bool isDashed = appearance == OhmyuiEmptyStateAppearance.dashed;
    const double border = OhmyuiTokens.borderWidthSm;
    final Widget area = FillWidth(
      child: Padding(
        padding: EdgeInsets.all(_metrics.padding + (isDashed ? border : 0)),
        child: DefaultTextStyle.merge(
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: _metrics.fontSize,
            leadingDistribution: TextLeadingDistribution.even,
          ),
          child: _content(theme),
        ),
      ),
    );
    if (!isDashed) return area;
    return CustomPaint(
      painter: DashedSurfacePainter(
        color: colors.surfaceSubtle,
        borderColor: colors.borderControl,
        borderWidth: border,
        radius: OhmyuiTokens.radiusLg,
      ),
      child: area,
    );
  }

  Widget _content(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet color = _colorOf(colors);
    final double font = _metrics.fontSize;
    return Column(
      mainAxisSize: MainAxisSize.min,
      spacing: _metrics.gap,
      children: <Widget>[
        if (icon case final Widget icon)
          GradientTile(
            icon: icon,
            color: color,
            isNeutral: variant == OhmyuiEmptyStateVariant.neutral,
            neutralIconColor: colors.textDefault,
            size: _metrics.tile,
            iconSize: _metrics.icon,
            radius: OhmyuiTokens.radiusLg,
            shadows: <BoxShadow>[cssShadow(color.shadow, y: 4, blur: 14)],
          ),
        if (title != '' || description != '')
          ConstrainedBox(
            constraints: BoxConstraints(maxWidth: 32 * font),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              spacing: 0.375 * font,
              children: <Widget>[
                if (title != '')
                  Semantics(
                    container: true,
                    header: true,
                    headingLevel: headingLevel,
                    child: Text(
                      title,
                      style: TextStyle(
                        color: colors.textDefault,
                        fontFamily: theme.headingFontFamily,
                        fontSize: _metrics.title,
                        fontWeight: OhmyuiTokens.fontWeightSemibold,
                        height: OhmyuiTokens.fontLineHeightSnug,
                      ),
                    ),
                  ),
                if (description != '')
                  Text(
                    description,
                    style: TextStyle(
                      color: colors.textMuted,
                      fontFamily: theme.bodyFontFamily,
                      height: OhmyuiTokens.fontLineHeightRelaxed,
                    ),
                  ),
              ],
            ),
          ),
        ?child,
        if (actions.isNotEmpty)
          Padding(
            padding: EdgeInsets.only(top: 0.25 * font),
            child: Wrap(
              alignment: WrapAlignment.center,
              spacing: OhmyuiTokens.spacing3,
              runSpacing: OhmyuiTokens.spacing3,
              children: <Widget>[
                for (final Widget action in actions)
                  IntrinsicWidth(child: action),
              ],
            ),
          ),
      ],
    );
  }

  ({
    double fontSize,
    double title,
    double tile,
    double icon,
    double gap,
    double padding,
  })
  get _metrics => switch (size) {
    OhmyuiEmptyStateSize.sm => (
      fontSize: OhmyuiTokens.fontSizeSm,
      title: OhmyuiTokens.fontSizeMd,
      tile: OhmyuiTokens.spacing10,
      icon: OhmyuiTokens.iconSizeXl,
      gap: OhmyuiTokens.spacing3,
      padding: OhmyuiTokens.spacing5,
    ),
    OhmyuiEmptyStateSize.md => (
      fontSize: OhmyuiTokens.fontSizeMd,
      title: OhmyuiTokens.fontSizeLg,
      tile: OhmyuiTokens.spacing14,
      icon: OhmyuiTokens.spacing7,
      gap: OhmyuiTokens.spacing4,
      padding: OhmyuiTokens.spacing8,
    ),
    OhmyuiEmptyStateSize.lg => (
      fontSize: OhmyuiTokens.fontSizeLg,
      title: OhmyuiTokens.fontSizeXl,
      tile: OhmyuiTokens.spacing20,
      icon: OhmyuiTokens.spacing10,
      gap: OhmyuiTokens.spacing5,
      padding: OhmyuiTokens.spacing12,
    ),
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiEmptyStateVariant.primary => colors.primary,
    OhmyuiEmptyStateVariant.secondary => colors.secondary,
    OhmyuiEmptyStateVariant.tertiary => colors.tertiary,
    OhmyuiEmptyStateVariant.success => colors.success,
    OhmyuiEmptyStateVariant.warning => colors.warning,
    OhmyuiEmptyStateVariant.error => colors.error,
    OhmyuiEmptyStateVariant.info => colors.info,
    OhmyuiEmptyStateVariant.neutral => neutralSetOf(colors),
  };
}
