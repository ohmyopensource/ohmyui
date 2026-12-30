// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file composer_parts.dart
// @description Parts of a composer around its field: the bar of the reply or of
// the edit, the attached files with their upload, and the send button.

import 'package:flutter/widgets.dart';

import '../file_upload/file_check.dart';
import '../file_upload/file_row.dart';
import '../file_upload/upload_file.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../progress/progress.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/round_button.dart';
import '../utils/shrink_column.dart';
import 'composer_data.dart';

/// Colors of a composer.
typedef ComposerColors = ({
  Color light,
  Color dark,
  Color onLight,
  Color strong,
  Color focus,
  double hover,
});

/// Measures of a composer.
typedef ComposerMetrics = ({
  double padding,
  double button,
  double icon,
  double fieldPadding,
  double text,
  double small,
});

/// A [color] as thin as the one of the mouse over a button.
Color composerLayer(ComposerColors colors, Color color) =>
    color.withValues(alpha: color.a * colors.hover);

/// Style of the small texts of a composer.
TextStyle composerTextStyle(
  OhmyuiThemeData theme,
  double fontSize,
  Color color, {
  FontWeight weight = OhmyuiTokens.fontWeightRegular,
}) => TextStyle(
  color: color,
  fontFamily: theme.bodyFontFamily,
  fontSize: fontSize,
  fontWeight: weight,
  fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
  height: OhmyuiTokens.fontLineHeightSnug,
  leadingDistribution: TextLeadingDistribution.even,
  decoration: TextDecoration.none,
);

/// Round button with an icon in a composer.
class ComposerButton extends StatelessWidget {
  /// Creates a button.
  const ComposerButton({
    super.key,
    required this.icon,
    required this.label,
    this.size = OhmyuiTokens.controlTargetMin,
    this.iconSize = OhmyuiTokens.iconSizeSm,
    required this.colors,
    required this.onPressed,
  });

  /// The icon.
  final IconData icon;

  /// Name that screen readers read.
  final String label;

  /// Side of the button.
  final double size;

  /// Side of the icon.
  final double iconSize;

  /// Colors of the composer.
  final ComposerColors colors;

  /// Called on a tap. When null, the button is disabled.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) => RoundButton(
    label: label,
    icon: icon,
    size: size,
    iconSize: iconSize,
    iconColor: OhmyuiTheme.of(context).colors.textSubtle,
    color: colors.strong.withValues(alpha: 0),
    activeColor: composerLayer(colors, colors.strong),
    ringColor: colors.focus,
    onPressed: onPressed,
  );
}

/// Button that sends the message, in the gradient of the color.
class ComposerSendButton extends StatelessWidget {
  /// Creates a button.
  const ComposerSendButton({
    super.key,
    required this.label,
    required this.colors,
    required this.metrics,
    required this.onPressed,
  });

  /// Name that screen readers read.
  final String label;

  /// Colors of the composer.
  final ComposerColors colors;

  /// Measures of the composer.
  final ComposerMetrics metrics;

  /// Called on a tap. When null, the button is disabled.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final VoidCallback? onPressed = this.onPressed;
    return Pressable(
      label: label,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        Color shown(Color color) => isActive
            ? Color.alphaBlend(composerLayer(colors, colors.strong), color)
            : color;
        return Opacity(
          opacity: onPressed == null ? 0.5 : 1,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusFull,
              gradient: DiagonalGradient(
                shown(colors.light),
                shown(colors.dark),
              ),
              ringColor: states.contains(WidgetState.focused)
                  ? colors.focus
                  : null,
              ringOffset: 0,
            ),
            child: SizedBox.square(
              dimension: metrics.button,
              child: Icon(
                OhmyuiIcons.sendHorizontal,
                size: metrics.icon,
                color: colors.onLight,
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Bar with the message that the user replies to, or that is being edited.
class ComposerContext extends StatelessWidget {
  /// Creates a bar.
  const ComposerContext({
    super.key,
    required this.icon,
    required this.title,
    required this.text,
    required this.cancelLabel,
    required this.colors,
    required this.metrics,
    required this.onCancelled,
  });

  static const double _bar = 3;

  /// Icon before the texts.
  final IconData icon;

  /// What the user is doing.
  final String title;

  /// Text of the message. When empty, there is only the [title].
  final String text;

  /// Name of the button that cancels.
  final String cancelLabel;

  /// Colors of the composer.
  final ComposerColors colors;

  /// Measures of the composer.
  final ComposerMetrics metrics;

  /// Called when the user cancels. When null, there is no button.
  final VoidCallback? onCancelled;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return ClipRRect(
      borderRadius: BorderRadius.circular(OhmyuiTokens.radiusSm),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: theme.colors.surfaceSubtle,
          border: BorderDirectional(
            start: BorderSide(color: colors.strong, width: _bar),
          ),
        ),
        child: Padding(
          padding: const EdgeInsetsDirectional.only(
            start: _bar + OhmyuiTokens.spacing2_5,
            end: OhmyuiTokens.spacing1,
          ),
          child: Row(
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              Icon(icon, size: OhmyuiTokens.iconSizeMd, color: colors.strong),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    vertical: OhmyuiTokens.spacing1,
                  ),
                  child: MergeSemantics(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(
                          title,
                          style: composerTextStyle(
                            theme,
                            metrics.small,
                            colors.strong,
                            weight: OhmyuiTokens.fontWeightSemibold,
                          ),
                        ),
                        if (text != '')
                          Text(
                            text,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: composerTextStyle(
                              theme,
                              metrics.small,
                              theme.colors.textSubtle,
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ),
              if (onCancelled case final VoidCallback onCancelled)
                ComposerButton(
                  icon: OhmyuiIcons.x,
                  label: cancelLabel,
                  colors: colors,
                  onPressed: onCancelled,
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// File attached to the message, with its upload.
class ComposerFile extends StatelessWidget {
  /// Creates a file.
  const ComposerFile({
    super.key,
    required this.attachment,
    required this.colors,
    required this.metrics,
    required this.progressVariant,
    required this.onRemoved,
  });

  static const double _maxWidth = 256;
  static const double _tile = OhmyuiTokens.spacing8;
  static const double _border = OhmyuiTokens.borderWidthXs;

  /// Width of the bar of the upload under a short name.
  static const double _barWidth = 96;

  /// The file.
  final OhmyuiChatComposerAttachment attachment;

  /// Colors of the composer.
  final ComposerColors colors;

  /// Measures of the composer.
  final ComposerMetrics metrics;

  /// Color of the bar of the upload.
  final OhmyuiProgressVariant progressVariant;

  /// Called when the user removes the file. When null, there is no button.
  final VoidCallback? onRemoved;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiChatComposerMessages texts = OhmyuiI18n.of(context)
        .chatComposer;
    final OhmyuiFile file = attachment.file;
    final Map<String, Object> name = <String, Object>{'name': file.name};
    final double? progress = attachment.progress;
    final bool isUploading =
        attachment.status == OhmyuiFileUploadStatus.uploading;
    final bool hasFailed = attachment.status == OhmyuiFileUploadStatus.error;
    final Color error = theme.colors.error.strong;
    final String details = !hasFailed
        ? formatFileSize(file.size, OhmyuiI18n.languageOf(context))
        : attachment.errorMessage != ''
        ? attachment.errorMessage
        : texts.failed;

    return ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: _maxWidth),
      child: CustomPaint(
        painter: SurfacePainter(
          radius: OhmyuiTokens.radiusMd,
          color: theme.colors.surfaceSubtle,
          borderColor: hasFailed ? error : theme.colors.borderDefault,
          borderWidth: _border,
        ),
        child: Padding(
          padding: const EdgeInsetsDirectional.only(
            top: _border,
            bottom: _border,
            start: _border + OhmyuiTokens.spacing1_5,
            end: _border + OhmyuiTokens.spacing1,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              Flexible(
                child: Semantics(
                  container: true,
                  label: <String>[
                    if (isUploading)
                      interpolate(texts.uploading, name)
                    else
                      file.name,
                    if (isUploading && progress != null)
                      '${progress.clamp(0, 100).round()}%'
                    else
                      details,
                  ].join(', '),
                  child: ExcludeSemantics(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        vertical: OhmyuiTokens.spacing1,
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        spacing: OhmyuiTokens.spacing2,
                        children: <Widget>[
                          _picture(hasFailed ? error : colors.strong),
                          Flexible(
                            child: ShrinkColumn(
                              spacing: OhmyuiTokens.spacing0_5,
                              children: <Widget>[
                                Text(
                                  file.name,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: composerTextStyle(
                                    theme,
                                    metrics.small,
                                    theme.colors.textDefault,
                                    weight: OhmyuiTokens.fontWeightSemibold,
                                  ),
                                ),
                                Text(
                                  details,
                                  style: composerTextStyle(
                                    theme,
                                    metrics.small,
                                    hasFailed ? error : theme.colors.textSubtle,
                                  ),
                                ),
                                if (isUploading)
                                  ConstrainedBox(
                                    constraints: const BoxConstraints(
                                      maxWidth: _barWidth,
                                    ),
                                    child: OhmyuiProgress(
                                      value: progress,
                                      variant: progressVariant,
                                      size: OhmyuiProgressSize.xs,
                                    ),
                                  ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              if (onRemoved case final VoidCallback onRemoved)
                ComposerButton(
                  icon: OhmyuiIcons.x,
                  label: interpolate(texts.remove, name),
                  colors: colors,
                  onPressed: onRemoved,
                ),
            ],
          ),
        ),
      ),
    );
  }

  /// Preview of the file, or the icon of its kind.
  Widget _picture(Color color) {
    final bool hasFailed = attachment.status == OhmyuiFileUploadStatus.error;
    final Widget icon = DecoratedBox(
      decoration: BoxDecoration(
        color: composerLayer(colors, color),
        borderRadius: BorderRadius.circular(OhmyuiTokens.radiusSm),
      ),
      child: SizedBox.square(
        dimension: _tile,
        child: Icon(
          hasFailed
              ? OhmyuiIcons.circleExclamationPoint
              : fileIconOf(attachment.file),
          size: OhmyuiTokens.iconSizeMd,
          color: color,
        ),
      ),
    );
    final ImageProvider<Object>? preview = attachment.preview;
    if (preview == null || hasFailed) return icon;
    return ClipRRect(
      borderRadius: BorderRadius.circular(OhmyuiTokens.radiusSm),
      child: Image(
        image: preview,
        width: _tile,
        height: _tile,
        fit: BoxFit.cover,
        errorBuilder: (
          BuildContext context,
          Object error,
          StackTrace? stackTrace,
        ) => icon,
      ),
    );
  }
}
