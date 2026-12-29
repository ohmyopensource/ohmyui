// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file message_attachments.dart
// @description Attachments of a message: the previews of the images in a grid,
// and the other files with their icon, their name and their size.

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../file_upload/file_check.dart';
import '../file_upload/file_row.dart';
import '../file_upload/upload_file.dart';
import '../i18n/i18n.dart';
import '../icons/icons.dart';
import '../router/router.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/media_frame.dart';
import '../utils/pressable.dart';
import '../utils/shrink_column.dart';
import 'message_data.dart';
import 'message_style.dart';

/// Attachment with its position in the message.
typedef MessageAttachment = (int, OhmyuiChatAttachment);

/// Attachments of a message, all with a preview or all without.
class MessageAttachments extends StatelessWidget {
  /// Creates the previews of some images.
  const MessageAttachments.images({
    super.key,
    required this.attachments,
    required this.colors,
    required this.metrics,
    required this.onPressed,
  }) : _hasPreviews = true;

  /// Creates a list of files.
  const MessageAttachments.files({
    super.key,
    required this.attachments,
    required this.colors,
    required this.metrics,
    required this.onPressed,
  }) : _hasPreviews = false;

  static const double _spacing = OhmyuiTokens.spacing1;

  /// The attachments.
  final List<MessageAttachment> attachments;

  /// Colors of the message.
  final MessageColors colors;

  /// Measures of the message.
  final MessageMetrics metrics;

  /// Called when an attachment is pressed, in place of opening its address.
  final void Function(OhmyuiChatAttachment attachment, int index)? onPressed;

  final bool _hasPreviews;

  @override
  Widget build(BuildContext context) {
    if (!_hasPreviews) {
      return ShrinkColumn(
        spacing: _spacing,
        children: <Widget>[
          for (final MessageAttachment file in attachments)
            _attachment(
              context,
              file,
              (Set<WidgetState> states) => _file(context, file.$2, states),
            ),
        ],
      );
    }
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: SizedBox(
        width: metrics.mediaWidth,
        child: attachments.length == 1
            ? ConstrainedBox(
                constraints: BoxConstraints(maxHeight: metrics.mediaHeight),
                child: _image(context, attachments.single, isAlone: true),
              )
            : Column(
                mainAxisSize: MainAxisSize.min,
                spacing: _spacing,
                children: <Widget>[
                  for (int first = 0; first < attachments.length; first += 2)
                    Row(
                      spacing: _spacing,
                      children: <Widget>[
                        for (final MessageAttachment image
                            in attachments.skip(first).take(2))
                          Expanded(
                            child: AspectRatio(
                              aspectRatio: 1,
                              child: _image(context, image),
                            ),
                          ),
                      ],
                    ),
                ],
              ),
      ),
    );
  }

  /// An attachment that opens its address, or that the application opens.
  Widget _attachment(
    BuildContext context,
    MessageAttachment entry,
    Widget Function(Set<WidgetState> states) builder,
  ) {
    final (int index, OhmyuiChatAttachment attachment) = entry;
    final void Function(OhmyuiChatAttachment, int)? onPressed = this.onPressed;
    final int? size = attachment.size;
    final String label = <String>[
      if (_hasPreviews && attachment.semanticLabel != '')
        attachment.semanticLabel
      else
        attachment.name,
      if (!_hasPreviews && size != null)
        formatFileSize(size, OhmyuiI18n.languageOf(context)),
    ].join(', ');
    if (onPressed == null && attachment.url == '') {
      return Semantics(
        container: true,
        image: _hasPreviews ? true : null,
        label: label,
        child: ExcludeSemantics(child: builder(const <WidgetState>{})),
      );
    }
    final bool isLink = onPressed == null;
    return Pressable(
      // On a phone the address opens another application, which tells it by
      // itself.
      label: isLink && kIsWeb
          ? '$label ${OhmyuiI18n.of(context).chatMessage.newTab}'
          : label,
      semantics: SemanticsProperties(
        button: !isLink,
        link: isLink,
        linkUrl: isLink ? Uri.parse(attachment.url) : null,
        image: _hasPreviews ? true : null,
      ),
      onPressed: (Offset? position) => isLink
          ? openUrl(context, Uri.parse(attachment.url))
          : onPressed(attachment, index),
      builder: (BuildContext context, Set<WidgetState> states) =>
          builder(states),
    );
  }

  Widget _image(
    BuildContext context,
    MessageAttachment entry, {
    bool isAlone = false,
  }) {
    final Color background = MediaFrame.backgroundOf(OhmyuiTheme.of(context));
    // The room of the image while it is not there.
    Widget empty(Widget? child) => AspectRatio(
      aspectRatio: 4 / 3,
      child: ColoredBox(color: background, child: child),
    );
    return _attachment(
      context,
      entry,
      (Set<WidgetState> states) => CustomPaint(
        foregroundPainter: SurfacePainter(
          radius: OhmyuiTokens.radiusMd,
          ringColor: states.contains(WidgetState.focused) ? colors.focus : null,
          ringOffset: 0,
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(OhmyuiTokens.radiusMd),
          child: Image(
            image: entry.$2.preview!,
            width: double.infinity,
            height: isAlone ? null : double.infinity,
            fit: BoxFit.cover,
            frameBuilder: (
              BuildContext context,
              Widget child,
              int? frame,
              bool wasSynchronouslyLoaded,
            ) => frame == null ? empty(null) : child,
            errorBuilder: (
              BuildContext context,
              Object error,
              StackTrace? stackTrace,
            ) => empty(const MediaMessage(icon: Icon(OhmyuiIcons.imageOff))),
          ),
        ),
      ),
    );
  }

  Widget _file(
    BuildContext context,
    OhmyuiChatAttachment attachment,
    Set<WidgetState> states,
  ) {
    final int? size = attachment.size;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: pressedLayerOf(colors, states),
        borderColor: colors.subtle.withValues(alpha: colors.subtle.a * 0.35),
        borderWidth: OhmyuiTokens.borderWidthXs,
        ringColor: states.contains(WidgetState.focused) ? colors.focus : null,
        ringOffset: 0,
      ),
      child: Padding(
        padding: const EdgeInsets.all(
          OhmyuiTokens.spacing1_5 + OhmyuiTokens.borderWidthXs,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            IconTile(
              icon: fileIconOf(
                OhmyuiFile(
                  name: attachment.name,
                  size: size ?? 0,
                  type: attachment.type,
                ),
              ),
              size: metrics.tile,
              iconSize: metrics.icon,
              color: colors.accent,
              // The bubble of the user has a gradient behind the icon.
              background: colors.accent.withValues(alpha: 0),
            ),
            Flexible(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    attachment.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontWeight: OhmyuiTokens.fontWeightSemibold,
                    ),
                  ),
                  if (size != null)
                    Text(
                      formatFileSize(size, OhmyuiI18n.languageOf(context)),
                      style: TextStyle(
                        color: colors.subtle,
                        fontSize: metrics.small,
                      ),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
