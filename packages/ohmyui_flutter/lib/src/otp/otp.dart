// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file otp.dart
// @description OhmyuiOtp: a field for a one-time code, with a box for each
// character, groups, hidden characters, a label and messages, in seven colors,
// three looks and five sizes. A phone fills it with the code that it gets.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../field/field_feedback.dart';
import '../field/field_frame.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/motion.dart';
import 'otp_code.dart';

/// Color of the box with the focus of an [OhmyuiOtp].
enum OhmyuiOtpVariant {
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

/// Look of the boxes of an [OhmyuiOtp].
enum OhmyuiOtpAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on them.
  ghost,
}

/// Size of the boxes of an [OhmyuiOtp].
enum OhmyuiOtpSize {
  /// 28 pixels.
  xs,

  /// 34 pixels.
  sm,

  /// 42 pixels.
  md,

  /// 52 pixels.
  lg,

  /// 56 pixels.
  xl,
}

/// Characters that an [OhmyuiOtp] accepts.
enum OhmyuiOtpMode {
  /// Digits, with the numeric keyboard on a phone.
  numeric,

  /// Letters and digits.
  alphanumeric,
}

/// Field for a one-time code, with a box for each character.
///
/// The application keeps the code: [onChanged] gets the new one, and the field
/// shows it when it is built again with it. The box with the focus takes the
/// next character, and a pasted code fills every box. The arrows, Home and End
/// move between the boxes. The boxes get smaller where they do not fit.
///
/// ```dart
/// OhmyuiOtp(
///   label: 'Code that we sent you',
///   value: code,
///   onChanged: (String value) => setState(() => code = value),
///   onCompleted: verify,
/// )
/// ```
class OhmyuiOtp extends StatefulWidget {
  /// Creates a field.
  const OhmyuiOtp({
    super.key,
    required this.value,
    this.length = 6,
    this.groupSize = 0,
    this.mode = OhmyuiOtpMode.numeric,
    this.masked = false,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiOtpVariant.primary,
    this.appearance = OhmyuiOtpAppearance.outline,
    this.size = OhmyuiOtpSize.md,
    this.required = false,
    this.disabled = false,
    this.focusNode,
    this.autofocus = false,
    required this.onChanged,
    this.onCompleted,
  }) : assert(length > 0, 'A code has at least one character.');

  /// Code typed so far.
  final String value;

  /// Number of characters of the code.
  final int length;

  /// Number of boxes in a group, with a dash between the groups. With 0 there
  /// are no groups.
  final int groupSize;

  /// Characters that the code accepts.
  final OhmyuiOtpMode mode;

  /// Whether the characters are hidden, as in a password.
  final bool masked;

  /// Text above the boxes.
  final String label;

  /// Name that screen readers read without a [label]. When empty, "Verification
  /// code" in the language of the application.
  final String semanticLabel;

  /// Help text below the boxes. An error or success message replaces it.
  final String hint;

  /// Error message below the boxes. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the boxes. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the box with the focus.
  final OhmyuiOtpVariant variant;

  /// Look of the boxes.
  final OhmyuiOtpAppearance appearance;

  /// Size of the boxes.
  final OhmyuiOtpSize size;

  /// Whether the code is required.
  final bool required;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without [onChanged].
  final bool disabled;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Whether the field takes the focus when it appears.
  final bool autofocus;

  /// Called with the code when the user changes it.
  final ValueChanged<String>? onChanged;

  /// Called with the code when it has all its characters.
  final ValueChanged<String>? onCompleted;

  @override
  State<OhmyuiOtp> createState() => _OhmyuiOtpState();
}

class _OhmyuiOtpState extends State<OhmyuiOtp> {
  final GlobalKey _boxesKey = GlobalKey();
  late final TextEditingController _controller = TextEditingController(
    text: _clean(widget.value),
  );
  FocusNode? _ownFocusNode;
  bool _isHovered = false;

  /// Position of the caret when the field takes the focus with a tap.
  int? _tappedCaret;

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  bool get _allowsLetters => widget.mode == OhmyuiOtpMode.alphanumeric;

  /// Position of the caret in the code.
  int get _caret {
    final TextSelection selection = _controller.selection;
    return selection.isValid ? selection.start : _controller.text.length;
  }

  String _clean(String text) =>
      cleanOtp(text, length: widget.length, allowLetters: _allowsLetters);

  @override
  void initState() {
    super.initState();
    _focusNode.addListener(_handleFocusChanged);
  }

  @override
  void didUpdateWidget(OhmyuiOtp oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.focusNode != oldWidget.focusNode) {
      (oldWidget.focusNode ?? _ownFocusNode)?.removeListener(
        _handleFocusChanged,
      );
      _focusNode.addListener(_handleFocusChanged);
    }
    final String code = _clean(widget.value);
    if (code != _controller.text) {
      _controller.value = _valueOf((code: code, caret: code.length));
    }
  }

  @override
  void dispose() {
    _focusNode.removeListener(_handleFocusChanged);
    _controller.dispose();
    _ownFocusNode?.dispose();
    super.dispose();
  }

  /// Text of the field with a code. The character at the caret is selected, so
  /// that the next one replaces it.
  static TextEditingValue _valueOf(OtpEdit edit) => TextEditingValue(
    text: edit.code,
    selection: TextSelection(
      baseOffset: edit.caret,
      extentOffset: math.min(edit.caret + 1, edit.code.length),
    ),
  );

  void _moveTo(int caret) {
    final String code = _controller.text;
    _controller.value = _valueOf((
      code: code,
      caret: caret.clamp(0, code.length),
    ));
  }

  /// Puts the caret on the first empty box, or on the one that was tapped.
  void _handleFocusChanged() {
    if (!_focusNode.hasFocus) return;
    // On a computer the text is selected when it takes the focus: do it after.
    scheduleMicrotask(() {
      if (!mounted) return;
      _moveTo(_tappedCaret ?? _controller.text.length);
      _tappedCaret = null;
    });
  }

  void _handleTapped(Offset? position) {
    final RenderBox? boxes =
        _boxesKey.currentContext?.findRenderObject() as RenderBox?;
    if (position == null || boxes == null) return;
    final _OtpMetrics metrics = _metricsOf(widget.size);
    final int caret = otpBoxAt(
      boxes.globalToLocal(position).dx,
      size: metrics.box,
      gap: metrics.gap,
      separator: _separatorWidth,
      length: widget.length,
      groupSize: widget.groupSize,
    );
    if (!_focusNode.hasFocus) _tappedCaret = caret;
    _moveTo(caret);
  }

  /// Rules of the code, for each change that the platform makes.
  TextEditingValue _format(TextEditingValue old, TextEditingValue next) {
    final int length = old.text.length;
    return _valueOf(
      changeOtp(
        old.text,
        start: old.selection.isValid ? old.selection.start : length,
        end: old.selection.isValid ? old.selection.end : length,
        text: next.text,
        caret: next.selection.isValid ? next.selection.start : next.text.length,
        length: widget.length,
        allowLetters: _allowsLetters,
      ),
    );
  }

  void _handleChanged(String code) {
    widget.onChanged!(code);
    if (code.length == widget.length) widget.onCompleted?.call(code);
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowLeft:
        _moveTo(math.min(_caret, widget.length - 1) - 1);
      case LogicalKeyboardKey.arrowRight:
        _moveTo(_caret + 1);
      case LogicalKeyboardKey.home:
        _moveTo(0);
      case LogicalKeyboardKey.end:
        _moveTo(_controller.text.length);
      case LogicalKeyboardKey.delete:
        final OtpEdit old = (code: _controller.text, caret: _caret);
        final OtpEdit edit = deleteOtpForward(old);
        _controller.value = _valueOf(edit);
        if (edit != old) _handleChanged(edit.code);
      default:
        return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiOtpMessages texts = OhmyuiI18n.of(context).otp;
    final _OtpMetrics metrics = _metricsOf(widget.size);
    final bool isDisabled =
        widget.disabled ||
        widget.onChanged == null ||
        FieldsetScope.disabledOf(context);
    final FieldFeedback message = FieldFeedback(
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      hintColor: theme.colors.textSubtle,
    );
    final double inset = FieldBox.insetOf(metrics.box);

    return ExcludeFocus(
      excluding: isDisabled,
      child: FieldFrame(
        label: widget.label,
        required: widget.required,
        onLabelPressed: isDisabled ? null : _focusNode.requestFocus,
        inset: inset,
        fillsWidth: false,
        footer: message.isNotEmpty ? message : null,
        child: IgnorePointer(
          ignoring: isDisabled,
          child: Opacity(
            opacity: isDisabled ? 0.65 : 1,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              alignment: AlignmentDirectional.centerStart,
              child: MouseRegion(
                onEnter: (_) => setState(() => _isHovered = true),
                onExit: (_) => setState(() => _isHovered = false),
                child: Focus(
                  canRequestFocus: false,
                  skipTraversal: true,
                  includeSemantics: false,
                  onKeyEvent: _handleKey,
                  child: _editor(texts, metrics, inset, isDisabled: isDisabled),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The text of the platform, which is not visible, over the boxes.
  Widget _editor(
    OhmyuiOtpMessages texts,
    _OtpMetrics metrics,
    double inset, {
    required bool isDisabled,
  }) {
    const Color clear = Color(0x00000000);
    return TextEditor(
      controller: _controller,
      focusNode: _focusNode,
      style: const TextStyle(color: clear, fontSize: OhmyuiTokens.fontSizeMd),
      accent: clear,
      semanticLabel: <String>[
        widget.label,
        widget.semanticLabel,
        texts.label,
      ].firstWhere((String text) => text != ''),
      semanticHint: <String>[
        interpolate(
          _allowsLetters ? texts.characters : texts.digits,
          <String, Object>{'length': widget.length},
        ),
        <String>[
          widget.errorMessage,
          widget.successMessage,
          widget.hint,
        ].firstWhere((String text) => text != '', orElse: () => ''),
      ].where((String text) => text != '').join('\n'),
      invalid: widget.errorMessage != '',
      required: widget.required,
      disabled: isDisabled,
      autofocus: widget.autofocus,
      obscured: widget.masked,
      keyboardType: _allowsLetters ? TextInputType.text : TextInputType.number,
      corrected: false,
      autofillHints: const <String>[AutofillHints.oneTimeCode],
      formatters: <TextInputFormatter>[
        TextInputFormatter.withFunction(_format),
      ],
      hasHandles: false,
      onTapped: _handleTapped,
      onChanged: _handleChanged,
      builder: (BuildContext context, Widget text) => Padding(
        padding: EdgeInsets.symmetric(vertical: inset),
        child: Stack(
          children: <Widget>[
            ExcludeSemantics(
              child: _boxes(context, metrics, isDisabled: isDisabled),
            ),
            Positioned.fill(
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                child: text,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _boxes(
    BuildContext context,
    _OtpMetrics metrics, {
    required bool isDisabled,
  }) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final String code = _controller.text;
    final int active = _focusNode.hasFocus
        ? math.min(_caret, widget.length - 1)
        : -1;
    return Row(
      key: _boxesKey,
      mainAxisSize: MainAxisSize.min,
      // A code goes from left to right in every language.
      textDirection: TextDirection.ltr,
      spacing: metrics.gap,
      children: <Widget>[
        for (int index = 0; index < widget.length; index++) ...<Widget>[
          _box(
            theme,
            metrics,
            index < code.length ? code[index] : '',
            isActive: index == active,
            isDisabled: isDisabled,
          ),
          if (hasOtpSeparator(
            index,
            length: widget.length,
            groupSize: widget.groupSize,
          ))
            SizedBox(
              width: _separatorWidth,
              height: 2,
              child: DecoratedBox(
                decoration: ShapeDecoration(
                  color: theme.colors.borderControl,
                  shape: const StadiumBorder(),
                ),
              ),
            ),
        ],
      ],
    );
  }

  Widget _box(
    OhmyuiThemeData theme,
    _OtpMetrics metrics,
    String character, {
    required bool isActive,
    required bool isDisabled,
  }) {
    final FieldStatus status = FieldStatus.of(
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
    );
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final Color text = theme.colors.neutral.shade800;
    return SizedBox.square(
      dimension: metrics.box,
      child: Stack(
        alignment: Alignment.center,
        children: <Widget>[
          Positioned.fill(
            child: FieldSurface(
              color: color,
              appearance: switch (widget.appearance) {
                OhmyuiOtpAppearance.outline => FieldAppearance.outline,
                OhmyuiOtpAppearance.filled => FieldAppearance.filled,
                OhmyuiOtpAppearance.ghost => FieldAppearance.ghost,
              },
              status: status,
              focused: isActive,
              hovered: _isHovered,
              disabled: isDisabled,
            ),
          ),
          if (character == '')
            isActive
                ? _Caret(
                    height: metrics.box / 2,
                    color: FieldBox.colorsOf(
                      theme.colors,
                      status,
                      color,
                    ).strong,
                  )
                : const SizedBox.shrink()
          else if (widget.masked)
            SizedBox.square(
              dimension: 0.4 * metrics.text,
              child: DecoratedBox(
                decoration: BoxDecoration(color: text, shape: BoxShape.circle),
              ),
            )
          else
            Text(
              character,
              // The boxes do not grow with the text.
              textScaler: TextScaler.noScaling,
              style: TextStyle(
                color: text,
                fontFamily: theme.headingFontFamily,
                fontSize: metrics.text,
                fontWeight: OhmyuiTokens.fontWeightSemibold,
                fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
                height: OhmyuiTokens.fontLineHeightNone,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
        ],
      ),
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiOtpVariant.primary => colors.primary,
    OhmyuiOtpVariant.secondary => colors.secondary,
    OhmyuiOtpVariant.tertiary => colors.tertiary,
    OhmyuiOtpVariant.success => colors.success,
    OhmyuiOtpVariant.warning => colors.warning,
    OhmyuiOtpVariant.error => colors.error,
    OhmyuiOtpVariant.info => colors.info,
  };
}

/// Line that blinks in the box that takes the next character.
class _Caret extends StatefulWidget {
  const _Caret({required this.height, required this.color});

  final double height;
  final Color color;

  @override
  State<_Caret> createState() => _CaretState();
}

class _CaretState extends State<_Caret> {
  late final Timer _timer;
  bool _isVisible = true;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(
      const Duration(milliseconds: 500),
      (Timer timer) => setState(() => _isVisible = !_isVisible),
    );
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Opacity(
      opacity: _isVisible || reducesMotionOf(context) ? 1 : 0,
      child: SizedBox(
        width: 2,
        height: widget.height,
        child: DecoratedBox(
          decoration: ShapeDecoration(
            color: widget.color,
            shape: const StadiumBorder(),
          ),
        ),
      ),
    );
  }
}

/// Width of the dash between two groups.
const double _separatorWidth = 0.6 * OhmyuiTokens.fontSizeMd;

/// Side of a box, space between two boxes and size of the characters.
typedef _OtpMetrics = ({double box, double gap, double text});

_OtpMetrics _metricsOf(OhmyuiOtpSize size) => switch (size) {
  OhmyuiOtpSize.xs => (
    box: OhmyuiTokens.controlHeightXs,
    gap: OhmyuiTokens.spacing1_5,
    text: OhmyuiTokens.fontSizeSm,
  ),
  OhmyuiOtpSize.sm => (
    box: OhmyuiTokens.controlHeightSm,
    gap: OhmyuiTokens.spacing2,
    text: OhmyuiTokens.fontSizeLg,
  ),
  OhmyuiOtpSize.md => (
    box: OhmyuiTokens.controlHeightMd,
    gap: OhmyuiTokens.spacing2,
    text: OhmyuiTokens.fontSizeXl,
  ),
  OhmyuiOtpSize.lg => (
    box: OhmyuiTokens.controlHeightLg,
    gap: OhmyuiTokens.spacing2_5,
    text: OhmyuiTokens.fontSize2xl,
  ),
  OhmyuiOtpSize.xl => (
    box: 56,
    gap: OhmyuiTokens.spacing3,
    text: OhmyuiTokens.fontSize3xl,
  ),
};
