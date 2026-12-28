// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file profile_panel_rows.dart
// @description Rows of the panel of OhmyuiAvatarProfilePanel: the current
// account, the other accounts and the actions.

import 'package:flutter/widgets.dart';

import '../badge/badge.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'avatar.dart';
import 'profile_account.dart';

/// Row of the panel that can be pressed, or only read without [onPressed].
class ProfilePanelRow extends StatelessWidget {
  /// Creates a row.
  const ProfilePanelRow({
    super.key,
    required this.label,
    required this.padding,
    this.danger = false,
    this.disabled = false,
    required this.onPressed,
    required this.child,
  });

  /// Name that screen readers read.
  final String label;

  /// Space around the content.
  final EdgeInsets padding;

  /// Whether the action of the row is destructive.
  final bool danger;

  /// Whether the row does not respond.
  final bool disabled;

  /// Called when the row is pressed.
  final VoidCallback? onPressed;

  /// Content of the row.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final Widget content = Padding(padding: padding, child: child);
    final VoidCallback? onPressed = this.onPressed;
    if (onPressed == null && !disabled) {
      return Semantics(
        container: true,
        label: label,
        child: ExcludeSemantics(child: content),
      );
    }

    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final Color highlight = danger
        ? profilePanelDangerOf(theme).withValues(alpha: 0.08)
        : theme.isDark
        ? theme.colors.neutral.shade200
        : theme.colors.neutral.shade50;
    return Pressable(
      label: label,
      onPressed: disabled ? null : (Offset? position) => onPressed!(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return CustomPaint(
          foregroundPainter: SurfacePainter(
            borderColor: states.contains(WidgetState.focused)
                ? theme.colors.primary.focus
                : null,
            borderWidth: 3,
          ),
          child: AnimatedContainer(
            duration: reducesMotionOf(context)
                ? Duration.zero
                : OhmyuiTokens.transitionDurationFast,
            curve: OhmyuiTokens.transitionEasingEaseOut,
            color: isActive ? highlight : highlight.withValues(alpha: 0),
            constraints: BoxConstraints(minHeight: touchTargetSize),
            alignment: Alignment.center,
            child: Opacity(opacity: disabled ? 0.45 : 1, child: content),
          ),
        );
      },
    );
  }
}

/// Color of the destructive actions of the panel.
Color profilePanelDangerOf(OhmyuiThemeData theme) =>
    theme.isDark ? theme.colors.error.shade400 : theme.colors.error.shade700;

/// Text of the panel.
TextStyle _textStyle(
  OhmyuiThemeData theme, {
  required Color color,
  required double fontSize,
  FontWeight weight = OhmyuiTokens.fontWeightRegular,
  double height = OhmyuiTokens.fontLineHeightSnug,
}) => TextStyle(
  color: color,
  fontFamily: theme.bodyFontFamily,
  fontSize: fontSize,
  fontWeight: weight,
  height: height,
  leadingDistribution: TextLeadingDistribution.even,
  decoration: TextDecoration.none,
);

/// Title above the other accounts.
class ProfilePanelHeading extends StatelessWidget {
  /// Creates a title.
  const ProfilePanelHeading(this.text, {super.key, required this.atEnd});

  /// Text of the title.
  final String text;

  /// Whether the text is at the end of the panel.
  final bool atEnd;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        OhmyuiTokens.spacing4,
        OhmyuiTokens.spacing2_5,
        OhmyuiTokens.spacing4,
        OhmyuiTokens.spacing1,
      ),
      child: Semantics(
        container: true,
        child: Text(
          text.toUpperCase(),
          semanticsLabel: text,
          textAlign: atEnd ? TextAlign.end : TextAlign.start,
          style:
              _textStyle(
                theme,
                color: theme.colors.textMuted,
                fontSize: OhmyuiTokens.fontSize2xs,
                weight: OhmyuiTokens.fontWeightBold,
              ).copyWith(
                letterSpacing:
                    OhmyuiTokens.fontLetterSpacingWidest *
                    OhmyuiTokens.fontSize2xs,
              ),
        ),
      ),
    );
  }
}

/// Avatar, texts and badge of an account.
class ProfilePanelAccount extends StatelessWidget {
  /// Creates the content of the row of an account.
  const ProfilePanelAccount({
    super.key,
    required this.account,
    required this.isCurrent,
    required this.align,
  });

  /// Account to show.
  final OhmyuiProfileAccount account;

  /// Whether the account is the current one, which is larger.
  final bool isCurrent;

  /// Side of the panel where the content is. Only the current account goes in
  /// the center.
  final OhmyuiProfilePanelAlign align;

  /// Name of the row for screen readers: a text before the name, and the rest.
  static String labelOf(OhmyuiProfileAccount account, String before) =>
      <String>[
        '$before ${account.name}',
        account.email,
        account.description,
        account.caption,
        account.badge,
      ].where((String text) => text != '').join(', ');

  @override
  Widget build(BuildContext context) {
    final bool isCentered =
        isCurrent && align == OhmyuiProfilePanelAlign.center;
    final bool isAtEnd = align == OhmyuiProfilePanelAlign.end;
    final Widget avatar = OhmyuiAvatar(
      image: account.image,
      name: account.name,
      variant: account.variant,
      size: isCurrent ? OhmyuiAvatarSize.lg : OhmyuiAvatarSize.sm,
      showRing: true,
      ringSize: isCurrent ? OhmyuiAvatarRingSize.lg : OhmyuiAvatarRingSize.sm,
      dotStatus: account.presence,
    );
    final Widget texts = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: isCentered
          ? CrossAxisAlignment.center
          : isAtEnd
          ? CrossAxisAlignment.end
          : CrossAxisAlignment.start,
      spacing: isCurrent ? OhmyuiTokens.spacing0_5 : 0,
      children: _texts(OhmyuiTheme.of(context)),
    );
    final Widget? badge = account.badge == ''
        ? null
        : ConstrainedBox(
            constraints: const BoxConstraints(minWidth: OhmyuiTokens.spacing12),
            child: Align(
              alignment: isCentered
                  ? Alignment.center
                  : isAtEnd
                  ? AlignmentDirectional.centerStart
                  : AlignmentDirectional.centerEnd,
              widthFactor: 1,
              heightFactor: 1,
              child: OhmyuiBadge(
                label: account.badge,
                variant: account.badgeVariant,
                size: OhmyuiBadgeSize.xs,
              ),
            ),
          );

    if (isCentered) {
      return Column(
        mainAxisSize: MainAxisSize.min,
        spacing: OhmyuiTokens.spacing3,
        children: <Widget>[avatar, texts, ?badge],
      );
    }
    final List<Widget> parts = <Widget>[avatar, Expanded(child: texts), ?badge];
    return Row(
      crossAxisAlignment: isCurrent
          ? CrossAxisAlignment.start
          : CrossAxisAlignment.center,
      spacing: OhmyuiTokens.spacing3,
      children: isAtEnd ? parts.reversed.toList() : parts,
    );
  }

  List<Widget> _texts(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    Widget line(String text, TextStyle style, {TextAlign? align}) => Text(
      text,
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      textAlign: align,
      style: style,
    );
    final TextStyle small = _textStyle(
      theme,
      color: colors.textMuted,
      fontSize: OhmyuiTokens.fontSizeXs,
    );
    final TextStyle smaller = small.copyWith(
      fontSize: OhmyuiTokens.fontSize2xs,
    );

    return <Widget>[
      line(
        account.name,
        isCurrent
            ? _textStyle(
                theme,
                color: colors.textDefault,
                fontSize: OhmyuiTokens.fontSizeMd,
                weight: OhmyuiTokens.fontWeightBold,
                height: OhmyuiTokens.fontLineHeightTight,
              )
            : _textStyle(
                theme,
                color: colors.textDefault,
                fontSize: OhmyuiTokens.fontSizeSm,
                weight: OhmyuiTokens.fontWeightSemibold,
              ),
      ),
      if (account.email != '') line(account.email, small),
      if (account.description != '')
        line(account.description, isCurrent ? small : smaller),
      if (account.caption != '')
        isCurrent
            ? Container(
                width: double.infinity,
                margin: const EdgeInsets.only(top: OhmyuiTokens.spacing1),
                padding: const EdgeInsets.symmetric(
                  vertical: OhmyuiTokens.spacing0_5,
                  horizontal: OhmyuiTokens.spacing2,
                ),
                decoration: BoxDecoration(
                  color: theme.isDark
                      ? colors.neutral.shade200
                      : colors.neutral.shade100,
                  borderRadius: BorderRadius.circular(OhmyuiTokens.radiusSm),
                ),
                child: line(
                  account.caption,
                  smaller.copyWith(fontWeight: OhmyuiTokens.fontWeightSemibold),
                  align: TextAlign.center,
                ),
              )
            : line(account.caption, smaller),
    ];
  }
}

/// Icon and text of an action.
class ProfilePanelActionContent extends StatelessWidget {
  /// Creates the content of the row of an action.
  const ProfilePanelActionContent({
    super.key,
    required this.action,
    required this.atEnd,
  });

  /// Action to show.
  final OhmyuiProfileAction action;

  /// Whether the content is at the end of the panel.
  final bool atEnd;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final Color color = action.danger
        ? profilePanelDangerOf(theme)
        : theme.colors.textMuted;
    final List<Widget> parts = <Widget>[
      ?action.icon,
      Expanded(
        child: Text(
          action.label,
          textAlign: atEnd ? TextAlign.end : TextAlign.start,
          style: _textStyle(
            theme,
            color: color,
            fontSize: OhmyuiTokens.fontSizeMd,
            weight: OhmyuiTokens.fontWeightMedium,
          ),
        ),
      ),
    ];
    return IconTheme.merge(
      data: IconThemeData(color: color, size: OhmyuiTokens.iconSizeSm),
      child: Row(
        spacing: OhmyuiTokens.spacing2_5,
        children: atEnd ? parts.reversed.toList() : parts,
      ),
    );
  }
}
