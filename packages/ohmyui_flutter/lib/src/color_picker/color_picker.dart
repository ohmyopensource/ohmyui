// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_picker.dart
// @description OhmyuiColorPicker: a text field for a color, with a sample of it
// and a button that opens the area of the saturation and of the brightness, the
// sliders of the hue and of the opacity and the suggested colors, with a clear
// button, a label and messages, in seven colors, three looks and five sizes.

import 'package:flutter/widgets.dart';

import '../field/field_box.dart';
import '../field/field_size.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../picker/picker_field.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'color_format.dart';
import 'color_paint.dart';
import 'color_panel.dart';
import 'color_swatch.dart';

/// Color of a focused [OhmyuiColorPicker].
enum OhmyuiColorPickerVariant {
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

/// Look of the field of an [OhmyuiColorPicker].
enum OhmyuiColorPickerAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiColorPicker].
enum OhmyuiColorPickerSize {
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

/// Text field for a color, with a button that opens the controls to choose it.
///
/// The application keeps the value: [onChanged] gets the new one, null when the
/// user clears the field, and the field shows it when it is built again with
/// it. The controls change it at once: a tap outside closes them, Escape gives
/// back the color that the field had.
///
/// The user can type the color in hex, `rgb()` and `hsl()` form; the field
/// writes it in its [format]. With the keyboard, Alt and the arrow down open the
/// controls.
///
/// ```dart
/// OhmyuiColorPicker(
///   label: 'Color of the course',
///   value: color,
///   swatches: const <OhmyuiColorSwatch>[
///     OhmyuiColorSwatch(Color(0xFF3B82F6), label: 'Blue'),
///     OhmyuiColorSwatch(Color(0xFF22C55E), label: 'Green'),
///   ],
///   onChanged: (Color? value) => setState(() => color = value),
/// )
/// ```
class OhmyuiColorPicker extends StatefulWidget {
  /// Creates a field for a color.
  const OhmyuiColorPicker({
    super.key,
    this.format = OhmyuiColorFormat.hex,
    this.alpha = false,
    this.swatches = const <OhmyuiColorSwatch>[],
    this.pickFromScreen,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiColorPickerVariant.primary,
    this.appearance = OhmyuiColorPickerAppearance.outline,
    this.size = OhmyuiColorPickerSize.md,
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.focusNode,
    required this.value,
    required this.onChanged,
  });

  /// Form of the written color.
  final OhmyuiColorFormat format;

  /// Whether the color has an opacity, with its slider. Without it, every color
  /// is opaque.
  final bool alpha;

  /// Suggested colors, below the sliders.
  final List<OhmyuiColorSwatch> swatches;

  /// Lets the user pick a color from the screen, with a plugin of the
  /// application, and returns it, or null. When null, there is no button for it.
  final Future<Color?> Function()? pickFromScreen;

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label]. When empty, "Choose
  /// color" in the language of the application.
  final String semanticLabel;

  /// Text shown in the empty field. When empty, an example of the [format].
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the focused field and of the focus in the dialog.
  final OhmyuiColorPickerVariant variant;

  /// Look of the field.
  final OhmyuiColorPickerAppearance appearance;

  /// Size of the field and of the dialog.
  final OhmyuiColorPickerSize size;

  /// Whether a button clears the value.
  final bool clearable;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without [onChanged].
  final bool disabled;

  /// Whether a value is required.
  final bool required;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Chosen color, or null when there is none.
  final Color? value;

  /// Called with the color when the user changes it, or with null when the user
  /// clears the field.
  final ValueChanged<Color?>? onChanged;

  @override
  State<OhmyuiColorPicker> createState() => _OhmyuiColorPickerState();
}

class _OhmyuiColorPickerState extends State<OhmyuiColorPicker> {
  /// Color that the dialog shows. It is more exact than the value.
  late HSVColor _shown;

  Color? get _chosen => switch (widget.value) {
    final Color color => fieldColorOf(color, hasOpacity: widget.alpha),
    null => null,
  };

  @override
  void initState() {
    super.initState();
    _shown = dialogColorOf(_chosen, const HSVColor.fromAHSV(1, 0, 0, 0));
  }

  @override
  void didUpdateWidget(OhmyuiColorPicker oldWidget) {
    super.didUpdateWidget(oldWidget);
    _shown = dialogColorOf(_chosen, _shown);
  }

  void _change(HSVColor color, PickerDialog<Color> dialog) {
    setState(() => _shown = color);
    dialog.change(color.toColor());
  }

  Future<void> _pickFromScreen(PickerDialog<Color> dialog) async {
    final Color? picked = await widget.pickFromScreen!();
    if (picked == null || !mounted || widget.onChanged == null) return;
    final HSVColor color = dialogColorOf(
      fieldColorOf(picked, hasOpacity: false),
      _shown,
    );
    // The opacity is not on the screen.
    _change(color.withAlpha(_shown.alpha), dialog);
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiColorPickerMessages texts = OhmyuiI18n.of(context).colorPicker;
    final Color? chosen = _chosen;
    String format(Color color) =>
        formatColor(color, widget.format, hue: _shown.hue);
    final FieldSize size = switch (widget.size) {
      OhmyuiColorPickerSize.xs => FieldSize.xs,
      OhmyuiColorPickerSize.sm => FieldSize.sm,
      OhmyuiColorPickerSize.md => FieldSize.md,
      OhmyuiColorPickerSize.lg => FieldSize.lg,
      OhmyuiColorPickerSize.xl => FieldSize.xl,
    };

    return PickerField<Color>(
      value: chosen,
      format: format,
      parse: (String text, {required bool isTyping}) =>
          switch (parseColor(text, isTyping: isTyping)) {
            final Color color => fieldColorOf(color, hasOpacity: widget.alpha),
            null => null,
          },
      icon: OhmyuiIcons.palette,
      leading: ColorSample(
        color: chosen,
        size: size.iconSize + OhmyuiTokens.spacing1,
        radius: OhmyuiTokens.radiusXs,
      ),
      texts: (
        choose: texts.choose,
        toggle: chosen == null
            ? texts.choose
            : interpolate(texts.change, <String, Object>{
                'color': format(chosen),
              }),
        clear: texts.clear,
        format: texts.format,
      ),
      label: widget.label,
      semanticLabel: widget.semanticLabel,
      placeholder: widget.placeholder != ''
          ? widget.placeholder
          : widget.format.example,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      appearance: switch (widget.appearance) {
        OhmyuiColorPickerAppearance.outline => FieldAppearance.outline,
        OhmyuiColorPickerAppearance.filled => FieldAppearance.filled,
        OhmyuiColorPickerAppearance.ghost => FieldAppearance.ghost,
      },
      size: size,
      clearable: widget.clearable,
      disabled: widget.disabled,
      required: widget.required,
      focusNode: widget.focusNode,
      onChanged: widget.onChanged,
      isReversible: true,
      dialogBuilder: (BuildContext context, PickerDialog<Color> dialog) =>
          ColorPanel(
            color: _shown,
            hasOpacity: widget.alpha,
            swatches: <ColorSwatchView>[
              for (final OhmyuiColorSwatch swatch in widget.swatches)
                _viewOf(swatch, chosen),
            ],
            accent: _colorOf(OhmyuiTheme.of(context).colors),
            size: switch (widget.size) {
              OhmyuiColorPickerSize.xs ||
              OhmyuiColorPickerSize.sm => ColorPanelSize.sm,
              OhmyuiColorPickerSize.md ||
              OhmyuiColorPickerSize.lg => ColorPanelSize.md,
              OhmyuiColorPickerSize.xl => ColorPanelSize.lg,
            },
            onChanged: (HSVColor color) => _change(color, dialog),
            onSwatchChosen: dialog.change,
            onPickedFromScreen: widget.pickFromScreen == null
                ? null
                : () => _pickFromScreen(dialog),
            onDone: dialog.close,
          ),
    );
  }

  ColorSwatchView _viewOf(OhmyuiColorSwatch swatch, Color? chosen) {
    final Color color = fieldColorOf(swatch.color, hasOpacity: widget.alpha);
    return (
      color: color,
      label: swatch.label != ''
          ? swatch.label
          : formatColor(color, widget.format),
      isChosen: color == chosen,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiColorPickerVariant.primary => colors.primary,
    OhmyuiColorPickerVariant.secondary => colors.secondary,
    OhmyuiColorPickerVariant.tertiary => colors.tertiary,
    OhmyuiColorPickerVariant.success => colors.success,
    OhmyuiColorPickerVariant.warning => colors.warning,
    OhmyuiColorPickerVariant.error => colors.error,
    OhmyuiColorPickerVariant.info => colors.info,
  };
}
