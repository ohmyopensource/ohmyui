// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file copy_button.dart
// @description OhmyuiCopyButton: a button that copies a text to the clipboard
// and shows for a moment that it did, in three looks, eight colors and four
// sizes.

import 'dart:async';

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';

/// Color of an [OhmyuiCopyButton].
enum OhmyuiCopyButtonVariant {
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

/// Look of an [OhmyuiCopyButton].
enum OhmyuiCopyButtonAppearance {
  /// Without a background.
  ghost,

  /// With a border.
  outline,

  /// With a background.
  filled,
}

/// Size of an [OhmyuiCopyButton].
enum OhmyuiCopyButtonSize {
  /// 28 pixels high.
  xs,

  /// 34 pixels high.
  sm,

  /// 42 pixels high.
  md,

  /// 52 pixels high.
  lg,
}

/// Button that copies a text to the clipboard.
///
/// After a tap it shows a check, or a cross when the copy fails, for a
/// [timeout], and screen readers read the result.
///
/// ```dart
/// OhmyuiCopyButton(value: student.id, label: 'Copy the student ID')
/// ```
class OhmyuiCopyButton extends StatefulWidget {
  /// Creates a button that copies [value].
  const OhmyuiCopyButton({
    super.key,
    required this.value,
    this.label = '',
    this.copiedLabel = '',
    this.showLabel = false,
    this.appearance = OhmyuiCopyButtonAppearance.ghost,
    this.variant = OhmyuiCopyButtonVariant.neutral,
    this.size = OhmyuiCopyButtonSize.sm,
    this.timeout = const Duration(seconds: 2),
    this.disabled = false,
    this.focusNode,
    this.onCopied,
    this.onFailed,
  });

  /// Text to copy.
  final String value;

  /// Text of the button, or its name for screen readers without [showLabel].
  /// When empty, "Copy" in the language of the application.
  final String label;

  /// Text of the button after a copy. When empty, "Copied" in the language of
  /// the application.
  final String copiedLabel;

  /// Whether the text of the button is visible next to the icon.
  final bool showLabel;

  /// Look of the button.
  final OhmyuiCopyButtonAppearance appearance;

  /// Color of the button.
  final OhmyuiCopyButtonVariant variant;

  /// Size of the button.
  final OhmyuiCopyButtonSize size;

  /// Time during which the button shows the result.
  final Duration timeout;

  /// Whether the button is disabled.
  final bool disabled;

  /// Focus of the button.
  final FocusNode? focusNode;

  /// Called with the text after it has been copied.
  final ValueChanged<String>? onCopied;

  /// Called with the error when the copy fails.
  final ValueChanged<Object>? onFailed;

  @override
  State<OhmyuiCopyButton> createState() => _OhmyuiCopyButtonState();
}

/// What the button shows.
enum _CopyState { idle, copied, failed }

typedef _CopyMetrics = ({
  double height,
  double padding,
  double fontSize,
  double iconSize,
});

class _OhmyuiCopyButtonState extends State<OhmyuiCopyButton> {
  _CopyState _state = _CopyState.idle;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _copy() async {
    final String value = widget.value;
    Object? failure;
    try {
      await Clipboard.setData(ClipboardData(text: value));
    } on Object catch (error) {
      failure = error;
    }
    if (!mounted) return;
    _show(failure == null ? _CopyState.copied : _CopyState.failed);
    if (failure == null) {
      widget.onCopied?.call(value);
    } else {
      widget.onFailed?.call(failure);
    }
  }

  /// Shows a result for a while.
  void _show(_CopyState result) {
    _timer?.cancel();
    setState(() => _state = result);
    _timer = Timer(widget.timeout, () {
      setState(() => _state = _CopyState.idle);
    });
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiCopyButtonMessages texts = OhmyuiI18n.of(context).copyButton;
    final String name = widget.label != '' ? widget.label : texts.copy;
    return Align(
      // It keeps its width where the container asks to fill it.
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: Pressable(
        // The name stays the same, and the result is the state of the button.
        label: name,
        value: switch (_state) {
          _CopyState.idle => '',
          _CopyState.copied => texts.copiedMessage,
          _CopyState.failed => texts.failed,
        },
        semantics: SemanticsProperties(
          button: true,
          liveRegion: _state == _CopyState.idle ? null : true,
        ),
        focusNode: widget.focusNode,
        onPressed: widget.disabled ? null : (Offset? position) => _copy(),
        builder: (BuildContext context, Set<WidgetState> states) => Opacity(
          opacity: widget.disabled ? 0.5 : 1,
          child: _surface(OhmyuiTheme.of(context), states, switch (_state) {
            _CopyState.idle => name,
            _CopyState.copied =>
              widget.copiedLabel != '' ? widget.copiedLabel : texts.copied,
            _CopyState.failed => texts.failedShort,
          }),
        ),
      ),
    );
  }

  Widget _surface(
    OhmyuiThemeData theme,
    Set<WidgetState> states,
    String visibleText,
  ) {
    final _CopyMetrics metrics = _metrics;
    final bool isFilled =
        widget.appearance == OhmyuiCopyButtonAppearance.filled;
    final (:Color strong, :Color light, :Color dark, :Color text) = _colorsOf(
      theme,
    );
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    final double tint = !isActive
        ? 0
        : theme.isDark
        ? 0.2
        : 0.12;
    final Color layer = strong.withValues(alpha: strong.a * tint);
    final Color content = isFilled ? text : strong;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: layer,
        gradient: !isFilled
            ? null
            : DiagonalGradient(
                Color.alphaBlend(layer, light),
                Color.alphaBlend(layer, dark),
              ),
        borderColor: widget.appearance == OhmyuiCopyButtonAppearance.outline
            ? strong
            : null,
        borderWidth: 1.5,
        ringColor: states.contains(WidgetState.focused)
            ? _focusOf(theme.colors)
            : null,
        ringOffset: 0,
      ),
      child: ConstrainedBox(
        constraints: BoxConstraints(
          minWidth: metrics.height,
          minHeight: metrics.height,
        ),
        child: Padding(
          padding: EdgeInsets.symmetric(
            horizontal: widget.showLabel ? metrics.padding : 0,
          ),
          child: Center(
            widthFactor: 1,
            heightFactor: 1,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: 0.375 * metrics.fontSize,
              children: <Widget>[
                Icon(
                  switch (_state) {
                    _CopyState.idle => OhmyuiIcons.copy,
                    _CopyState.copied => OhmyuiIcons.check,
                    _CopyState.failed => OhmyuiIcons.x,
                  },
                  size: metrics.iconSize,
                  color: content,
                ),
                if (widget.showLabel)
                  Flexible(
                    child: Text(
                      visibleText,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        color: content,
                        fontFamily: theme.bodyFontFamily,
                        fontSize: metrics.fontSize,
                        fontWeight: OhmyuiTokens.fontWeightSemibold,
                        height: OhmyuiTokens.fontLineHeightSnug,
                        leadingDistribution: TextLeadingDistribution.even,
                        decoration: TextDecoration.none,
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

  _CopyMetrics get _metrics => switch (widget.size) {
    OhmyuiCopyButtonSize.xs => (
      height: OhmyuiTokens.controlHeightXs,
      padding: OhmyuiTokens.spacing2,
      fontSize: OhmyuiTokens.fontSizeXs,
      iconSize: OhmyuiTokens.iconSizeSm,
    ),
    OhmyuiCopyButtonSize.sm => (
      height: OhmyuiTokens.controlHeightSm,
      padding: OhmyuiTokens.spacing2_5,
      fontSize: OhmyuiTokens.fontSizeSm,
      iconSize: OhmyuiTokens.iconSizeMd,
    ),
    OhmyuiCopyButtonSize.md => (
      height: OhmyuiTokens.controlHeightMd,
      padding: OhmyuiTokens.spacing3,
      fontSize: OhmyuiTokens.fontSizeMd,
      iconSize: OhmyuiTokens.iconSizeLg,
    ),
    OhmyuiCopyButtonSize.lg => (
      height: OhmyuiTokens.controlHeightLg,
      padding: OhmyuiTokens.spacing4,
      fontSize: OhmyuiTokens.fontSizeLg,
      iconSize: OhmyuiTokens.iconSizeXl,
    ),
  };

  /// Colors of the button. The ones of a result win over the variant.
  ({Color strong, Color light, Color dark, Color text}) _colorsOf(
    OhmyuiThemeData theme,
  ) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet? color = switch (_state) {
      _CopyState.idle => _variantOf(colors),
      _CopyState.copied => colors.success,
      _CopyState.failed => colors.error,
    };
    if (color != null) {
      return (
        strong: color.strong,
        light: color.light,
        dark: color.dark,
        text: color.text,
      );
    }
    final Color gray = theme.isDark
        ? colors.neutral.shade300
        : colors.neutral.shade200;
    return (
      strong: colors.textMuted,
      light: gray,
      dark: gray,
      text: colors.textDefault,
    );
  }

  Color _focusOf(OhmyuiColors colors) =>
      _variantOf(colors)?.focus ?? colors.ghostFocus;

  /// Colors of the variant, or null for gray.
  OhmyuiColorSet? _variantOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiCopyButtonVariant.primary => colors.primary,
    OhmyuiCopyButtonVariant.secondary => colors.secondary,
    OhmyuiCopyButtonVariant.tertiary => colors.tertiary,
    OhmyuiCopyButtonVariant.success => colors.success,
    OhmyuiCopyButtonVariant.warning => colors.warning,
    OhmyuiCopyButtonVariant.error => colors.error,
    OhmyuiCopyButtonVariant.info => colors.info,
    OhmyuiCopyButtonVariant.neutral => null,
  };
}
