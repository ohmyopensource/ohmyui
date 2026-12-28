// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file picker_field.dart
// @description Text field with a button that opens a dialog, which the fields for
// a date, a time and a color share: the typed text and its value, the clear
// button, the keys, the dialog and where the focus goes when it closes.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../field/field_overlay.dart';
import '../field/field_size.dart';
import '../field/fieldset.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/anchored_layout.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/overlay_fit.dart';
import '../utils/touch_target.dart';

/// Texts of a [PickerField].
///
/// `choose` is the name of the dialog, `toggle` the one of the button that
/// opens it, with the current value, `clear` the one of the clear button, and
/// `format` tells how to type the value.
typedef PickerTexts = ({
  String choose,
  String toggle,
  String clear,
  String format,
});

/// What the content of the dialog of a [PickerField] can do: change the value,
/// which leaves the dialog open, and close the dialog.
typedef PickerDialog<T> = ({ValueChanged<T> change, VoidCallback close});

/// Field whose value the user types, or chooses in a dialog.
///
/// The application keeps the value. While the user types, it gets each text
/// that is a whole value; a text that is not a value goes away when the user
/// leaves the field.
class PickerField<T extends Object> extends StatefulWidget {
  /// Creates a field.
  const PickerField({
    super.key,
    required this.value,
    required this.format,
    required this.parse,
    required this.icon,
    this.leading,
    required this.texts,
    this.keyboardType,
    required this.label,
    required this.semanticLabel,
    required this.placeholder,
    required this.hint,
    required this.errorMessage,
    required this.successMessage,
    required this.color,
    required this.appearance,
    required this.size,
    required this.clearable,
    required this.disabled,
    required this.required,
    required this.focusNode,
    required this.onChanged,
    this.isReversible = false,
    required this.dialogBuilder,
  });

  /// Current value, or null when there is none.
  final T? value;

  /// Text of a value.
  final String Function(T value) format;

  /// Value of a typed text, or null when it is not one that can be chosen.
  ///
  /// While the user `isTyping`, a text that can go on is not a value yet, such
  /// as a year of two digits.
  final T? Function(String text, {required bool isTyping}) parse;

  /// Icon of the button that opens the dialog.
  final IconData icon;

  /// What is before the text, such as the sample of a color.
  final Widget? leading;

  /// Texts in the current language.
  final PickerTexts texts;

  /// Keyboard of a phone.
  final TextInputType? keyboardType;

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label].
  final String semanticLabel;

  /// Text shown in the empty field. When empty, the format.
  final String placeholder;

  /// Help text below the field.
  final String hint;

  /// Error message below the field.
  final String errorMessage;

  /// Success message below the field.
  final String successMessage;

  /// Colors of the focused field.
  final OhmyuiColorSet color;

  /// Look of the field.
  final FieldAppearance appearance;

  /// Size of the field.
  final FieldSize size;

  /// Whether a button clears the value.
  final bool clearable;

  /// Whether the field is disabled.
  final bool disabled;

  /// Whether a value is required.
  final bool required;

  /// Focus of the text.
  final FocusNode? focusNode;

  /// Called with the value when the user changes it, or with null when the user
  /// clears it. When null, the field is disabled.
  final ValueChanged<T?>? onChanged;

  /// Whether Escape, or the back gesture of Android, gives back the value that
  /// the field had when the dialog opened: for a dialog that changes it many
  /// times.
  final bool isReversible;

  /// Builds the content of the dialog.
  final Widget Function(BuildContext context, PickerDialog<T> dialog)
  dialogBuilder;

  @override
  State<PickerField<T>> createState() => _PickerFieldState<T>();
}

class _PickerFieldState<T extends Object> extends State<PickerField<T>> {
  /// Last value of the application, or the one that it was just given.
  late T? _value = widget.value;

  late final TextEditingController _controller = TextEditingController(
    text: _valueText,
  );
  FocusNode? _ownFocusNode;
  final FocusNode _buttonNode = FocusNode();
  final FocusScopeNode _dialogNode = FocusScopeNode();
  final PlacedSide _placed = PlacedSide();

  /// Whether the text is the one that the user is typing, not the one of the
  /// value.
  bool _isTyping = false;
  bool _isOpen = false;

  /// Value that the field had when the dialog opened.
  T? _openedWith;

  /// Whether the dialog was opened from the text with the keyboard, which gets
  /// the focus back.
  bool _isOpenedFromText = false;

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  String get _valueText => switch (_value) {
    final T value => widget.format(value),
    null => '',
  };

  bool _isDisabled(BuildContext context) =>
      widget.disabled ||
      widget.onChanged == null ||
      FieldsetScope.disabledOf(context);

  @override
  void didUpdateWidget(PickerField<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.value != _value) {
      _value = widget.value;
      _isTyping = false;
    }
    if (!_isTyping) _showValue();
    if (_isDisabled(context)) _isOpen = false;
  }

  @override
  void dispose() {
    _controller.dispose();
    _buttonNode.dispose();
    _dialogNode.dispose();
    _ownFocusNode?.dispose();
    super.dispose();
  }

  /// Writes the value in the field.
  void _showValue() {
    final String text = _valueText;
    if (_controller.text == text) return;
    _controller.value = TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }

  /// Passes a value to the application, when it is a new one.
  void _report(T? value) {
    if (value == _value) return;
    _value = value;
    widget.onChanged!(value);
  }

  /// Takes a value in place of the typed text.
  void _setValue(T? value) {
    _isTyping = false;
    _report(value);
    _showValue();
  }

  void _handleTyped(String text) {
    _isTyping = true;
    final T? value = widget.parse(text, isTyping: true);
    if (value != null || text.trim() == '') _report(value);
  }

  /// Takes the typed text as it is. When it is not a value, the field shows the
  /// one that it has.
  void _finishTyping() {
    if (!_isTyping) return;
    _setValue(widget.parse(_controller.text, isTyping: false) ?? _value);
  }

  void _open({bool isFromText = false}) {
    if (_isOpen) return;
    _finishTyping();
    _openedWith = _value;
    setState(() {
      _isOpen = true;
      _isOpenedFromText = isFromText;
    });
  }

  /// Closes the dialog. The focus goes back to what opened it, before the
  /// dialog goes away.
  void _close() {
    if (!_isOpen) return;
    if (_dialogNode.hasFocus) {
      (_isOpenedFromText ? _focusNode : _buttonNode).requestFocus();
    }
    setState(() => _isOpen = false);
  }

  /// Closes the dialog without a choice.
  void _cancel() {
    if (widget.isReversible) _setValue(_openedWith);
    _close();
  }

  void _clear() {
    _close();
    _setValue(null);
    // The button goes away with the text. On a phone the focus of the text
    // would open the keyboard.
    (isTouchPlatform ? _buttonNode : _focusNode).requestFocus();
  }

  void _leave() {
    _finishTyping();
    _close();
  }

  /// Keys of the text. Enter confirms it.
  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowDown
          when HardwareKeyboard.instance.isAltPressed:
        _open(isFromText: true);
      case LogicalKeyboardKey.escape when _isOpen:
        _cancel();
      case LogicalKeyboardKey.escape when _isTyping:
        _isTyping = false;
        _showValue();
      default:
        return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final bool isDisabled = _isDisabled(context);
    return ExcludeFocus(
      excluding: isDisabled,
      child: ListenableBuilder(
        listenable: Listenable.merge(<Listenable>[_controller, _focusNode]),
        builder: (BuildContext context, Widget? child) =>
            _field(context, isDisabled: isDisabled),
      ),
    );
  }

  Widget _field(BuildContext context, {required bool isDisabled}) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final FieldSize metrics = widget.size;
    final FieldStatus status = FieldStatus.of(
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
    );
    final Color accent = FieldBox.colorsOf(
      theme.colors,
      status,
      widget.color,
    ).strong;
    final String message = switch (status) {
      FieldStatus.none => widget.hint,
      FieldStatus.success => widget.successMessage,
      FieldStatus.error => widget.errorMessage,
    };

    return FieldBox(
      height: metrics.height,
      color: widget.color,
      appearance: widget.appearance,
      status: status,
      focused: _focusNode.hasFocus || _isOpen,
      disabled: isDisabled,
      label: widget.label,
      required: widget.required,
      onLabelPressed: _focusNode.requestFocus,
      message: message,
      child: FieldOverlay(
        isOpen: _isOpen,
        isDialog: true,
        placed: _placed,
        inset: FieldBox.insetOf(metrics.height),
        onClosed: _cancel,
        onLeft: _leave,
        overlayBuilder: (BuildContext context) => _dialog(context, theme),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Expanded(
              child: Focus(
                canRequestFocus: false,
                skipTraversal: true,
                includeSemantics: false,
                onKeyEvent: _handleKey,
                child: _text(
                  theme,
                  accent,
                  message,
                  isInvalid: status == FieldStatus.error,
                  isDisabled: isDisabled,
                ),
              ),
            ),
            ..._icons(theme, status, accent, isDisabled: isDisabled),
          ],
        ),
      ),
    );
  }

  Widget _text(
    OhmyuiThemeData theme,
    Color accent,
    String message, {
    required bool isInvalid,
    required bool isDisabled,
  }) {
    final FieldSize metrics = widget.size;
    return TextEditor(
      controller: _controller,
      focusNode: _focusNode,
      style: TextStyle(
        color: theme.colors.neutral.shade800,
        fontFamily: theme.bodyFontFamily,
        fontSize: metrics.fontSize,
        fontWeight: OhmyuiTokens.fontWeightRegular,
        height: OhmyuiTokens.fontLineHeightNormal,
        leadingDistribution: TextLeadingDistribution.even,
      ),
      accent: accent,
      placeholder: widget.placeholder != ''
          ? widget.placeholder
          : widget.texts.format,
      semanticLabel: <String>[
        widget.label,
        widget.semanticLabel,
        widget.texts.choose,
      ].firstWhere((String text) => text != ''),
      semanticHint: <String>[
        widget.texts.format,
        message,
      ].where((String text) => text != '').join('\n'),
      invalid: isInvalid,
      required: widget.required,
      disabled: isDisabled,
      keyboardType: widget.keyboardType,
      corrected: false,
      // On a phone the keyboard closes when the user confirms the text.
      keepsFocus: !isTouchPlatform,
      onChanged: _handleTyped,
      onSubmitted: (String text) => _finishTyping(),
      builder: (BuildContext context, Widget text) => Padding(
        padding: EdgeInsetsDirectional.only(
          top: FieldBox.insetOf(metrics.height) + FieldBox.borderWidth,
          bottom: FieldBox.insetOf(metrics.height) + FieldBox.borderWidth,
          start: metrics.paddingX,
          end: math.max(0, metrics.gap - _overhang),
        ),
        child: Row(
          spacing: 0.5 * metrics.fontSize,
          children: <Widget>[
            ?widget.leading,
            Expanded(child: text),
          ],
        ),
      ),
    );
  }

  /// Space around the icon of a button that is part of the button.
  double get _overhang =>
      (OhmyuiTokens.controlTargetMin - widget.size.iconSize) / 2;

  /// The clear button, or the icon of the validation state, and the button that
  /// opens the dialog.
  List<Widget> _icons(
    OhmyuiThemeData theme,
    FieldStatus status,
    Color accent, {
    required bool isDisabled,
  }) {
    final FieldSize metrics = widget.size;
    return <Widget>[
      if (widget.clearable && !isDisabled && _controller.text != '')
        FieldButton(
          icon: OhmyuiIcons.x,
          iconSize: metrics.iconSize,
          label: widget.texts.clear,
          end: math.max(0, metrics.gap - 2 * _overhang),
          onPressed: _clear,
        )
      else if (status != FieldStatus.none)
        Padding(
          padding: EdgeInsetsDirectional.only(
            end: math.max(metrics.gap, 2 * _overhang) - _overhang,
          ),
          child: Icon(
            status == FieldStatus.error
                ? OhmyuiIcons.circleExclamationPoint
                : OhmyuiIcons.circleCheck,
            size: metrics.iconSize,
            color: status == FieldStatus.error
                ? theme.colors.error.strong
                : theme.colors.success.strong,
          ),
        ),
      FieldButton(
        icon: widget.icon,
        iconSize: metrics.iconSize,
        label: widget.texts.toggle,
        end: metrics.paddingX - _overhang,
        color: _isOpen ? accent : null,
        isOpen: _isOpen,
        focusNode: _buttonNode,
        onPressed: isDisabled ? null : () => _isOpen ? _close() : _open(),
      ),
    ];
  }

  Widget _dialog(BuildContext context, OhmyuiThemeData theme) {
    const double border = OhmyuiTokens.borderWidthXs;
    return CallbackShortcuts(
      bindings: <ShortcutActivator, VoidCallback>{
        const SingleActivator(LogicalKeyboardKey.escape): _cancel,
      },
      // Tab stays in the dialog.
      child: FocusScope(
        node: _dialogNode,
        child: Semantics(
          container: true,
          explicitChildNodes: true,
          scopesRoute: true,
          namesRoute: true,
          role: SemanticsRole.dialog,
          label: widget.texts.choose,
          child: _entering(
            context,
            CustomPaint(
              painter: SurfacePainter(
                radius: OhmyuiTokens.radiusLg,
                color: theme.colors.surfaceDefault,
                borderColor: theme.colors.borderDefault,
                borderWidth: border,
                shadows: OhmyuiTokens.shadowLg,
              ),
              child: Padding(
                padding: const EdgeInsets.all(border),
                // It scrolls on a screen that is too low for it.
                child: SingleChildScrollView(
                  primary: false,
                  padding: const EdgeInsets.all(OhmyuiTokens.spacing3),
                  child: widget.dialogBuilder(context, (
                    change: _setValue,
                    close: _close,
                  )),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The dialog while it appears: it moves a little away from the field.
  Widget _entering(BuildContext context, Widget dialog) {
    final double shift = reducesMotionOf(context) ? 0 : OhmyuiTokens.spacing1;
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: 1),
      duration: OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseOut,
      builder: (BuildContext context, double progress, Widget? child) =>
          Opacity(
            opacity: progress,
            child: Transform.translate(
              offset: Offset(
                0,
                (_placed.value == OverlaySide.top ? shift : -shift) *
                    (1 - progress),
              ),
              child: child,
            ),
          ),
      child: dialog,
    );
  }
}
