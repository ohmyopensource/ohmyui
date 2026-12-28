// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file input.dart
// @description OhmyuiInput: a text field, of one line or more, with a label,
// icons, a prefix, a suffix, a clear button, a password toggle, a hint and the
// validation messages, in six color variants and three sizes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';

/// Kind of text of an [OhmyuiInput]. It sets the keyboard of a phone and
/// whether it corrects the text.
enum OhmyuiInputType {
  /// Any text.
  text,

  /// Email address.
  email,

  /// Password, hidden until the user shows it.
  password,

  /// Phone number.
  tel,

  /// Number, with a sign and a decimal separator.
  number,

  /// Web address.
  url,

  /// Text to search.
  search,

  /// Text of more lines.
  textarea,
}

/// Color of the border and of the focus ring of a focused [OhmyuiInput].
enum OhmyuiInputVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,
}

/// Size of an [OhmyuiInput].
enum OhmyuiInputSize {
  /// 34 pixels high.
  sm,

  /// 42 pixels high.
  md,

  /// 52 pixels high.
  lg,
}

/// Text field.
///
/// The field keeps its text and passes it to [onChanged]. The application sets
/// it with [value], or controls it, with the selection too, with a
/// [controller].
///
/// ```dart
/// OhmyuiInput(
///   label: 'Email',
///   type: .email,
///   autofillHints: const <String>[AutofillHints.email],
///   onChanged: (String email) => _email = email,
/// )
/// ```
class OhmyuiInput extends StatefulWidget {
  /// Creates a text field.
  const OhmyuiInput({
    super.key,
    this.type = OhmyuiInputType.text,
    this.label = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiInputVariant.primary,
    this.size = OhmyuiInputSize.md,
    this.iconStart,
    this.iconEnd,
    this.prefix = '',
    this.suffix = '',
    this.clearable = false,
    this.disabled = false,
    this.readOnly = false,
    this.required = false,
    this.rows = 4,
    this.maxLength,
    this.inputFormatters = const <TextInputFormatter>[],
    this.autofillHints,
    this.textCapitalization = TextCapitalization.none,
    this.textInputAction,
    this.value,
    this.controller,
    this.focusNode,
    this.autofocus = false,
    this.onChanged,
    this.onSubmitted,
    this.onCleared,
  }) : assert(
         value == null || controller == null,
         'Set the text with the value or with the controller, not with both.',
       );

  /// Kind of text.
  final OhmyuiInputType type;

  /// Text above the field.
  final String label;

  /// Text shown in the empty field. Without a [label], it is also the name that
  /// screen readers read.
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the border and of the focus ring when the field has the focus.
  final OhmyuiInputVariant variant;

  /// Size of the field.
  final OhmyuiInputSize size;

  /// Icon before the text, usually an [Icon]. The field gives it its size and
  /// its color.
  final Widget? iconStart;

  /// Icon after the text, in place of the one of the validation state. The
  /// password toggle and the clear button hide it.
  final Widget? iconEnd;

  /// Text before the value, such as `https://`.
  final String prefix;

  /// Text after the value, such as `kg`.
  final String suffix;

  /// Whether a button clears the field when it has a value.
  final bool clearable;

  /// Whether the field is disabled. It is also disabled when its group is.
  final bool disabled;

  /// Whether the text can be selected but not changed.
  final bool readOnly;

  /// Whether the field is required.
  final bool required;

  /// Number of visible lines of a [OhmyuiInputType.textarea].
  final int rows;

  /// Highest number of characters.
  final int? maxLength;

  /// Rules that change the text while the user writes it.
  final List<TextInputFormatter> inputFormatters;

  /// What the field asks for, for the password manager and the address book:
  /// some of the [AutofillHints].
  final Iterable<String>? autofillHints;

  /// Letters that the keyboard of a phone writes in uppercase.
  final TextCapitalization textCapitalization;

  /// Button of the keyboard of a phone that confirms the text.
  final TextInputAction? textInputAction;

  /// Text of the field. The field shows it when it changes, and keeps what the
  /// user writes after.
  final String? value;

  /// Text and selection of the field.
  final TextEditingController? controller;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Whether the field takes the focus when it appears.
  final bool autofocus;

  /// Called with the text when the user changes it, also with an empty one when
  /// the clear button is pressed.
  final ValueChanged<String>? onChanged;

  /// Called with the text when the user confirms it with Enter or with the
  /// button of the keyboard.
  final ValueChanged<String>? onSubmitted;

  /// Called when the clear button is pressed.
  final VoidCallback? onCleared;

  @override
  State<OhmyuiInput> createState() => _OhmyuiInputState();
}

class _OhmyuiInputState extends State<OhmyuiInput> {
  TextEditingController? _ownController;
  FocusNode? _ownFocusNode;
  bool _showsPassword = false;

  TextEditingController get _controller =>
      widget.controller ??
      (_ownController ??= TextEditingController(text: widget.value));

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  bool get _isMultiline => widget.type == OhmyuiInputType.textarea;

  /// Smallest height of the box.
  double get _height => _isMultiline ? 100 : _metricsOf(widget.size).height;

  @override
  void didUpdateWidget(OhmyuiInput oldWidget) {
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
    _ownController?.dispose();
    _ownFocusNode?.dispose();
    super.dispose();
  }

  void _clear() {
    _controller.clear();
    widget.onChanged?.call('');
    widget.onCleared?.call();
    // The button goes away with the text: keep the focus in the field.
    _focusNode.requestFocus();
  }

  @override
  Widget build(BuildContext context) {
    final bool isDisabled =
        widget.disabled || FieldsetScope.disabledOf(context);
    return ExcludeFocus(
      excluding: isDisabled,
      child: TextFieldTapRegion(
        child: ListenableBuilder(
          listenable: Listenable.merge(<Listenable>[_controller, _focusNode]),
          builder: (BuildContext context, Widget? child) =>
              _field(context, isDisabled: isDisabled),
        ),
      ),
    );
  }

  Widget _field(BuildContext context, {required bool isDisabled}) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _InputMetrics metrics = _metricsOf(widget.size);
    final FieldStatus status = FieldStatus.of(
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
    );
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final String message = switch (status) {
      FieldStatus.none => widget.hint,
      FieldStatus.success => widget.successMessage,
      FieldStatus.error => widget.errorMessage,
    };
    final Widget? button = _button(context, metrics, isDisabled: isDisabled);
    final bool isEmpty = _controller.text == '';

    return FieldBox(
      height: _height,
      color: color,
      status: status,
      focused: _focusNode.hasFocus,
      disabled: isDisabled,
      readOnly: widget.readOnly,
      label: widget.label,
      required: widget.required,
      onLabelPressed: _focusNode.requestFocus,
      message: message,
      prefix: widget.prefix,
      suffix: widget.suffix,
      button: button,
      child: TextEditor(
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
        accent: FieldBox.colorsOf(theme.colors, status, color).strong,
        placeholder: widget.placeholder,
        semanticLabel: widget.label != '' ? widget.label : widget.placeholder,
        semanticHint: <String>[
          if (widget.label != '' && isEmpty) widget.placeholder,
          message,
        ].where((String text) => text != '').join('\n'),
        invalid: status == FieldStatus.error,
        required: widget.required,
        disabled: isDisabled,
        readOnly: widget.readOnly,
        autofocus: widget.autofocus,
        obscured: widget.type == OhmyuiInputType.password && !_showsPassword,
        lines: _isMultiline ? widget.rows : 1,
        maxLength: widget.maxLength,
        keyboardType: _keyboardOf(widget.type),
        inputAction:
            widget.textInputAction ??
            (widget.type == OhmyuiInputType.search
                ? TextInputAction.search
                : null),
        capitalization: widget.textCapitalization,
        corrected: _isMultiline || widget.type == OhmyuiInputType.text,
        autofillHints: widget.autofillHints,
        formatters: <TextInputFormatter>[
          if (widget.type == OhmyuiInputType.number)
            FilteringTextInputFormatter.allow(RegExp('[-+.,0-9]')),
          ...widget.inputFormatters,
        ],
        onChanged: widget.onChanged,
        onSubmitted: widget.onSubmitted,
        builder: (BuildContext context, Widget text) =>
            _content(theme, metrics, status, text, hasButton: button != null),
      ),
    );
  }

  /// The text with its padding and its icons.
  Widget _content(
    OhmyuiThemeData theme,
    _InputMetrics metrics,
    FieldStatus status,
    Widget text, {
    required bool hasButton,
  }) {
    const double border = FieldBox.borderWidth;
    final double font = metrics.fontSize;
    final double top =
        FieldBox.insetOf(_height) +
        border +
        (_isMultiline ? 0.65 : metrics.paddingY) * font;
    final double side = _isMultiline ? 0.9 * font : metrics.paddingX * font;
    final double iconGap =
        metrics.iconGutter * font - OhmyuiTokens.spacing3 - metrics.iconSize;

    final Widget? iconStart = widget.iconStart;
    final Widget? iconEnd = hasButton
        ? null
        : widget.iconEnd ??
              switch (status) {
                FieldStatus.none => null,
                FieldStatus.success => Icon(
                  OhmyuiIcons.circleCheck,
                  color: theme.colors.success.strong,
                ),
                FieldStatus.error => Icon(
                  OhmyuiIcons.circleExclamationPoint,
                  color: theme.colors.error.strong,
                ),
              };

    return Padding(
      padding: EdgeInsetsDirectional.only(
        top: top,
        bottom: top,
        start: widget.prefix != ''
            ? 0.4 * font
            : border + (iconStart == null ? side : OhmyuiTokens.spacing3),
        end: hasButton
            ? 0.25 * font
            : widget.suffix != ''
            ? 0.4 * font
            : border + (iconEnd == null ? side : OhmyuiTokens.spacing3),
      ),
      child: IconTheme.merge(
        data: IconThemeData(
          color: theme.colors.textSubtle,
          size: metrics.iconSize,
        ),
        child: Row(
          crossAxisAlignment: _isMultiline
              ? CrossAxisAlignment.start
              : CrossAxisAlignment.center,
          spacing: iconGap,
          children: <Widget>[
            if (iconStart != null) ExcludeSemantics(child: iconStart),
            Expanded(child: text),
            if (iconEnd != null) ExcludeSemantics(child: iconEnd),
          ],
        ),
      ),
    );
  }

  /// Password toggle or clear button.
  Widget? _button(
    BuildContext context,
    _InputMetrics metrics, {
    required bool isDisabled,
  }) {
    final OhmyuiInputMessages texts = OhmyuiI18n.of(context).input;
    if (widget.type == OhmyuiInputType.password) {
      return FieldButton(
        icon: _showsPassword ? OhmyuiIcons.eyeOff : OhmyuiIcons.eye,
        iconSize: metrics.iconSize,
        label: _showsPassword ? texts.hidePassword : texts.showPassword,
        onPressed: isDisabled
            ? null
            : () => setState(() => _showsPassword = !_showsPassword),
      );
    }
    if (!widget.clearable ||
        _controller.text == '' ||
        isDisabled ||
        widget.readOnly) {
      return null;
    }
    return FieldButton(
      icon: OhmyuiIcons.x,
      iconSize: metrics.iconSize,
      label: texts.clear,
      onPressed: _clear,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiInputVariant.primary => colors.primary,
    OhmyuiInputVariant.secondary => colors.secondary,
    OhmyuiInputVariant.success => colors.success,
    OhmyuiInputVariant.warning => colors.warning,
    OhmyuiInputVariant.error => colors.error,
    OhmyuiInputVariant.info => colors.info,
  };
}

/// Keyboard of a phone for a kind of text.
TextInputType _keyboardOf(OhmyuiInputType type) => switch (type) {
  // On Android the keyboard of the visible passwords would win over the hidden
  // text.
  OhmyuiInputType.text ||
  OhmyuiInputType.password ||
  OhmyuiInputType.search => TextInputType.text,
  OhmyuiInputType.email => TextInputType.emailAddress,
  OhmyuiInputType.tel => TextInputType.phone,
  OhmyuiInputType.number => const TextInputType.numberWithOptions(
    signed: true,
    decimal: true,
  ),
  OhmyuiInputType.url => TextInputType.url,
  OhmyuiInputType.textarea => TextInputType.multiline,
};

/// Measures of an input. The paddings and the gutter of the icons are parts of
/// the size of the text.
typedef _InputMetrics = ({
  double height,
  double fontSize,
  double iconSize,
  double iconGutter,
  double paddingY,
  double paddingX,
});

_InputMetrics _metricsOf(OhmyuiInputSize size) => switch (size) {
  OhmyuiInputSize.sm => (
    height: OhmyuiTokens.controlHeightSm,
    fontSize: OhmyuiTokens.fontSizeSm,
    iconSize: OhmyuiTokens.iconSizeSm,
    iconGutter: 2.2,
    paddingY: 0.35,
    paddingX: 0.75,
  ),
  OhmyuiInputSize.md => (
    height: OhmyuiTokens.controlHeightMd,
    fontSize: OhmyuiTokens.fontSizeMd,
    iconSize: OhmyuiTokens.iconSizeMd,
    iconGutter: 2.5,
    paddingY: 0.55,
    paddingX: 0.9,
  ),
  OhmyuiInputSize.lg => (
    height: OhmyuiTokens.controlHeightLg,
    fontSize: OhmyuiTokens.fontSizeLg,
    iconSize: OhmyuiTokens.iconSizeLg,
    iconGutter: 2.8,
    paddingY: 0.65,
    paddingX: 1,
  ),
};
