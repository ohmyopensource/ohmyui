// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_row.dart
// @description Rows of the command palette: a command with its icon, the
// commands that lead to it, its description and its shortcut, and the name of a
// group.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../kbd/kbd.dart';
import '../listbox/listbox.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'command.dart';
import 'command_list.dart';
import 'hotkey.dart';
import 'palette_style.dart';

/// Text of a command for screen readers.
String commandText(CommandOption option, OhmyuiCommandPaletteMessages texts) {
  final OhmyuiCommand command = option.command;
  return <String>[
    ...option.trail,
    command.label,
    if (command.children != null) texts.more,
    command.description,
    if (command.children == null) splitKeys(command.shortcut).join(' + '),
  ].where((String text) => text != '').join(', ');
}

/// A command of the list.
class CommandRow extends StatelessWidget {
  /// Creates a row.
  const CommandRow({
    super.key,
    required this.option,
    required this.isActive,
    required this.node,
    required this.colors,
    required this.metrics,
    required this.onHovered,
    required this.onPressed,
  });

  /// Width of the bar beside the highlighted command.
  static const double _barWidth = 3;

  /// The command.
  final CommandOption option;

  /// Whether the command is highlighted.
  final bool isActive;

  /// Node that tells where the row is. The focus stays in the field.
  final FocusNode node;

  /// Colors of the palette.
  final PaletteColors colors;

  /// Measures of the palette.
  final PaletteMetrics metrics;

  /// Called when the mouse moves over the command.
  final VoidCallback onHovered;

  /// Called when the user chooses the command.
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiCommand command = option.command;
    final double em = metrics.text;
    // On the tint the lighter texts keep their contrast.
    final Color subtle = isActive
        ? theme.colors.textMuted
        : theme.colors.textSubtle;
    return MouseRegion(
      onHover: command.disabled || isActive ? null : (_) => onHovered(),
      child: Pressable(
        label: commandText(option, OhmyuiI18n.of(context).commandPalette),
        semantics: SemanticsProperties(button: true, selected: isActive),
        focusable: false,
        focusNode: node,
        onPressed: command.disabled ? null : (Offset? position) => onPressed(),
        builder: (BuildContext context, Set<WidgetState> states) => Opacity(
          opacity: command.disabled ? 0.45 : 1,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusMd,
              color: isActive || states.contains(WidgetState.pressed)
                  ? colors.tint
                  : null,
            ),
            child: Stack(
              fit: StackFit.passthrough,
              children: <Widget>[
                if (isActive)
                  PositionedDirectional(
                    start: 0,
                    top: 0.5 * em,
                    bottom: 0.5 * em,
                    width: _barWidth,
                    child: DecoratedBox(
                      decoration: ShapeDecoration(
                        color: colors.accent,
                        shape: const StadiumBorder(),
                      ),
                    ),
                  ),
                ConstrainedBox(
                  constraints: BoxConstraints(
                    minHeight: math.max(metrics.row, touchTargetSize),
                  ),
                  child: Padding(
                    padding: EdgeInsets.symmetric(
                      vertical: 0.35 * em,
                      horizontal: 0.75 * em,
                    ),
                    child: Row(
                      spacing: 0.75 * em,
                      children: <Widget>[
                        if (command.icon case final Widget icon)
                          _tile(icon, subtle),
                        Expanded(child: _texts(context, theme, subtle)),
                        ?_end(context, subtle),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _tile(Widget icon, Color subtle) => DecoratedBox(
    decoration: BoxDecoration(
      color: isActive ? colors.iconTint : colors.tile,
      borderRadius: BorderRadius.circular(OhmyuiTokens.radiusSm),
    ),
    child: SizedBox.square(
      dimension: metrics.tile,
      child: Center(
        child: IconTheme.merge(
          data: IconThemeData(
            size: metrics.icon,
            color: isActive ? colors.strong : subtle,
          ),
          child: icon,
        ),
      ),
    ),
  );

  Widget _texts(BuildContext context, OhmyuiThemeData theme, Color subtle) {
    final double em = metrics.text;
    final TextStyle light = TextStyle(color: subtle);
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 0.1 * em,
      children: <Widget>[
        Text.rich(
          TextSpan(
            children: <InlineSpan>[
              for (final String step in option.trail) ...<InlineSpan>[
                TextSpan(text: '$step ', style: light),
                WidgetSpan(
                  alignment: PlaceholderAlignment.middle,
                  child: Icon(
                    _pageIconOf(context),
                    size: 0.9 * em,
                    color: subtle,
                  ),
                ),
                const TextSpan(text: ' '),
              ],
              for (final LabelPart part in option.parts)
                TextSpan(
                  text: part.text,
                  style: part.isMatch
                      ? const TextStyle(fontWeight: OhmyuiTokens.fontWeightBold)
                      : null,
                ),
            ],
          ),
          style: paletteTextStyle(theme, em, theme.colors.textDefault),
        ),
        if (option.command.description != '')
          Text(
            option.command.description,
            style: paletteTextStyle(theme, 0.85 * em, subtle),
          ),
      ],
    );
  }

  /// The arrow of a command that opens a page, or the keys of a shortcut.
  Widget? _end(BuildContext context, Color subtle) {
    if (option.command.children != null) {
      return Icon(_pageIconOf(context), size: metrics.icon, color: subtle);
    }
    final List<String> keys = splitKeys(option.command.shortcut);
    return keys.isEmpty ? null : OhmyuiKbd(keys, size: metrics.keys);
  }

  static IconData _pageIconOf(BuildContext context) =>
      Directionality.of(context) == TextDirection.ltr
      ? OhmyuiIcons.chevronRight
      : OhmyuiIcons.chevronLeft;
}

/// Name of a group of commands.
class CommandGroupName extends StatelessWidget {
  /// Creates a name.
  const CommandGroupName(this.name, {super.key});

  /// The name.
  final String name;

  @override
  Widget build(BuildContext context) {
    const double em = OhmyuiTokens.fontSizeXs;
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return Semantics(
      container: true,
      header: true,
      label: name,
      child: ExcludeSemantics(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(
            0.75 * em,
            0.75 * em,
            0.75 * em,
            0.35 * em,
          ),
          child: Text(
            name.toUpperCase(),
            style: paletteTextStyle(
              theme,
              em,
              theme.colors.textSubtle,
              weight: OhmyuiTokens.fontWeightSemibold,
            ).copyWith(letterSpacing: OhmyuiTokens.fontLetterSpacingWider * em),
          ),
        ),
      ),
    );
  }
}
