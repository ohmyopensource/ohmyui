// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file text_editor.dart
// @description Editable text without a frame, which the text fields share: the
// placeholder, the cursor, the selection with a finger, a mouse or the keyboard,
// the menu of the platform and what screen readers read.

import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart' show TapDragUpDetails;
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../utils/touch_target.dart';
import 'text_handles.dart';
import 'text_menu.dart';

/// Editable text without a frame.
class TextEditor extends StatefulWidget {
  /// Creates an editable text.
  const TextEditor({
    super.key,
    required this.controller,
    required this.focusNode,
    required this.style,
    this.align = TextAlign.start,
    required this.accent,
    this.placeholder = '',
    this.semanticLabel = '',
    this.semanticHint = '',
    this.expanded,
    this.invalid = false,
    this.required = false,
    this.disabled = false,
    this.readOnly = false,
    this.autofocus = false,
    this.obscured = false,
    this.lines = 1,
    int? maxLines,
    this.maxLength,
    this.keyboardType,
    this.inputAction,
    this.capitalization = TextCapitalization.none,
    this.corrected = true,
    this.autofillHints,
    this.formatters = const <TextInputFormatter>[],
    this.hasHandles = true,
    this.keepsFocus = false,
    this.onTapped,
    this.onChanged,
    this.onSubmitted,
    required this.builder,
  }) : maxLines = maxLines ?? lines;

  /// Text and selection.
  final TextEditingController controller;

  /// Focus of the text.
  final FocusNode focusNode;

  /// Style of the text, with the color, the font and the size.
  final TextStyle style;

  /// Side of the text.
  final TextAlign align;

  /// Color of the cursor, of the selection and of its handles.
  final Color accent;

  /// Text shown when there is nothing written.
  final String placeholder;

  /// Name that screen readers read.
  final String semanticLabel;

  /// Help that screen readers read after the name.
  final String semanticHint;

  /// Whether the list below the text is open, for screen readers. When null,
  /// there is no list.
  final bool? expanded;

  /// Whether the text is not valid, for screen readers.
  final bool invalid;

  /// Whether the text is required, for screen readers.
  final bool required;

  /// Whether the text cannot be used.
  final bool disabled;

  /// Whether the text can be selected but not changed.
  final bool readOnly;

  /// Whether the text takes the focus when it appears.
  final bool autofocus;

  /// Whether the text is hidden, as a password.
  final bool obscured;

  /// Number of visible lines.
  final int lines;

  /// Highest number of visible lines: the field grows with its text from
  /// [lines] to it, then scrolls. By default it does not grow. With more than
  /// one line, Enter starts a new one.
  final int maxLines;

  /// Highest number of characters.
  final int? maxLength;

  /// Keyboard of a phone.
  final TextInputType? keyboardType;

  /// Button of the keyboard of a phone that confirms the text.
  final TextInputAction? inputAction;

  /// Letters that the keyboard of a phone writes in uppercase.
  final TextCapitalization capitalization;

  /// Whether the keyboard of a phone corrects the text and suggests words.
  final bool corrected;

  /// What the text is, for the password manager and the address book.
  final Iterable<String>? autofillHints;

  /// Rules that change the text while the user writes it.
  final List<TextInputFormatter> formatters;

  /// Whether a selection made with a finger has the handles at its ends.
  final bool hasHandles;

  /// Whether the text keeps the focus, and a phone its keyboard, when the user
  /// confirms it.
  final bool keepsFocus;

  /// Called with the position of a tap on the screen, or null when a screen
  /// reader activates the text.
  final ValueChanged<Offset?>? onTapped;

  /// Called with the text when the user changes it.
  final ValueChanged<String>? onChanged;

  /// Called with the text when the user confirms it.
  final ValueChanged<String>? onSubmitted;

  /// Builds what is around the text and gives it the focus when it is pressed,
  /// such as its padding.
  final Widget Function(BuildContext context, Widget text) builder;

  @override
  State<TextEditor> createState() => _TextEditorState();
}

class _TextEditorState extends State<TextEditor>
    implements TextSelectionGestureDetectorBuilderDelegate {
  static final TextHandles _handles = TextHandles();

  late final _TextGestures _gestures = _TextGestures(this);
  bool _showsHandles = false;

  @override
  final GlobalKey<EditableTextState> editableTextKey =
      GlobalKey<EditableTextState>();

  @override
  bool get forcePressEnabled => defaultTargetPlatform == TargetPlatform.iOS;

  @override
  bool get selectionEnabled => !widget.disabled;

  /// Gives the focus to the text and opens the keyboard of a phone, for a
  /// screen reader.
  void _edit() {
    final TextEditingController controller = widget.controller;
    if (!controller.selection.isValid) {
      controller.selection = TextSelection.collapsed(
        offset: controller.text.length,
      );
    }
    editableTextKey.currentState!.requestKeyboard();
    widget.onTapped?.call(null);
  }

  void _handleSelectionChanged(
    TextSelection selection,
    SelectionChangedCause? cause,
  ) {
    final bool byTouch =
        widget.hasHandles &&
        _gestures.shouldShowSelectionToolbar &&
        _gestures.shouldShowSelectionHandles &&
        cause != SelectionChangedCause.keyboard;
    final bool showsHandles =
        byTouch &&
        !(widget.readOnly && selection.isCollapsed) &&
        (widget.controller.text != '' ||
            cause == SelectionChangedCause.longPress);
    if (showsHandles != _showsHandles) {
      setState(() => _showsHandles = showsHandles);
    }
    final EditableTextState? text = editableTextKey.currentState;
    if (cause == SelectionChangedCause.longPress) {
      text?.bringIntoView(selection.extent);
    }
    // With a mouse, the menu closes when a new selection starts.
    if (cause == SelectionChangedCause.drag && !isTouchPlatform) {
      text?.hideToolbar();
    }
  }

  /// Opens or closes the menu when the handle of the cursor is pressed.
  void _handleHandleTapped() {
    if (widget.controller.selection.isCollapsed) {
      editableTextKey.currentState!.toggleToolbar();
    }
  }

  @override
  Widget build(BuildContext context) {
    final bool isDisabled = widget.disabled;
    return DefaultSelectionStyle(
      cursorColor: widget.accent,
      selectionColor: widget.accent.withValues(alpha: widget.accent.a * 0.3),
      child: ListenableBuilder(
        listenable: Listenable.merge(<Listenable>[
          widget.controller,
          widget.focusNode,
        ]),
        builder: (BuildContext context, Widget? child) {
          return Semantics(
            container: true,
            enabled: !isDisabled,
            label: widget.semanticLabel,
            hint: widget.semanticHint,
            expanded: widget.expanded,
            isRequired: widget.required,
            validationResult: widget.invalid
                ? SemanticsValidationResult.invalid
                : SemanticsValidationResult.none,
            maxValueLength: widget.maxLength,
            currentValueLength: widget.maxLength == null
                ? null
                : widget.controller.text.characters.length,
            onTap: isDisabled || widget.readOnly ? null : _edit,
            onFocus: isDisabled ? null : _handleFocusRequested,
            // On a computer the focus follows the one of the screen reader.
            onDidGainAccessibilityFocus: isDisabled || isTouchPlatform
                ? null
                : widget.focusNode.requestFocus,
            onDidLoseAccessibilityFocus: isDisabled || isTouchPlatform
                ? null
                : widget.focusNode.unfocus,
            child: MouseRegion(
              cursor: isDisabled ? MouseCursor.defer : SystemMouseCursors.text,
              child: _gestures.buildGestureDetector(
                behavior: HitTestBehavior.translucent,
                child: widget.builder(context, _text(context)),
              ),
            ),
          );
        },
      ),
    );
  }

  /// Focus asked by the platform, such as by the browser. When the text already
  /// has it, the platform has closed the keyboard: open it again.
  void _handleFocusRequested() {
    if (!widget.focusNode.hasFocus) {
      widget.focusNode.requestFocus();
    } else if (!widget.readOnly) {
      editableTextKey.currentState!.requestKeyboard();
    }
  }

  Widget _text(BuildContext context) {
    final bool isApple =
        defaultTargetPlatform == TargetPlatform.iOS ||
        defaultTargetPlatform == TargetPlatform.macOS;
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final DefaultSelectionStyle selection = DefaultSelectionStyle.of(context);
    final bool isMultiline = widget.maxLines > 1;

    return Stack(
      children: <Widget>[
        if (widget.placeholder != '' && widget.controller.text == '')
          ExcludeSemantics(
            child: Text(
              widget.placeholder,
              maxLines: widget.lines,
              overflow: TextOverflow.ellipsis,
              style: widget.style.copyWith(color: theme.colors.textSubtle),
              // The one of EditableText, to stay on the same line.
              strutStyle: StrutStyle.fromTextStyle(
                widget.style,
                forceStrutHeight: true,
              ),
            ),
          ),
        RepaintBoundary(
          child: EditableText(
            key: editableTextKey,
            controller: widget.controller,
            focusNode: widget.focusNode,
            style: widget.style,
            textAlign: widget.align,
            readOnly: widget.readOnly || widget.disabled,
            autofocus: widget.autofocus,
            obscureText: widget.obscured,
            minLines: isMultiline ? widget.lines : null,
            maxLines: widget.maxLines,
            keyboardType: widget.keyboardType,
            textInputAction: widget.inputAction,
            textCapitalization: widget.capitalization,
            autocorrect: widget.corrected,
            enableSuggestions: widget.corrected,
            autofillHints: widget.autofillHints ?? const <String>[],
            inputFormatters: <TextInputFormatter>[
              ...widget.formatters,
              if (widget.maxLength case final int maxLength)
                LengthLimitingTextInputFormatter(maxLength),
            ],
            keyboardAppearance: theme.brightness,
            cursorColor: selection.cursorColor!,
            backgroundCursorColor: theme.colors.textSubtle,
            cursorRadius: isApple ? const Radius.circular(2) : null,
            cursorOpacityAnimates: defaultTargetPlatform == TargetPlatform.iOS,
            cursorOffset: isApple
                ? Offset(-2 / MediaQuery.devicePixelRatioOf(context), 0)
                : null,
            paintCursorAboveText: isApple,
            selectionColor: widget.focusNode.hasFocus
                ? selection.selectionColor
                : null,
            selectionControls: _handles,
            showSelectionHandles: _showsHandles,
            magnifierConfiguration: textMagnifier,
            contextMenuBuilder: buildTextMenu,
            // The gesture detector around the text listens to the pointer.
            rendererIgnoresPointer: true,
            mouseCursor: MouseCursor.defer,
            onChanged: widget.onChanged,
            onEditingComplete: widget.keepsFocus
                ? widget.controller.clearComposing
                : null,
            onSubmitted: widget.onSubmitted,
            onSelectionChanged: _handleSelectionChanged,
            onSelectionHandleTapped: _handleHandleTapped,
          ),
        ),
      ],
    );
  }
}

/// Gestures of the platform on a text, which also tell where it is tapped.
class _TextGestures extends TextSelectionGestureDetectorBuilder {
  _TextGestures(this._state) : super(delegate: _state);

  final _TextEditorState _state;

  @override
  void onSingleTapUp(TapDragUpDetails details) {
    super.onSingleTapUp(details);
    _state.widget.onTapped?.call(details.globalPosition);
  }
}
