// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file file_row.dart
// @description Row of a file in OhmyuiFileUpload: its icon, its name, its size,
// the state of its upload and the button that removes it.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../progress/progress.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'file_check.dart';
import 'upload_file.dart';

/// Measures of the row of a file.
typedef FileRowMetrics = ({
  double paddingX,
  double paddingY,
  double tile,
  double icon,
  double name,
  double meta,
});

/// Icon of the kind of a [file].
IconData fileIconOf(OhmyuiFile file) => switch (fileKind(file)) {
  FileKind.image => OhmyuiIcons.fileImage,
  FileKind.video => OhmyuiIcons.filePlay,
  FileKind.audio => OhmyuiIcons.fileHeadphone,
  FileKind.text => OhmyuiIcons.fileText,
  FileKind.archive => OhmyuiIcons.fileArchive,
  FileKind.other => OhmyuiIcons.file,
};

/// Icon on a square with a tint of its color, which fades into [background].
class IconTile extends StatelessWidget {
  /// Creates a square with an icon.
  const IconTile({
    super.key,
    required this.icon,
    required this.size,
    required this.iconSize,
    required this.color,
    required this.background,
  });

  /// The icon.
  final IconData icon;

  /// Side of the square.
  final double size;

  /// Size of the icon.
  final double iconSize;

  /// Color of the icon.
  final Color color;

  /// Color behind the square.
  final Color background;

  @override
  Widget build(BuildContext context) {
    final bool isDark = OhmyuiTheme.of(context).isDark;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: Color.lerp(background, color, isDark ? 0.24 : 0.14),
        borderRadius: BorderRadius.circular(OhmyuiTokens.radiusMd),
      ),
      child: SizedBox.square(
        dimension: size,
        child: Icon(icon, size: iconSize, color: color),
      ),
    );
  }
}

/// File with the state of its upload.
class FileRow extends StatelessWidget {
  /// Creates a row.
  const FileRow({
    super.key,
    required this.item,
    required this.metrics,
    required this.color,
    required this.progressVariant,
    required this.onRemoved,
  });

  static const double _border = OhmyuiTokens.borderWidthXs;

  /// The file and its state.
  final OhmyuiFileUploadItem item;

  /// Measures of the row.
  final FileRowMetrics metrics;

  /// Colors of the icon and of the focus ring.
  final OhmyuiColorSet color;

  /// Color of the progress bar.
  final OhmyuiProgressVariant progressVariant;

  /// Called when the button is pressed, with whether a pointer did it. When
  /// null, there is no button.
  final ValueChanged<bool>? onRemoved;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final OhmyuiFileUploadMessages texts = OhmyuiI18n.of(context).fileUpload;
    final Map<String, Object> name = <String, Object>{'name': item.file.name};
    final bool isUploading = item.status == OhmyuiFileUploadStatus.uploading;
    final String size = formatFileSize(
      item.file.size,
      OhmyuiI18n.languageOf(context),
    );
    final String status = fileStatusText(item, texts);
    final Color background = theme.isDark
        ? colors.neutral.shade100
        : colors.neutral.shade0;
    final double target = math.max(
      OhmyuiTokens.controlTargetMin + metrics.paddingX,
      touchTargetSize,
    );
    // Part of the button that is on the side of the texts.
    final double overhang =
        target - OhmyuiTokens.controlTargetMin - metrics.paddingX;

    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: background,
        borderColor: item.status == OhmyuiFileUploadStatus.error
            ? colors.error.strong
            : colors.borderDefault,
        borderWidth: _border,
      ),
      child: Padding(
        padding: const EdgeInsets.all(_border),
        child: Row(
          children: <Widget>[
            Expanded(
              child: Semantics(
                container: true,
                label: <String>[
                  if (isUploading)
                    interpolate(texts.progress, name)
                  else
                    item.file.name,
                  size,
                  status,
                ].where((String text) => text != '').join(', '),
                child: ExcludeSemantics(
                  child: Padding(
                    padding: EdgeInsetsDirectional.only(
                      top: metrics.paddingY,
                      bottom: metrics.paddingY,
                      start: metrics.paddingX,
                      end: onRemoved == null
                          ? metrics.paddingX
                          : math.max(0, OhmyuiTokens.spacing3 - overhang),
                    ),
                    child: Row(
                      spacing: OhmyuiTokens.spacing3,
                      children: <Widget>[
                        IconTile(
                          icon: _icon,
                          size: metrics.tile,
                          iconSize: metrics.icon,
                          color: _stateColorOf(colors) ?? color.strong,
                          background: background,
                        ),
                        Expanded(child: _texts(theme, size, status)),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            if (onRemoved case final ValueChanged<bool> onRemoved)
              Pressable(
                label: interpolate(texts.remove, name),
                onPressed: (Offset? position) => onRemoved(position != null),
                builder: (BuildContext context, Set<WidgetState> states) =>
                    SizedBox(
                      width: target,
                      child: Align(
                        alignment: AlignmentDirectional.centerEnd,
                        heightFactor: 1,
                        child: Padding(
                          padding: EdgeInsetsDirectional.only(
                            end: metrics.paddingX,
                          ),
                          child: _removeIcon(theme, states),
                        ),
                      ),
                    ),
              ),
          ],
        ),
      ),
    );
  }

  /// Color of the end of the upload, or null before it.
  Color? _stateColorOf(OhmyuiColors colors) => switch (item.status) {
    OhmyuiFileUploadStatus.done => colors.success.strong,
    OhmyuiFileUploadStatus.error => colors.error.strong,
    _ => null,
  };

  IconData get _icon => switch (item.status) {
    OhmyuiFileUploadStatus.done => OhmyuiIcons.circleCheck,
    OhmyuiFileUploadStatus.error => OhmyuiIcons.circleExclamationPoint,
    _ => fileIconOf(item.file),
  };

  Widget _texts(OhmyuiThemeData theme, String size, String status) {
    final Color? stateColor = _stateColorOf(theme.colors);
    TextStyle style(double fontSize, Color color, {bool isStrong = false}) =>
        TextStyle(
          color: color,
          fontFamily: theme.bodyFontFamily,
          fontSize: fontSize,
          fontWeight: isStrong
              ? OhmyuiTokens.fontWeightMedium
              : OhmyuiTokens.fontWeightRegular,
          fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
          height: OhmyuiTokens.fontLineHeightTight,
          leadingDistribution: TextLeadingDistribution.even,
          decoration: TextDecoration.none,
        );
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OhmyuiTokens.spacing1,
      children: <Widget>[
        Text(
          item.file.name,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: style(metrics.name, theme.colors.textDefault, isStrong: true),
        ),
        Wrap(
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            Text(size, style: style(metrics.meta, theme.colors.textSubtle)),
            if (status != '')
              Text(
                status,
                style: style(
                  metrics.meta,
                  stateColor ?? theme.colors.textSubtle,
                  isStrong: stateColor != null,
                ),
              ),
          ],
        ),
        if (item.status == OhmyuiFileUploadStatus.uploading)
          OhmyuiProgress(
            value: item.progress,
            variant: progressVariant,
            size: OhmyuiProgressSize.xs,
          ),
      ],
    );
  }

  Widget _removeIcon(OhmyuiThemeData theme, Set<WidgetState> states) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusXs,
        color: !isActive
            ? null
            : theme.isDark
            ? neutral.shade300
            : neutral.shade100,
        ringColor: states.contains(WidgetState.focused) ? color.focus : null,
        ringWidth: OhmyuiTokens.borderWidthSm,
        ringOffset: OhmyuiTokens.spacingPx,
      ),
      child: SizedBox.square(
        dimension: OhmyuiTokens.controlTargetMin,
        child: Icon(
          OhmyuiIcons.x,
          size: metrics.icon,
          color: !isActive
              ? theme.colors.textSubtle
              : theme.isDark
              ? neutral.shade800
              : neutral.shade700,
        ),
      ),
    );
  }
}
