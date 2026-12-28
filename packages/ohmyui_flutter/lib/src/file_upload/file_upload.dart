// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file file_upload.dart
// @description OhmyuiFileUpload: an area to choose files, or to drop them where
// the application has a plugin for it, with the list of the chosen files, their
// size and the state of their upload, and the check of the type, of the size
// and of the number, in seven colors and three sizes. The application passes
// the picker.

import 'dart:math' as math;
import 'dart:ui' show PathMetric;

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../button/button.dart';
import '../field/field_box.dart';
import '../field/field_feedback.dart';
import '../field/field_frame.dart';
import '../field/field_texts.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../progress/progress.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'file_check.dart';
import 'file_row.dart';
import 'upload_file.dart';

/// Color of an [OhmyuiFileUpload].
enum OhmyuiFileUploadVariant {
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

/// Size of the area and of the list of an [OhmyuiFileUpload].
enum OhmyuiFileUploadSize {
  /// Small.
  sm,

  /// Medium.
  md,

  /// Large.
  lg,
}

/// What a plugin tells an [OhmyuiFileUpload] when files are dragged on it.
@immutable
class OhmyuiFileDrop {
  /// Creates the functions to call.
  const OhmyuiFileDrop({
    required this.onEntered,
    required this.onExited,
    required this.onDropped,
  });

  /// To call when files come over the area.
  final VoidCallback onEntered;

  /// To call when they leave it.
  final VoidCallback onExited;

  /// To call with the files dropped on the area.
  final ValueChanged<List<OhmyuiFile>> onDropped;
}

/// Area to choose files, with the list of the chosen ones.
///
/// The package has no plugin of its own: [pickFiles] opens the picker of the
/// application, for example with `file_selector` on Android and iOS. The README
/// has the whole code. The widget does not upload either: the application
/// uploads the files that [onAdded] gets, and shows how it goes with the
/// `status` and the `progress` of its [items].
///
/// The application keeps the list: [onChanged] gets the new one, and the widget
/// shows it when it is built again with it. A file that does not follow
/// [accept], [maxSize] or [maxFiles] is not added, and a message tells why.
///
/// ```dart
/// OhmyuiFileUpload(
///   label: 'Documents',
///   accept: const <String>['.pdf', 'image/*'],
///   multiple: true,
///   items: items,
///   pickFiles: pickDocuments,
///   onChanged: (List<OhmyuiFileUploadItem> value) =>
///       setState(() => items = value),
/// )
/// ```
class OhmyuiFileUpload extends StatefulWidget {
  /// Creates an area to choose files.
  const OhmyuiFileUpload({
    super.key,
    required this.items,
    this.accept = const <String>[],
    this.multiple = false,
    this.maxSize,
    this.maxFiles,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiFileUploadVariant.primary,
    this.size = OhmyuiFileUploadSize.md,
    this.disabled = false,
    this.required = false,
    required this.pickFiles,
    this.dropBuilder,
    required this.onChanged,
    this.onAdded,
    this.onRemoved,
    this.onRejected,
  });

  /// Chosen files, with the state of their upload.
  final List<OhmyuiFileUploadItem> items;

  /// Accepted types: extensions (`.pdf`), MIME types (`image/png`) and groups
  /// (`image/*`). When empty, every type.
  final List<String> accept;

  /// Whether the user can choose more files. Without it, a new file takes the
  /// place of the old one.
  final bool multiple;

  /// Largest size of a file in bytes. When null, there is no limit.
  final int? maxSize;

  /// Highest number of files with [multiple]. When null, there is no limit.
  final int? maxFiles;

  /// Text above the area.
  final String label;

  /// Name that screen readers read without a [label].
  final String semanticLabel;

  /// Help text below the area, such as the accepted types. An error or success
  /// message replaces it.
  final String hint;

  /// Error message below the area. When set, it is in the error state.
  final String errorMessage;

  /// Success message below the area. When set without an error message, it is in
  /// the success state.
  final String successMessage;

  /// Color of the icons, and of the area while files are dragged on it.
  final OhmyuiFileUploadVariant variant;

  /// Size of the area and of the list.
  final OhmyuiFileUploadSize size;

  /// Whether no file can be added or removed. It is also disabled when its
  /// group is, or without [onChanged].
  final bool disabled;

  /// Whether a file is required.
  final bool required;

  /// Opens the picker of the application, and returns the files that the user
  /// chooses, or an empty list.
  final Future<List<OhmyuiFile>> Function() pickFiles;

  /// Builds the area around its content, with a plugin that tells `drop` when
  /// files are dragged on it. When null, the user can only choose the files.
  final Widget Function(
    BuildContext context,
    OhmyuiFileDrop drop,
    Widget child,
  )?
  dropBuilder;

  /// Called with the list when the user adds or removes a file.
  final ValueChanged<List<OhmyuiFileUploadItem>>? onChanged;

  /// Called after [onChanged] with the files that were added, to upload them.
  final ValueChanged<List<OhmyuiFile>>? onAdded;

  /// Called after [onChanged] with a file that the user removed, or that a new
  /// one replaced, to stop or undo its upload.
  final ValueChanged<OhmyuiFileUploadItem>? onRemoved;

  /// Called with the files that were not added, and why.
  final ValueChanged<List<OhmyuiFileRejection>>? onRejected;

  @override
  State<OhmyuiFileUpload> createState() => _OhmyuiFileUploadState();
}

class _OhmyuiFileUploadState extends State<OhmyuiFileUpload> {
  final FocusNode _buttonNode = FocusNode();

  /// Around the buttons of the files.
  final FocusNode _listNode = FocusNode();
  bool _isPicking = false;
  bool _isHovered = false;

  /// Whether files are dragged on the area.
  bool _isDragged = false;

  /// Files that were not added the last time.
  List<OhmyuiFileRejection> _rejected = const <OhmyuiFileRejection>[];

  /// Last change that screen readers read.
  String _announcement = '';

  bool get _isDisabled =>
      widget.disabled ||
      widget.onChanged == null ||
      FieldsetScope.disabledOf(context);

  FileRules get _rules => (
    accept: widget.accept,
    multiple: widget.multiple,
    maxSize: widget.maxSize,
    maxFiles: widget.maxFiles,
  );

  @override
  void dispose() {
    _buttonNode.dispose();
    _listNode.dispose();
    super.dispose();
  }

  Future<void> _pick() async {
    if (_isPicking) return;
    _isPicking = true;
    try {
      final List<OhmyuiFile> files = await widget.pickFiles();
      if (mounted) _add(files);
    } finally {
      _isPicking = false;
    }
  }

  void _add(List<OhmyuiFile> files) {
    if (files.isEmpty || _isDisabled) return;
    final List<OhmyuiFileUploadItem> old = widget.items;
    final (:List<OhmyuiFile> accepted, :List<OhmyuiFileRejection> rejected) =
        checkFiles(files, old.length, _rules);
    setState(() => _rejected = rejected);
    if (rejected.isNotEmpty) widget.onRejected?.call(rejected);
    if (accepted.isEmpty) return;
    widget.onChanged!(<OhmyuiFileUploadItem>[
      if (widget.multiple) ...old,
      for (final OhmyuiFile file in accepted) OhmyuiFileUploadItem(file: file),
    ]);
    if (!widget.multiple) {
      for (final OhmyuiFileUploadItem item in old) {
        widget.onRemoved?.call(item);
      }
    }
    widget.onAdded?.call(accepted);
    final OhmyuiFileUploadMessages texts = OhmyuiI18n.of(context).fileUpload;
    _announce(
      accepted.length == 1
          ? interpolate(texts.addedOne, <String, Object>{
              'name': accepted.single.name,
            })
          : interpolate(texts.added, <String, Object>{
              'count': accepted.length,
            }),
    );
  }

  void _remove(int index, {required bool isWithPointer}) {
    final OhmyuiFileUploadItem item = widget.items[index];
    widget.onChanged!(<OhmyuiFileUploadItem>[
      for (final (int position, OhmyuiFileUploadItem other)
          in widget.items.indexed)
        if (position != index) other,
    ]);
    widget.onRemoved?.call(item);
    _announce(
      interpolate(
        OhmyuiI18n.of(context).fileUpload.removedOne,
        <String, Object>{'name': item.file.name},
      ),
    );
    if (isWithPointer) return;
    // The focus goes to the file that takes its place, or to the last one.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final List<FocusNode> buttons = _listNode.traversalDescendants.toList();
      (buttons.isEmpty
              ? _buttonNode
              : buttons[math.min(index, buttons.length - 1)])
          .requestFocus();
    });
  }

  void _announce(String text) {
    setState(() {
      // The same text again is read only when it changes: end it with a
      // no-break space.
      _announcement = text == _announcement ? '$text\u00A0' : text;
    });
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiFileUploadMessages texts = OhmyuiI18n.of(context).fileUpload;
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final _UploadMetrics metrics = _metricsOf(widget.size);
    final bool isDisabled = _isDisabled;
    final FieldFeedback message = FieldFeedback(
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      hintColor: theme.colors.textSubtle,
    );
    final String language = OhmyuiI18n.languageOf(context);

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.label != '' ? widget.label : widget.semanticLabel,
      isRequired: widget.required,
      validationResult: widget.errorMessage != ''
          ? SemanticsValidationResult.invalid
          : SemanticsValidationResult.none,
      child: Stack(
        fit: StackFit.passthrough,
        children: <Widget>[
          FieldFrame(
            label: widget.label,
            required: widget.required,
            footer: message.isNotEmpty ? message : null,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: OhmyuiTokens.spacing1_5,
              children: <Widget>[
                _zone(theme, texts, metrics, color, isDisabled: isDisabled),
                for (final OhmyuiFileRejection rejection in _rejected)
                  _rejection(
                    theme,
                    rejectionText(rejection, _rules, texts, language),
                  ),
                if (widget.items.isNotEmpty)
                  _list(texts, metrics, color, isDisabled: isDisabled),
              ],
            ),
          ),
          if (_announcement != '')
            PositionedDirectional(
              start: 0,
              bottom: 0,
              child: Semantics(
                container: true,
                liveRegion: true,
                label: _announcement,
                // Screen readers leave out what has no size.
                child: const SizedBox.square(dimension: 1),
              ),
            ),
        ],
      ),
    );
  }

  /// The area to choose the files.
  Widget _zone(
    OhmyuiThemeData theme,
    OhmyuiFileUploadMessages texts,
    _UploadMetrics metrics,
    OhmyuiColorSet color, {
    required bool isDisabled,
  }) {
    final OhmyuiColors colors = theme.colors;
    final bool isDark = theme.isDark;
    final FieldStatus status = FieldStatus.of(
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
    );
    final bool isDragged = _isDragged && !isDisabled;
    final bool isHovered = _isHovered && !isDisabled;
    final bool canDrop = widget.dropBuilder != null;

    final Widget zone = MouseRegion(
      cursor: isDisabled
          ? MouseCursor.defer
          : WidgetStateMouseCursor.adaptiveClickable,
      onEnter: (_) => setState(() => _isHovered = true),
      onExit: (_) => setState(() => _isHovered = false),
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        // Screen readers have the button.
        excludeFromSemantics: true,
        onTap: isDisabled ? null : _pick,
        child: CustomPaint(
          painter: _ZonePainter(
            color: isDragged
                ? Color.lerp(
                    colors.surfaceSubtle,
                    color.strong,
                    isDark ? 0.14 : 0.08,
                  )!
                : !isHovered
                ? colors.surfaceSubtle
                : isDark
                ? colors.neutral.shade200
                : colors.neutral.shade100,
            borderColor: isDragged
                ? color.strong
                : switch (status) {
                    FieldStatus.error => colors.error.strong,
                    FieldStatus.success => colors.success.strong,
                    FieldStatus.none =>
                      isHovered
                          ? colors.borderControlHover
                          : colors.borderControl,
                  },
            isDashed: !isDragged,
          ),
          child: Padding(
            padding: EdgeInsets.all(metrics.padding + _ZonePainter.width),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              spacing: OhmyuiTokens.spacing2,
              children: <Widget>[
                IconTile(
                  icon: OhmyuiIcons.cloudUpload,
                  size: metrics.tile,
                  iconSize: metrics.icon,
                  color: color.strong,
                  background: isDark
                      ? colors.neutral.shade100
                      : colors.neutral.shade0,
                ),
                if (canDrop) ...<Widget>[
                  _zoneText(
                    theme,
                    isDragged
                        ? texts.dropping
                        : widget.multiple
                        ? texts.dropMultiple
                        : texts.dropSingle,
                    fontSize: metrics.title,
                    isTitle: true,
                  ),
                  _zoneText(
                    theme,
                    texts.or,
                    fontSize: OhmyuiTokens.fontSizeSm,
                    isTitle: false,
                  ),
                ],
                IntrinsicWidth(
                  child: OhmyuiButton(
                    label: widget.multiple
                        ? texts.chooseMultiple
                        : texts.chooseSingle,
                    variant: OhmyuiButtonVariant.outline,
                    size: metrics.button,
                    icon: const Icon(OhmyuiIcons.upload),
                    focusNode: _buttonNode,
                    disabled: isDisabled,
                    onPressed: _pick,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
    return Opacity(
      opacity: isDisabled ? 0.65 : 1,
      child:
          widget.dropBuilder?.call(
            context,
            OhmyuiFileDrop(
              onEntered: () => setState(() => _isDragged = true),
              onExited: () => setState(() => _isDragged = false),
              onDropped: (List<OhmyuiFile> files) {
                setState(() => _isDragged = false);
                _add(files);
              },
            ),
            zone,
          ) ??
          zone,
    );
  }

  Widget _zoneText(
    OhmyuiThemeData theme,
    String text, {
    required double fontSize,
    required bool isTitle,
  }) {
    return Text(
      text,
      textAlign: TextAlign.center,
      style: TextStyle(
        color: isTitle ? theme.colors.textDefault : theme.colors.textSubtle,
        fontFamily: isTitle ? theme.headingFontFamily : theme.bodyFontFamily,
        fontSize: fontSize,
        fontWeight: isTitle
            ? OhmyuiTokens.fontWeightSemibold
            : OhmyuiTokens.fontWeightRegular,
        height: OhmyuiTokens.fontLineHeightTight,
        leadingDistribution: TextLeadingDistribution.even,
        decoration: TextDecoration.none,
      ),
    );
  }

  Widget _rejection(OhmyuiThemeData theme, String text) {
    final Color color = theme.colors.error.strong;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: OhmyuiTokens.spacing1_5,
      children: <Widget>[
        Padding(
          padding: const EdgeInsets.only(top: OhmyuiTokens.spacing0_5),
          child: Icon(
            OhmyuiIcons.circleExclamationPoint,
            size: OhmyuiTokens.iconSizeSm,
            color: color,
          ),
        ),
        Expanded(
          child: FieldMessage(
            text,
            color: color,
            weight: OhmyuiTokens.fontWeightMedium,
            isAlert: true,
          ),
        ),
      ],
    );
  }

  Widget _list(
    OhmyuiFileUploadMessages texts,
    _UploadMetrics metrics,
    OhmyuiColorSet color, {
    required bool isDisabled,
  }) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: texts.list,
      child: Focus(
        focusNode: _listNode,
        canRequestFocus: false,
        skipTraversal: true,
        includeSemantics: false,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            for (final (int index, OhmyuiFileUploadItem item)
                in widget.items.indexed)
              FileRow(
                key: ObjectKey(item.file),
                item: item,
                metrics: metrics.row,
                color: color,
                progressVariant: _progressVariant,
                onRemoved: isDisabled
                    ? null
                    : (bool isWithPointer) =>
                          _remove(index, isWithPointer: isWithPointer),
              ),
          ],
        ),
      ),
    );
  }

  OhmyuiProgressVariant get _progressVariant => switch (widget.variant) {
    OhmyuiFileUploadVariant.primary => OhmyuiProgressVariant.primary,
    OhmyuiFileUploadVariant.secondary => OhmyuiProgressVariant.secondary,
    OhmyuiFileUploadVariant.tertiary => OhmyuiProgressVariant.tertiary,
    OhmyuiFileUploadVariant.success => OhmyuiProgressVariant.success,
    OhmyuiFileUploadVariant.warning => OhmyuiProgressVariant.warning,
    OhmyuiFileUploadVariant.error => OhmyuiProgressVariant.error,
    OhmyuiFileUploadVariant.info => OhmyuiProgressVariant.info,
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiFileUploadVariant.primary => colors.primary,
    OhmyuiFileUploadVariant.secondary => colors.secondary,
    OhmyuiFileUploadVariant.tertiary => colors.tertiary,
    OhmyuiFileUploadVariant.success => colors.success,
    OhmyuiFileUploadVariant.warning => colors.warning,
    OhmyuiFileUploadVariant.error => colors.error,
    OhmyuiFileUploadVariant.info => colors.info,
  };
}

/// Paints the background of the area and its border, with dashes or without.
class _ZonePainter extends CustomPainter {
  const _ZonePainter({
    required this.color,
    required this.borderColor,
    required this.isDashed,
  });

  /// Width of the border.
  static const double width = 1.5;

  /// Length of a dash and of the space after it.
  static const double _dash = 3 * width;

  final Color color;
  final Color borderColor;
  final bool isDashed;

  @override
  void paint(Canvas canvas, Size size) {
    final RRect box = RRect.fromRectAndRadius(
      Offset.zero & size,
      const Radius.circular(OhmyuiTokens.radiusLg),
    );
    final Path line = Path()..addRRect(box.deflate(width / 2));
    final Paint paint = Paint()
      ..color = borderColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = width;
    canvas.drawRRect(box, Paint()..color = color);
    if (!isDashed) {
      canvas.drawPath(line, paint);
      return;
    }
    for (final PathMetric metric in line.computeMetrics()) {
      // Whole dashes all around.
      final int count = math.max(1, (metric.length / (2 * _dash)).round());
      final double step = metric.length / count;
      for (int index = 0; index < count; index++) {
        final double start = index * step;
        canvas.drawPath(metric.extractPath(start, start + step / 2), paint);
      }
    }
  }

  @override
  bool shouldRepaint(_ZonePainter oldDelegate) =>
      color != oldDelegate.color ||
      borderColor != oldDelegate.borderColor ||
      isDashed != oldDelegate.isDashed;
}

/// Measures of the area, and of the rows of the files.
typedef _UploadMetrics = ({
  double padding,
  double tile,
  double icon,
  double title,
  OhmyuiButtonSize button,
  FileRowMetrics row,
});

_UploadMetrics _metricsOf(OhmyuiFileUploadSize size) => switch (size) {
  OhmyuiFileUploadSize.sm => (
    padding: OhmyuiTokens.spacing4,
    tile: OhmyuiTokens.spacing8,
    icon: OhmyuiTokens.iconSizeMd,
    title: OhmyuiTokens.fontSizeSm,
    button: OhmyuiButtonSize.xs,
    row: (
      paddingX: OhmyuiTokens.spacing2,
      paddingY: OhmyuiTokens.spacing1_5,
      tile: OhmyuiTokens.spacing7,
      icon: OhmyuiTokens.iconSizeSm,
      name: OhmyuiTokens.fontSizeSm,
      meta: OhmyuiTokens.fontSizeXs,
    ),
  ),
  OhmyuiFileUploadSize.md => (
    padding: OhmyuiTokens.spacing6,
    tile: OhmyuiTokens.spacing11,
    icon: OhmyuiTokens.iconSizeLg,
    title: OhmyuiTokens.fontSizeMd,
    button: OhmyuiButtonSize.sm,
    row: (
      paddingX: OhmyuiTokens.spacing3,
      paddingY: OhmyuiTokens.spacing2,
      tile: OhmyuiTokens.spacing9,
      icon: OhmyuiTokens.iconSizeMd,
      name: OhmyuiTokens.fontSizeSm,
      meta: OhmyuiTokens.fontSizeXs,
    ),
  ),
  OhmyuiFileUploadSize.lg => (
    padding: OhmyuiTokens.spacing8,
    tile: OhmyuiTokens.spacing12,
    icon: OhmyuiTokens.iconSizeXl,
    title: OhmyuiTokens.fontSizeLg,
    button: OhmyuiButtonSize.md,
    row: (
      paddingX: OhmyuiTokens.spacing4,
      paddingY: OhmyuiTokens.spacing3,
      tile: OhmyuiTokens.spacing11,
      icon: OhmyuiTokens.iconSizeLg,
      name: OhmyuiTokens.fontSizeMd,
      meta: OhmyuiTokens.fontSizeSm,
    ),
  ),
};
