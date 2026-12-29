// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_composer.dart
// @description OhmyuiChatComposer: the field where a message is written, which
// grows with the text, sends with Enter or with its button, takes files, shows
// the reply or the edit in progress and counts the characters near the limit, in
// eight colors and three sizes.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../chat_message/chat_message.dart';
import '../editing/text_editor.dart';
import '../field/fieldset.dart';
import '../file_upload/file_check.dart';
import '../file_upload/file_upload.dart' show OhmyuiFileDrop;
import '../file_upload/upload_file.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../progress/progress.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/dashed_surface.dart';
import '../utils/neutral_set.dart';
import '../utils/touch_target.dart';
import 'composer_data.dart';
import 'composer_message.dart';
import 'composer_parts.dart';
import 'typing_watch.dart';

export 'composer_data.dart';

/// Field where a message is written.
///
/// It keeps its text and grows with it up to [maxRows] lines. [onSent] gets the
/// message, and the field empties. With a mouse Enter sends and Shift with Enter
/// starts a new line; on a phone the keyboard starts a new line and the button
/// sends.
///
/// The application keeps the rest: the files in [attachments], which [pickFiles]
/// lets the user add, and the message in [replyTo].
///
/// ```dart
/// OhmyuiChatComposer(
///   replyTo: replyTo,
///   onCancelled: () => setState(() => replyTo = null),
///   onSent: (OhmyuiChatComposerMessage message) => send(message.text),
/// )
/// ```
class OhmyuiChatComposer extends StatefulWidget {
  /// Creates a field.
  const OhmyuiChatComposer({
    super.key,
    this.value,
    this.controller,
    this.focusNode,
    this.placeholder = '',
    this.semanticLabel = '',
    this.maxLength,
    this.maxRows = 6,
    this.accept = const <String>[],
    this.multiple = true,
    this.attachments = const <OhmyuiChatComposerAttachment>[],
    this.replyTo,
    this.editing = false,
    this.sendOnEnter,
    this.disabled = false,
    this.typingTimeout = const Duration(seconds: 3),
    this.variant = OhmyuiChatMessageVariant.primary,
    this.size = OhmyuiChatMessageSize.md,
    this.actions = const <Widget>[],
    this.pickFiles,
    this.dropBuilder,
    required this.onSent,
    this.onChanged,
    this.onFilesAdded,
    this.onAttachmentRemoved,
    this.onCancelled,
    this.onTypingChanged,
  }) : assert(
         value == null || controller == null,
         'Set the text with the value or with the controller, not with both.',
       );

  /// Text of the field, such as the one of the message being edited. The field
  /// shows it when it changes, and keeps what the user writes after.
  final String? value;

  /// Text and selection of the field.
  final TextEditingController? controller;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Text shown in the empty field. When empty, "Write a message" in the
  /// language of the application.
  final String placeholder;

  /// Name that screen readers read. When empty, "Message" in the language of the
  /// application.
  final String semanticLabel;

  /// Highest number of characters. The user can write more of them, but not send
  /// them. When null, there is no limit.
  final int? maxLength;

  /// Lines after which the text scrolls.
  final int maxRows;

  /// Accepted types of files: extensions (`.pdf`), MIME types (`image/png`) and
  /// groups (`image/*`). When empty, every type.
  final List<String> accept;

  /// Whether the user can add more files at once.
  final bool multiple;

  /// Files attached to the message, with the state of their upload. The message
  /// is not sent while one is uploading.
  final List<OhmyuiChatComposerAttachment> attachments;

  /// Message that the user replies to, above the field.
  final OhmyuiChatReply? replyTo;

  /// Whether the user is editing a message: the button saves it.
  final bool editing;

  /// Whether Enter sends the message. When null, only on the platforms with a
  /// mouse. Ctrl or Command with Enter always sends it.
  final bool? sendOnEnter;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without [onSent].
  final bool disabled;

  /// Pause after which the user is no longer writing.
  final Duration typingTimeout;

  /// Color of the button, of the bar and of the focus.
  final OhmyuiChatMessageVariant variant;

  /// Size of the text and of the buttons.
  final OhmyuiChatMessageSize size;

  /// Buttons before the one that sends.
  final List<Widget> actions;

  /// Opens the picker of the application, and returns the files that the user
  /// chooses, as for an `OhmyuiFileUpload`. When null, there is no button.
  final Future<List<OhmyuiFile>> Function()? pickFiles;

  /// Builds the field around its content, with a plugin that tells `drop` when
  /// files are dragged on it.
  final Widget Function(
    BuildContext context,
    OhmyuiFileDrop drop,
    Widget child,
  )?
  dropBuilder;

  /// Called with the message when the user sends it.
  final ValueChanged<OhmyuiChatComposerMessage>? onSent;

  /// Called with the text when the user changes it, and with an empty one after
  /// the message is sent.
  final ValueChanged<String>? onChanged;

  /// Called with the accepted files that the user adds, to upload them and show
  /// them in [attachments].
  final ValueChanged<List<OhmyuiFile>>? onFilesAdded;

  /// Called with an attachment and its position when the user removes it.
  /// Without it the files have no button.
  final void Function(OhmyuiChatComposerAttachment attachment, int index)?
  onAttachmentRemoved;

  /// Called when the user cancels the reply or the edit, with the button of the
  /// bar or with Escape.
  final VoidCallback? onCancelled;

  /// Called when the user starts and stops writing, to tell the others.
  final ValueChanged<bool>? onTypingChanged;

  @override
  State<OhmyuiChatComposer> createState() => _OhmyuiChatComposerState();
}

class _OhmyuiChatComposerState extends State<OhmyuiChatComposer> {
  static const double _border = OhmyuiTokens.borderWidthXs;

  TextEditingController? _ownController;
  FocusNode? _ownFocusNode;
  late final TypingWatch _typing = TypingWatch(
    (bool isTyping) => widget.onTypingChanged?.call(isTyping),
  );
  bool _hasFocus = false;
  bool _isHovered = false;
  bool _isPicking = false;

  /// Whether files are dragged on the field.
  bool _isDragged = false;

  TextEditingController get _controller =>
      widget.controller ??
      (_ownController ??= TextEditingController(text: widget.value));

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  bool get _isDisabled =>
      widget.disabled ||
      widget.onSent == null ||
      FieldsetScope.disabledOf(context);

  bool get _hasContext => widget.editing || widget.replyTo != null;

  bool get _sendsOnEnter => widget.sendOnEnter ?? !isTouchPlatform;

  bool get _canSend =>
      !_isDisabled &&
      canSendMessage(_controller.text, widget.attachments, widget.maxLength);

  @override
  void didUpdateWidget(OhmyuiChatComposer oldWidget) {
    super.didUpdateWidget(oldWidget);
    final String? value = widget.value;
    if (value != null &&
        value != oldWidget.value &&
        value != _controller.text) {
      _controller.value = TextEditingValue(
        text: value,
        selection: TextSelection.collapsed(offset: value.length),
      );
    }
  }

  @override
  void dispose() {
    _typing.dispose();
    _ownController?.dispose();
    _ownFocusNode?.dispose();
    super.dispose();
  }

  void _handleChanged(String text) {
    widget.onChanged?.call(text);
    if (text == '') {
      _typing.stop();
    } else {
      _typing.write(widget.typingTimeout);
    }
  }

  void _send() {
    if (!_canSend) return;
    widget.onSent!(
      OhmyuiChatComposerMessage(
        text: _controller.text.trim(),
        attachments: widget.attachments,
      ),
    );
    _controller.clear();
    widget.onChanged?.call('');
    _typing.stop();
  }

  void _sendFromButton() {
    _send();
    _returnToField();
  }

  /// The button that was pressed goes away or turns off. On a phone the field
  /// keeps the focus that it has: another one would open the keyboard.
  void _returnToField() {
    if (!isTouchPlatform) _focusNode.requestFocus();
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    // Enter also ends a word of a writing system that composes the characters.
    if (event is KeyUpEvent || _controller.value.isComposingRangeValid) {
      return KeyEventResult.ignored;
    }
    switch (composerKeyOf(event, sendsOnEnter: _sendsOnEnter)) {
      case ComposerKey.send:
        _send();
        return KeyEventResult.handled;
      case ComposerKey.cancel when _hasContext && widget.onCancelled != null:
        widget.onCancelled!();
        return KeyEventResult.handled;
      default:
        return KeyEventResult.ignored;
    }
  }

  Future<void> _pick() async {
    if (_isPicking) return;
    _isPicking = true;
    try {
      final List<OhmyuiFile> files = await widget.pickFiles!();
      if (mounted) _add(files);
    } finally {
      _isPicking = false;
    }
  }

  void _add(List<OhmyuiFile> files) {
    if (_isDisabled) return;
    final List<OhmyuiFile> accepted = <OhmyuiFile>[
      for (final OhmyuiFile file in files)
        if (acceptsFile(file, widget.accept)) file,
    ];
    if (accepted.isEmpty) return;
    widget.onFilesAdded?.call(
      widget.multiple ? accepted : accepted.sublist(0, 1),
    );
  }

  void _drag({required bool isOver}) =>
      setState(() => _isDragged = isOver && !_isDisabled);

  @override
  Widget build(BuildContext context) {
    final bool isDisabled = _isDisabled;
    final Widget field = ExcludeFocus(
      excluding: isDisabled,
      child: TextFieldTapRegion(
        child: MouseRegion(
          opaque: false,
          onEnter: (_) => setState(() => _isHovered = true),
          onExit: (_) => setState(() => _isHovered = false),
          child: Focus(
            canRequestFocus: false,
            skipTraversal: true,
            includeSemantics: false,
            onFocusChange: (bool hasFocus) =>
                setState(() => _hasFocus = hasFocus),
            child: ListenableBuilder(
              listenable: _controller,
              builder: (BuildContext context, Widget? child) =>
                  _box(context, isDisabled: isDisabled),
            ),
          ),
        ),
      ),
    );
    return widget.dropBuilder?.call(
          context,
          OhmyuiFileDrop(
            onEntered: () => _drag(isOver: true),
            onExited: () => _drag(isOver: false),
            onDropped: (List<OhmyuiFile> files) {
              _drag(isOver: false);
              _add(files);
            },
          ),
          field,
        ) ??
        field;
  }

  Widget _box(BuildContext context, {required bool isDisabled}) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors palette = theme.colors;
    final ComposerColors colors = _colorsOf(theme);
    final ComposerMetrics metrics = _metricsOf(widget.size);
    final OhmyuiChatComposerMessages texts = OhmyuiI18n.of(context)
        .chatComposer;
    final bool isFocused = _hasFocus && !isDisabled;

    return AnimatedSurface(
      radius: OhmyuiTokens.radiusLg,
      color: isDisabled ? palette.surfaceSubtle : palette.surfaceDefault,
      borderColor: isDisabled
          ? palette.borderDefault
          : isFocused
          ? colors.strong
          : _isHovered
          ? palette.borderControlHover
          : palette.borderControl,
      borderWidth: _border,
      ringColor: isFocused ? colors.focus : colors.focus.withValues(alpha: 0),
      ringWidth: 3,
      ringOffset: 0,
      child: Stack(
        fit: StackFit.passthrough,
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.all(_border),
            child: _content(theme, texts, colors, metrics, isDisabled),
          ),
          if (_isDragged)
            Positioned.fill(
              child: IgnorePointer(
                child: ExcludeSemantics(
                  child: CustomPaint(
                    painter: DashedSurfacePainter(
                      color: Color.alphaBlend(
                        composerLayer(colors, colors.strong),
                        palette.surfaceDefault,
                      ),
                      borderColor: colors.strong,
                      borderWidth: 2,
                      radius: OhmyuiTokens.radiusLg,
                    ),
                    child: Center(
                      child: Text(
                        texts.drop,
                        style: composerTextStyle(
                          theme,
                          metrics.text,
                          colors.strong,
                          weight: OhmyuiTokens.fontWeightSemibold,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  /// The bar, the files and the row of the field.
  Widget _content(
    OhmyuiThemeData theme,
    OhmyuiChatComposerMessages texts,
    ComposerColors colors,
    ComposerMetrics metrics,
    bool isDisabled,
  ) {
    // The touch areas of the buttons take the space around them.
    final double inset = math.max(0, touchTargetSize - metrics.button) / 2;
    final double edge = math.max(0, metrics.padding - inset);
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        if (_hasContext)
          Padding(
            padding: EdgeInsets.fromLTRB(
              metrics.padding,
              metrics.padding,
              metrics.padding,
              0,
            ),
            child: _context(texts, colors, metrics),
          ),
        if (widget.attachments.isNotEmpty)
          Padding(
            padding: EdgeInsets.fromLTRB(
              metrics.padding,
              metrics.padding,
              metrics.padding,
              0,
            ),
            child: Wrap(
              spacing: OhmyuiTokens.spacing1_5,
              runSpacing: OhmyuiTokens.spacing1_5,
              children: <Widget>[
                for (final (int index, OhmyuiChatComposerAttachment file)
                    in widget.attachments.indexed)
                  ComposerFile(
                    attachment: file,
                    colors: colors,
                    metrics: metrics,
                    progressVariant: OhmyuiProgressVariant.values.byName(
                      widget.variant.name,
                    ),
                    onRemoved: isDisabled || widget.onAttachmentRemoved == null
                        ? null
                        : () {
                            widget.onAttachmentRemoved!(file, index);
                            _returnToField();
                          },
                  ),
              ],
            ),
          ),
        Padding(
          padding: EdgeInsets.all(edge),
          child: _row(theme, texts, colors, metrics, isDisabled, inset),
        ),
      ],
    );
  }

  Widget _context(
    OhmyuiChatComposerMessages texts,
    ComposerColors colors,
    ComposerMetrics metrics,
  ) {
    final OhmyuiChatReply? reply = widget.editing ? null : widget.replyTo;
    final VoidCallback? onCancelled = widget.onCancelled;
    return ComposerContext(
      icon: reply == null ? OhmyuiIcons.pencil : OhmyuiIcons.reply,
      title: reply == null
          ? texts.editing
          : interpolate(texts.replyTo, <String, Object>{'name': reply.author}),
      text: reply?.text ?? '',
      cancelLabel: reply == null ? texts.cancelEdit : texts.cancelReply,
      colors: colors,
      metrics: metrics,
      onCancelled: onCancelled == null
          ? null
          : () {
              onCancelled();
              _returnToField();
            },
    );
  }

  /// The field between its buttons.
  Widget _row(
    OhmyuiThemeData theme,
    OhmyuiChatComposerMessages texts,
    ComposerColors colors,
    ComposerMetrics metrics,
    bool isDisabled,
    double inset,
  ) {
    final ComposerCount count = composerCount(
      _controller.text,
      widget.maxLength,
    );
    final double height = metrics.button + 2 * inset;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      spacing: math.max(0, OhmyuiTokens.spacing1_5 - 2 * inset),
      children: <Widget>[
        if (widget.pickFiles != null)
          ComposerButton(
            icon: OhmyuiIcons.paperclip,
            label: texts.attach,
            size: metrics.button,
            iconSize: metrics.icon,
            colors: colors,
            onPressed: isDisabled ? null : _pick,
          ),
        Expanded(child: _editor(theme, texts, colors, metrics, count, inset)),
        if (widget.actions.isNotEmpty)
          ConstrainedBox(
            constraints: BoxConstraints(minHeight: height),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: isTouchPlatform ? 0 : OhmyuiTokens.spacing0_5,
              children: widget.actions,
            ),
          ),
        if (count.isVisible)
          // Screen readers read it with the field.
          ExcludeSemantics(
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: height),
              child: Center(
                widthFactor: 1,
                heightFactor: 1,
                child: Text(
                  '${count.remaining}',
                  style: composerTextStyle(
                    theme,
                    metrics.small,
                    count.isTooLong
                        ? theme.colors.error.strong
                        : theme.colors.textSubtle,
                    weight: count.isTooLong
                        ? OhmyuiTokens.fontWeightBold
                        : OhmyuiTokens.fontWeightRegular,
                  ),
                ),
              ),
            ),
          ),
        ComposerSendButton(
          label: widget.editing ? texts.save : texts.send,
          colors: colors,
          metrics: metrics,
          onPressed: _canSend ? _sendFromButton : null,
        ),
      ],
    );
  }

  Widget _editor(
    OhmyuiThemeData theme,
    OhmyuiChatComposerMessages texts,
    ComposerColors colors,
    ComposerMetrics metrics,
    ComposerCount count,
    double inset,
  ) {
    final bool sendsOnEnter = _sendsOnEnter;
    // The keyboard of a phone has a button that sends, or one for a new line.
    final bool hasSendKey = isTouchPlatform && sendsOnEnter;
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onKeyEvent: _handleKey,
      child: TextEditor(
        controller: _controller,
        focusNode: _focusNode,
        style: TextStyle(
          color: theme.colors.textDefault,
          fontFamily: theme.bodyFontFamily,
          fontSize: metrics.text,
          fontWeight: OhmyuiTokens.fontWeightRegular,
          height: OhmyuiTokens.fontLineHeightNormal,
          leadingDistribution: TextLeadingDistribution.even,
        ),
        accent: colors.strong,
        placeholder: widget.placeholder != ''
            ? widget.placeholder
            : texts.placeholder,
        semanticLabel: widget.semanticLabel != ''
            ? widget.semanticLabel
            : texts.label,
        semanticHint: <String>[
          if (!isTouchPlatform) sendsOnEnter ? texts.hint : texts.hintModifier,
          composerCountText(count, texts),
        ].where((String text) => text != '').join('\n'),
        invalid: count.isTooLong,
        disabled: _isDisabled,
        maxLines: math.max(1, widget.maxRows),
        keyboardType: hasSendKey ? TextInputType.text : null,
        inputAction: hasSendKey ? TextInputAction.send : null,
        capitalization: TextCapitalization.sentences,
        keepsFocus: true,
        onChanged: _handleChanged,
        onSubmitted: hasSendKey ? (String text) => _send() : null,
        builder: (BuildContext context, Widget text) => Padding(
          padding: EdgeInsets.symmetric(
            vertical: metrics.fieldPadding + inset,
            horizontal: OhmyuiTokens.spacing1,
          ),
          child: text,
        ),
      ),
    );
  }

  // Look.

  ComposerColors _colorsOf(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet set = switch (widget.variant) {
      OhmyuiChatMessageVariant.primary => colors.primary,
      OhmyuiChatMessageVariant.secondary => colors.secondary,
      OhmyuiChatMessageVariant.tertiary => colors.tertiary,
      OhmyuiChatMessageVariant.success => colors.success,
      OhmyuiChatMessageVariant.warning => colors.warning,
      OhmyuiChatMessageVariant.error => colors.error,
      OhmyuiChatMessageVariant.info => colors.info,
      OhmyuiChatMessageVariant.neutral => neutralSetOf(colors),
    };
    // The gray of the web is lighter in the light theme.
    final bool isGray =
        widget.variant == OhmyuiChatMessageVariant.neutral && !theme.isDark;
    return (
      light: isGray ? colors.neutral.shade200 : set.light,
      dark: isGray ? colors.neutral.shade200 : set.dark,
      onLight: set.text,
      strong: set.strong,
      focus: set.focus,
      hover: theme.isDark ? 0.18 : 0.1,
    );
  }

  ComposerMetrics _metricsOf(OhmyuiChatMessageSize size) => switch (size) {
    OhmyuiChatMessageSize.sm => (
      padding: OhmyuiTokens.spacing1_5,
      button: OhmyuiTokens.controlHeightXs,
      icon: OhmyuiTokens.iconSizeMd,
      fieldPadding: OhmyuiTokens.spacing1,
      text: OhmyuiTokens.fontSizeSm,
      small: OhmyuiTokens.fontSizeXs,
    ),
    OhmyuiChatMessageSize.md => (
      padding: OhmyuiTokens.spacing2,
      button: OhmyuiTokens.controlHeightSm,
      icon: OhmyuiTokens.iconSizeLg,
      fieldPadding: OhmyuiTokens.spacing1_5,
      text: OhmyuiTokens.fontSizeMd,
      small: OhmyuiTokens.fontSizeXs,
    ),
    OhmyuiChatMessageSize.lg => (
      padding: OhmyuiTokens.spacing2_5,
      button: OhmyuiTokens.controlHeightMd,
      icon: OhmyuiTokens.iconSizeXl,
      fieldPadding: OhmyuiTokens.spacing2,
      text: OhmyuiTokens.fontSizeLg,
      small: OhmyuiTokens.fontSizeSm,
    ),
  };
}
