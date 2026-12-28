// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file number_input.dart
// @description OhmyuiNumberInput: a field for a number with the buttons that
// decrease and increase it, limits, a step, a prefix and a suffix, a hint and
// the validation messages, in seven colors, three looks and five sizes.

import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../field/field_size.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/touch_target.dart';
import 'number_step_button.dart';
import 'number_text.dart';

/// Color of the border and of the focus ring of a focused [OhmyuiNumberInput].
enum OhmyuiNumberInputVariant {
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

/// Look of an [OhmyuiNumberInput].
enum OhmyuiNumberInputAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiNumberInput].
enum OhmyuiNumberInputSize {
  /// 28 pixels high.
  xs,

  /// 34 pixels high.
  sm,

  /// 42 pixels high.
  md,

  /// 52 pixels high.
  lg,

  /// 56 pixels high.
  xl,
}

/// Place of the buttons of an [OhmyuiNumberInput].
enum OhmyuiNumberInputControls {
  /// One on each side of the number.
  sides,

  /// Both after the number.
  end,

  /// No buttons.
  none,
}

/// Field for a number.
///
/// The application keeps the value: [onChanged] gets the new one, null for an
/// empty field, and the field shows it when it is built again with it. While
/// the user types, it gets the value that the field will show at the end,
/// inside the limits; a text that is not a number goes away when the user
/// leaves the field.
///
/// A button that stays pressed goes on. The arrows up and down change the value
/// by one step, Page Up and Page Down by ten, Home and End go to the limits.
///
/// ```dart
/// OhmyuiNumberInput(
///   label: 'Seats',
///   value: seats,
///   min: 1,
///   max: 40,
///   onChanged: (num? value) => setState(() => seats = value?.toInt()),
/// )
/// ```
class OhmyuiNumberInput extends StatefulWidget {
  /// Creates a field.
  const OhmyuiNumberInput({
    super.key,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiNumberInputVariant.primary,
    this.appearance = OhmyuiNumberInputAppearance.outline,
    this.size = OhmyuiNumberInputSize.md,
    this.controls = OhmyuiNumberInputControls.sides,
    this.min,
    this.max,
    this.step = 1,
    this.precision,
    this.prefix = '',
    this.suffix = '',
    this.disabled = false,
    this.readOnly = false,
    this.required = false,
    this.focusNode,
    this.autofocus = false,
    required this.value,
    required this.onChanged,
  });

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label].
  final String semanticLabel;

  /// Text shown in the empty field.
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the border and of the focus ring when the field has the focus.
  final OhmyuiNumberInputVariant variant;

  /// Look of the field.
  final OhmyuiNumberInputAppearance appearance;

  /// Size of the field.
  final OhmyuiNumberInputSize size;

  /// Place of the buttons that decrease and increase the value.
  final OhmyuiNumberInputControls controls;

  /// Lowest value.
  final num? min;

  /// Highest value.
  final num? max;

  /// Amount that the buttons and the arrows add or take away.
  final num step;

  /// Number of decimals of the value, which is rounded to it. When null, the
  /// field keeps the decimals that the user types, and shows at least the ones
  /// of the [step].
  final int? precision;

  /// Text before the number, such as a currency.
  final String prefix;

  /// Text after the number, such as a unit.
  final String suffix;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without [onChanged].
  final bool disabled;

  /// Whether the value can be selected but not changed.
  final bool readOnly;

  /// Whether the field is required.
  final bool required;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Whether the field takes the focus when it appears.
  final bool autofocus;

  /// Current value, or null when the field is empty.
  final num? value;

  /// Called with the value when the user changes it.
  final ValueChanged<num?>? onChanged;

  @override
  State<OhmyuiNumberInput> createState() => _OhmyuiNumberInputState();
}

class _OhmyuiNumberInputState extends State<OhmyuiNumberInput> {
  final TextEditingController _controller = TextEditingController();
  FocusNode? _ownFocusNode;

  /// Last value of the application, or the one that it was just given.
  late num? _value = widget.value;

  /// Whether the text is the one that the user is typing, which is not always
  /// the one of the value.
  bool _isTyping = false;

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // The language decides the decimal separator.
    if (!_isTyping) _showValue();
  }

  @override
  void didUpdateWidget(OhmyuiNumberInput oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.value != _value) {
      _value = widget.value;
      _isTyping = false;
    }
    if (!_isTyping) _showValue();
  }

  @override
  void dispose() {
    _controller.dispose();
    _ownFocusNode?.dispose();
    super.dispose();
  }

  String _textOf(num? value) => formatNumber(
    value,
    step: widget.step,
    precision: widget.precision,
    language: OhmyuiI18n.languageOf(context),
  );

  /// Writes the value in the field.
  void _showValue() {
    final String text = _textOf(_value);
    if (_controller.text == text) return;
    _controller.value = TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }

  num? _limited(num? value) => value == null
      ? null
      : limitNumber(
          value,
          min: widget.min,
          max: widget.max,
          precision: widget.precision,
        );

  void _report(num? value) {
    if (value == _value) return;
    _value = value;
    widget.onChanged!(value);
  }

  void _handleTyped(String text) {
    _isTyping = true;
    final TypedNumber typed = parseNumber(text);
    if (typed.isValid) _report(_limited(typed.value));
  }

  /// Shows the value in place of the typed text, when the user leaves the
  /// field.
  void _finishTyping() {
    if (!_isTyping) return;
    _isTyping = false;
    _value = widget.value;
    _showValue();
  }

  void _setValue(num value) {
    _isTyping = false;
    _report(_limited(value));
    _showValue();
  }

  void _step(int steps) => _setValue(addSteps(_value, steps, widget.step));

  /// Whether the value can go up, or down with a negative [direction].
  bool _canStep(int direction) {
    final num? value = _value;
    if (widget.readOnly) return false;
    if (value == null) return true;
    final num? limit = direction > 0 ? widget.max : widget.min;
    return limit == null || (direction > 0 ? value < limit : value > limit);
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    if (event is KeyUpEvent ||
        widget.readOnly ||
        // With another key these select the text.
        keyboard.isShiftPressed ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed ||
        keyboard.isAltPressed) {
      return KeyEventResult.ignored;
    }
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowUp:
        _step(1);
      case LogicalKeyboardKey.arrowDown:
        _step(-1);
      case LogicalKeyboardKey.pageUp:
        _step(10);
      case LogicalKeyboardKey.pageDown:
        _step(-10);
      case LogicalKeyboardKey.home when widget.min != null:
        _setValue(widget.min!);
      case LogicalKeyboardKey.end when widget.max != null:
        _setValue(widget.max!);
      default:
        return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final bool isDisabled =
        widget.disabled ||
        widget.onChanged == null ||
        FieldsetScope.disabledOf(context);
    return ExcludeFocus(
      excluding: isDisabled,
      child: TextFieldTapRegion(
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onKeyEvent: _handleKey,
          onFocusChange: (bool hasFocus) {
            if (!hasFocus) _finishTyping();
          },
          child: ListenableBuilder(
            listenable: Listenable.merge(<Listenable>[_controller, _focusNode]),
            builder: (BuildContext context, Widget? child) =>
                _field(context, isDisabled: isDisabled),
          ),
        ),
      ),
    );
  }

  Widget _field(BuildContext context, {required bool isDisabled}) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final FieldSize metrics = _metricsOf(widget.size);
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
    final bool isCentered = widget.controls == OhmyuiNumberInputControls.sides;
    final OhmyuiNumberInputMessages texts = OhmyuiI18n.of(context).numberInput;
    final Widget decrease = _button(
      metrics,
      icon: OhmyuiIcons.minus,
      label: texts.decrease,
      direction: -1,
      isDisabled: isDisabled,
    );
    final Widget increase = _button(
      metrics,
      icon: OhmyuiIcons.plus,
      label: texts.increase,
      direction: 1,
      isDisabled: isDisabled,
    );
    final Widget number = Expanded(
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
          fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
        ),
        align: isCentered ? TextAlign.center : TextAlign.start,
        accent: FieldBox.colorsOf(theme.colors, status, color).strong,
        placeholder: widget.placeholder,
        semanticLabel: <String>[
          widget.label,
          widget.semanticLabel,
          widget.placeholder,
        ].firstWhere((String text) => text != '', orElse: () => ''),
        semanticHint: <String>[
          widget.prefix,
          widget.suffix,
          message,
        ].where((String text) => text != '').join('\n'),
        invalid: status == FieldStatus.error,
        required: widget.required,
        disabled: isDisabled,
        readOnly: widget.readOnly,
        autofocus: widget.autofocus,
        keyboardType: TextInputType.numberWithOptions(
          signed: (widget.min ?? -1) < 0,
          decimal: (widget.precision ?? decimalsOf(widget.step)) > 0,
        ),
        corrected: false,
        formatters: <TextInputFormatter>[
          FilteringTextInputFormatter.allow(RegExp(r'[-+.,\d\s]')),
        ],
        onChanged: _handleTyped,
        onSubmitted: (String text) => _finishTyping(),
        builder: (BuildContext context, Widget text) =>
            _content(theme, metrics, text, isCentered: isCentered),
      ),
    );

    return FieldBox(
      height: metrics.height,
      color: color,
      appearance: switch (widget.appearance) {
        OhmyuiNumberInputAppearance.outline => FieldAppearance.outline,
        OhmyuiNumberInputAppearance.filled => FieldAppearance.filled,
        OhmyuiNumberInputAppearance.ghost => FieldAppearance.ghost,
      },
      status: status,
      focused: _focusNode.hasFocus,
      disabled: isDisabled,
      readOnly: widget.readOnly,
      label: widget.label,
      required: widget.required,
      onLabelPressed: _focusNode.requestFocus,
      message: message,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: switch (widget.controls) {
          OhmyuiNumberInputControls.sides => <Widget>[
            decrease,
            number,
            increase,
          ],
          OhmyuiNumberInputControls.end => <Widget>[number, decrease, increase],
          OhmyuiNumberInputControls.none => <Widget>[number],
        },
      ),
    );
  }

  Widget _button(
    FieldSize metrics, {
    required IconData icon,
    required String label,
    required int direction,
    required bool isDisabled,
  }) {
    final bool isAtSide = widget.controls == OhmyuiNumberInputControls.sides;
    return NumberStepButton(
      icon: icon,
      iconSize: metrics.iconSize,
      label: label,
      width: math.max(
        isAtSide ? metrics.height : 0.85 * metrics.height,
        touchTargetSize,
      ),
      inset: FieldBox.insetOf(metrics.height),
      isAtStart: isAtSide && direction < 0,
      isAtEnd: direction > 0,
      onStep: isDisabled || !_canStep(direction)
          ? null
          : () => _step(direction),
    );
  }

  /// The number between its prefix and its suffix.
  Widget _content(
    OhmyuiThemeData theme,
    FieldSize metrics,
    Widget text, {
    required bool isCentered,
  }) {
    const double border = FieldBox.borderWidth;
    final bool hasButtons = widget.controls != OhmyuiNumberInputControls.none;
    Widget affix(String text) => ExcludeSemantics(
      child: Text(
        text,
        maxLines: 1,
        style: TextStyle(
          color: theme.colors.textSubtle,
          fontFamily: theme.bodyFontFamily,
          fontSize: metrics.fontSize,
          fontWeight: OhmyuiTokens.fontWeightMedium,
          height: OhmyuiTokens.fontLineHeightNormal,
          leadingDistribution: TextLeadingDistribution.even,
          decoration: TextDecoration.none,
        ),
      ),
    );
    return Padding(
      padding: EdgeInsetsDirectional.only(
        top: FieldBox.insetOf(metrics.height) + border,
        bottom: FieldBox.insetOf(metrics.height) + border,
        start: metrics.paddingX - (isCentered ? border : 0),
        end: metrics.paddingX - (hasButtons ? border : 0),
      ),
      child: Row(
        mainAxisAlignment: isCentered
            ? MainAxisAlignment.center
            : MainAxisAlignment.start,
        spacing: 0.35 * metrics.fontSize,
        children: <Widget>[
          if (widget.prefix != '') affix(widget.prefix),
          if (isCentered)
            // As wide as the number, with the prefix and the suffix next to it.
            Flexible(
              child: IntrinsicWidth(
                child: ConstrainedBox(
                  constraints: BoxConstraints(
                    minWidth: widget.placeholder == '' ? metrics.fontSize : 0,
                  ),
                  child: text,
                ),
              ),
            )
          else
            Expanded(child: text),
          if (widget.suffix != '') affix(widget.suffix),
        ],
      ),
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiNumberInputVariant.primary => colors.primary,
    OhmyuiNumberInputVariant.secondary => colors.secondary,
    OhmyuiNumberInputVariant.tertiary => colors.tertiary,
    OhmyuiNumberInputVariant.success => colors.success,
    OhmyuiNumberInputVariant.warning => colors.warning,
    OhmyuiNumberInputVariant.error => colors.error,
    OhmyuiNumberInputVariant.info => colors.info,
  };
}

FieldSize _metricsOf(OhmyuiNumberInputSize size) => switch (size) {
  OhmyuiNumberInputSize.xs => FieldSize.xs,
  OhmyuiNumberInputSize.sm => FieldSize.sm,
  OhmyuiNumberInputSize.md => FieldSize.md,
  OhmyuiNumberInputSize.lg => FieldSize.lg,
  OhmyuiNumberInputSize.xl => FieldSize.xl,
};
