// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_stat.dart
// @description OhmyuiCardStat: a card for one figure, with an icon, a prefix, a
// suffix, a label and a trend.

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'card.dart';
import 'card_parts.dart';

/// Direction of an [OhmyuiCardStatTrend].
enum OhmyuiCardStatDirection {
  /// The figure increases.
  up,

  /// The figure decreases.
  down,

  /// The figure stays the same.
  neutral,
}

/// Change of the figure of an [OhmyuiCardStat].
@immutable
class OhmyuiCardStatTrend {
  /// Creates a change.
  const OhmyuiCardStatTrend({required this.direction, required this.value});

  /// Direction of the change.
  final OhmyuiCardStatDirection direction;

  /// Text of the change, such as `+12%`.
  final String value;
}

/// Card for one figure, with a label and a trend.
///
/// ```dart
/// const OhmyuiCardStat(
///   value: '28.4',
///   suffix: '/30',
///   label: 'Average',
///   trend: .new(direction: .up, value: '+0.3'),
/// )
/// ```
class OhmyuiCardStat extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCardStat({
    super.key,
    required this.value,
    this.label = '',
    this.prefix = '',
    this.suffix = '',
    this.icon,
    this.trend,
    this.variant = OhmyuiCardVariant.standard,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.accentBar = false,
  });

  /// Figure, in large type.
  final String value;

  /// Text that describes the figure.
  final String label;

  /// Text before the figure, such as the symbol of a currency.
  final String prefix;

  /// Text after the figure, such as a unit.
  final String suffix;

  /// Icon above the figure, usually an [Icon]. The card gives it its size and
  /// its color.
  final Widget? icon;

  /// Change of the figure, below the label.
  final OhmyuiCardStatTrend? trend;

  /// Color variant of the card and of the icon.
  final OhmyuiCardVariant variant;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Whether the card has a bar in the accent color at its start.
  final bool accentBar;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return OhmyuiCard(
      variant: variant,
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      accentBar: accentBar,
      // Screen readers read the figure with its label and its trend.
      child: MergeSemantics(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OhmyuiTokens.spacing1_5,
          children: <Widget>[
            if (icon case final Widget icon)
              Padding(
                padding: const EdgeInsets.only(bottom: OhmyuiTokens.spacing1),
                child: CardIcon(
                  icon,
                  variant: variant,
                  size: OhmyuiTokens.spacing10,
                ),
              ),
            _figure(theme),
            if (label != '')
              CardText(
                label,
                size: OhmyuiTokens.fontSizeSm,
                weight: OhmyuiTokens.fontWeightMedium,
                color: theme.colors.textMuted,
              ),
            if (trend case final OhmyuiCardStatTrend trend)
              _trend(context, theme.colors, trend),
          ],
        ),
      ),
    );
  }

  Widget _figure(OhmyuiThemeData theme) {
    final TextStyle affix = TextStyle(
      color: theme.colors.textMuted,
      fontSize: OhmyuiTokens.fontSizeLg,
      fontWeight: OhmyuiTokens.fontWeightBold,
    );
    const InlineSpan gap = WidgetSpan(
      alignment: PlaceholderAlignment.baseline,
      baseline: TextBaseline.alphabetic,
      child: SizedBox(width: OhmyuiTokens.spacing1),
    );
    return Text.rich(
      TextSpan(
        children: <InlineSpan>[
          if (prefix != '') ...<InlineSpan>[
            TextSpan(text: prefix, style: affix),
            gap,
          ],
          TextSpan(text: value),
          if (suffix != '') ...<InlineSpan>[
            gap,
            TextSpan(text: suffix, style: affix),
          ],
        ],
      ),
      semanticsLabel: '$prefix$value$suffix',
      style: TextStyle(
        color: theme.colors.textDefault,
        fontFamily: theme.bodyFontFamily,
        fontSize: OhmyuiTokens.fontSize4xl,
        fontWeight: OhmyuiTokens.fontWeightExtrabold,
        height: OhmyuiTokens.fontLineHeightNone,
        leadingDistribution: TextLeadingDistribution.even,
      ),
    );
  }

  Widget _trend(
    BuildContext context,
    OhmyuiColors colors,
    OhmyuiCardStatTrend trend,
  ) {
    const double font = OhmyuiTokens.fontSizeSm;
    final OhmyuiCardStatMessages texts = OhmyuiI18n.of(context).cardStat;
    final (IconData icon, Color color, String name) = switch (trend.direction) {
      OhmyuiCardStatDirection.up => (
        OhmyuiIcons.arrowUp,
        colors.success.strong,
        texts.trendUp,
      ),
      OhmyuiCardStatDirection.down => (
        OhmyuiIcons.arrowDown,
        colors.error.strong,
        texts.trendDown,
      ),
      OhmyuiCardStatDirection.neutral => (
        OhmyuiIcons.arrowRight,
        colors.textSubtle,
        texts.trendNeutral,
      ),
    };
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: 0.25 * font,
      children: <Widget>[
        Icon(
          icon,
          size: MediaQuery.textScalerOf(context).scale(font),
          color: color,
          semanticLabel: name,
        ),
        Flexible(
          child: CardText(
            trend.value,
            size: font,
            weight: OhmyuiTokens.fontWeightBold,
            color: color,
          ),
        ),
      ],
    );
  }
}
