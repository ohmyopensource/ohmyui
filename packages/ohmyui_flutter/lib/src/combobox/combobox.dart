// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file combobox.dart
// @description OhmyuiCombobox: a text field that filters a list of options
// while the user types, with groups, a second line on the options, free text, a
// clear button, a loading state, a search on a server and messages, in seven
// colors, three looks and five sizes.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../field/field_overlay.dart';
import '../field/field_size.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../listbox/listbox.dart';
import '../listbox/listbox_panel.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/touch_target.dart';

/// Color of the border and of the focus ring of a focused [OhmyuiCombobox], and
/// of its chosen option.
enum OhmyuiComboboxVariant {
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

/// Look of the field of an [OhmyuiCombobox].
enum OhmyuiComboboxAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiCombobox].
enum OhmyuiComboboxSize {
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

/// How the typed text filters the options of an [OhmyuiCombobox].
enum OhmyuiComboboxFilter {
  /// The options that contain the text.
  contains,

  /// The options that start with the text.
  startsWith,

  /// Every option: they come already filtered, such as from a server.
  none,
}

/// Option of an [OhmyuiCombobox].
@immutable
class OhmyuiComboboxOption<T extends Object> implements ListboxItem {
  /// Creates an option.
  const OhmyuiComboboxOption({
    required this.value,
    required this.label,
    this.description = '',
    this.group = '',
    this.disabled = false,
  });

  /// Value that the combobox passes to the application.
  final T value;

  @override
  final String label;

  @override
  final String description;

  @override
  final String group;

  @override
  final bool disabled;
}

/// Text field with a list of options that the typed text filters, without case
/// and accents.
///
/// The application keeps the chosen value: [onChanged] gets the new one, and
/// the combobox shows it when it is built again with it. While the user types,
/// Enter chooses the first option that is found. When the user leaves the
/// field, a text that is the label of an option chooses it; any other text goes
/// away, unless [createValue] makes a value of it.
///
/// ```dart
/// OhmyuiCombobox<City>(
///   label: 'City',
///   options: <OhmyuiComboboxOption<City>>[
///     for (final City city in cities)
///       OhmyuiComboboxOption<City>(value: city, label: city.name),
///   ],
///   value: city,
///   onChanged: (City? value) => setState(() => city = value),
/// )
/// ```
class OhmyuiCombobox<T extends Object> extends StatefulWidget {
  /// Creates a combobox.
  const OhmyuiCombobox({
    super.key,
    required this.options,
    required this.value,
    this.filter = OhmyuiComboboxFilter.contains,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiComboboxVariant.primary,
    this.appearance = OhmyuiComboboxAppearance.outline,
    this.size = OhmyuiComboboxSize.md,
    this.createValue,
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.loading = false,
    this.minLength = 0,
    this.searchDebounce = const Duration(milliseconds: 300),
    this.maxHeight = 280,
    this.focusNode,
    required this.onChanged,
    this.onSearchChanged,
  });

  /// Options, in the order of the list. The ones of a group go together.
  final List<OhmyuiComboboxOption<T>> options;

  /// Chosen value, or null when nothing is chosen.
  final T? value;

  /// How the typed text filters the options.
  final OhmyuiComboboxFilter filter;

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

  /// Color of the focused field and of the chosen option.
  final OhmyuiComboboxVariant variant;

  /// Look of the field.
  final OhmyuiComboboxAppearance appearance;

  /// Size of the field and of the list.
  final OhmyuiComboboxSize size;

  /// Makes a value of a text that is not an option. The field shows that value
  /// as its `toString`. When null, only the options can be chosen.
  final T Function(String text)? createValue;

  /// Whether a button clears the value and the text.
  final bool clearable;

  /// Whether the combobox is disabled. It is also disabled when its group is,
  /// or without [onChanged].
  final bool disabled;

  /// Whether a value is required.
  final bool required;

  /// Whether other options are loading: the list tells it.
  final bool loading;

  /// Number of typed letters from which the list opens.
  final int minLength;

  /// Pause after the last letter before [onSearchChanged].
  final Duration searchDebounce;

  /// Highest height of the list.
  final double maxHeight;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Called with the value that the user chooses, or with null when the user
  /// clears the field.
  final ValueChanged<T?>? onChanged;

  /// Called with the typed text after a pause, to load the options from a
  /// server.
  final ValueChanged<String>? onSearchChanged;

  @override
  State<OhmyuiCombobox<T>> createState() => _OhmyuiComboboxState<T>();
}

class _OhmyuiComboboxState<T extends Object> extends State<OhmyuiCombobox<T>> {
  late final TextEditingController _controller = TextEditingController(
    text: _valueText,
  );
  final ListboxNodes _nodes = ListboxNodes();
  FocusNode? _ownFocusNode;
  Timer? _searchTimer;

  /// Whether the text is the one that the user is typing, not the one of the
  /// value.
  bool _isTyping = false;
  bool _isOpen = false;

  /// Option of the value. The options that come from a server can lose it while
  /// the user types.
  OhmyuiComboboxOption<T>? _chosen;

  /// Index of the option that the user highlighted, or null for the one that
  /// the typed text finds.
  int? _highlighted;

  /// Whether the keyboard highlighted it: screen readers read it.
  bool _isMovedByKey = false;

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  /// Text of the value: the label of its option, or the value itself.
  String get _valueText {
    final T? value = widget.value;
    if (value == null) return '';
    for (final OhmyuiComboboxOption<T> option in widget.options) {
      if (option.value == value) _chosen = option;
    }
    return _chosen?.value == value ? _chosen!.label : '$value';
  }

  String get _query => _isTyping ? _controller.text : '';

  /// Options of the list, with the typed text.
  List<OhmyuiComboboxOption<T>> get _shown => searchItems(
    widget.options,
    _query,
    filter: switch (widget.filter) {
      OhmyuiComboboxFilter.contains => ListboxFilter.contains,
      OhmyuiComboboxFilter.startsWith => ListboxFilter.startsWith,
      OhmyuiComboboxFilter.none => ListboxFilter.none,
    },
  );

  /// Index of the highlighted option among the [shown] ones, or -1. The typed
  /// text highlights the first one or, where any text is a value, only the one
  /// with that label.
  int _activeIn(List<OhmyuiComboboxOption<T>> shown) {
    if (_highlighted case final int index) {
      return index < shown.length ? index : -1;
    }
    if (!_isTyping) return -1;
    return widget.createValue == null
        ? firstEnabled(shown)
        : labelIndex(shown, _controller.text);
  }

  /// Whether the list has something to show.
  bool _isVisible(List<OhmyuiComboboxOption<T>> shown) =>
      _isOpen &&
      (shown.isNotEmpty || widget.loading || widget.createValue == null);

  bool _isDisabled(BuildContext context) =>
      widget.disabled ||
      widget.onChanged == null ||
      FieldsetScope.disabledOf(context);

  @override
  void didUpdateWidget(OhmyuiCombobox<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    // A new value takes the place of the typed text.
    if (widget.value != oldWidget.value) _isTyping = false;
    if (!_isTyping) _showValue();
    if (_isDisabled(context)) _isOpen = false;
  }

  @override
  void dispose() {
    _searchTimer?.cancel();
    _controller.dispose();
    _nodes.dispose();
    _ownFocusNode?.dispose();
    super.dispose();
  }

  void _showValue() {
    final String text = _valueText;
    if (_controller.text == text) return;
    _controller.value = TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }

  /// Opens the list. Without a typed text it has all the options, with the
  /// chosen one highlighted, or else the one that [highlight] finds.
  void _open([int Function(List<ListboxItem> items)? highlight]) {
    if (_isOpen) return;
    int? highlighted;
    if (_isTyping) {
      if (_controller.text.trim().length < widget.minLength) return;
    } else {
      final List<OhmyuiComboboxOption<T>> shown = _shown;
      highlighted = shown.indexWhere(
        (OhmyuiComboboxOption<T> option) => option.value == widget.value,
      );
      if (highlighted < 0 && highlight != null) highlighted = highlight(shown);
    }
    setState(() {
      _isOpen = true;
      _highlighted = highlighted;
      _isMovedByKey = highlight != null;
    });
  }

  void _close() {
    if (_isOpen) setState(() => _isOpen = false);
  }

  /// Highlights an option with the keyboard.
  void _moveTo(int index) {
    setState(() {
      _highlighted = index;
      _isMovedByKey = true;
    });
    _revealActive();
  }

  /// Scrolls the list to the highlighted option, once the list is up to date.
  void _revealActive() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _nodes.reveal(_activeIn(_shown));
    });
  }

  /// Passes a value to the application, and shows the one that the application
  /// has in place of the typed text.
  void _change(T? value) {
    _searchTimer?.cancel();
    setState(() => _isTyping = false);
    if (value != widget.value) widget.onChanged!(value);
    _showValue();
  }

  void _choose(int index) {
    final T value = _shown[index].value;
    _close();
    _change(value);
  }

  /// Turns the typed text into a value.
  void _commit() {
    if (!_isTyping) return;
    final String text = _controller.text.trim();
    final int index = labelIndex(widget.options, text);
    _change(
      text == ''
          ? null
          : index >= 0
          ? widget.options[index].value
          : widget.createValue?.call(text) ?? widget.value,
    );
  }

  void _leave() {
    _commit();
    _close();
  }

  void _clear() {
    _close();
    _change(null);
    // The button goes away with the text: keep the focus in the field.
    _focusNode.requestFocus();
  }

  void _handleTyped(String text) {
    setState(() {
      _isTyping = true;
      _isOpen = text.trim().length >= widget.minLength;
      _highlighted = null;
      _isMovedByKey = false;
    });
    _revealActive();
    _searchTimer?.cancel();
    if (widget.onSearchChanged == null) return;
    if (widget.searchDebounce == Duration.zero) {
      widget.onSearchChanged!(text);
    } else {
      _searchTimer = Timer(
        widget.searchDebounce,
        () => widget.onSearchChanged?.call(text),
      );
    }
  }

  /// Chooses the highlighted option, or takes the text as it is.
  void _handleSubmitted(String text) {
    final List<OhmyuiComboboxOption<T>> shown = _shown;
    final int active = _activeIn(shown);
    if (_isVisible(shown) && active >= 0) {
      _choose(active);
    } else {
      _leave();
    }
  }

  /// Opens or closes the list with the button. On a phone the list opens
  /// without the keyboard, which leaves it more space.
  void _handleTogglePressed() {
    if (_isOpen) {
      _close();
      return;
    }
    if (!isTouchPlatform) _focusNode.requestFocus();
    _open();
  }

  /// Keys of the field that are not for its text. Enter confirms the text.
  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final List<OhmyuiComboboxOption<T>> shown = _shown;
    final bool isVisible = _isVisible(shown);
    final bool isAltPressed = HardwareKeyboard.instance.isAltPressed;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowUp when isAltPressed:
        _close();
      case LogicalKeyboardKey.arrowDown when isAltPressed:
        _open();
      case LogicalKeyboardKey.arrowDown when isVisible:
        _moveTo(stepEnabled(shown, _activeIn(shown), 1));
      case LogicalKeyboardKey.arrowUp when isVisible:
        _moveTo(stepEnabled(shown, _activeIn(shown), -1));
      case LogicalKeyboardKey.arrowDown:
        _isOpen = false;
        _open(firstEnabled);
      case LogicalKeyboardKey.arrowUp:
        _isOpen = false;
        _open(lastEnabled);
      case LogicalKeyboardKey.escape when isVisible:
        _close();
      case LogicalKeyboardKey.escape when _isTyping:
        setState(() {
          _isTyping = false;
          _isOpen = false;
        });
        _showValue();
      case LogicalKeyboardKey.escape when widget.value != null:
        _close();
        _change(null);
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
    final OhmyuiComboboxMessages texts = OhmyuiI18n.of(context).combobox;
    final FieldSize metrics = _metricsOf(widget.size);
    final FieldStatus status = FieldStatus.of(
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
    );
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final Color accent = FieldBox.colorsOf(theme.colors, status, color).strong;
    final String message = switch (status) {
      FieldStatus.none => widget.hint,
      FieldStatus.success => widget.successMessage,
      FieldStatus.error => widget.errorMessage,
    };
    final List<OhmyuiComboboxOption<T>> shown = _shown;
    final bool isVisible = _isVisible(shown);

    return FieldBox(
      height: metrics.height,
      color: color,
      appearance: switch (widget.appearance) {
        OhmyuiComboboxAppearance.outline => FieldAppearance.outline,
        OhmyuiComboboxAppearance.filled => FieldAppearance.filled,
        OhmyuiComboboxAppearance.ghost => FieldAppearance.ghost,
      },
      status: status,
      focused: _focusNode.hasFocus || isVisible,
      disabled: isDisabled,
      label: widget.label,
      required: widget.required,
      onLabelPressed: _focusNode.requestFocus,
      message: message,
      child: FieldOverlay(
        isOpen: isVisible,
        inset: FieldBox.insetOf(metrics.height),
        onOpened: _revealActive,
        onClosed: _close,
        onLeft: _leave,
        overlayBuilder: (BuildContext context) =>
            _list(metrics, texts, accent, shown),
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
                  metrics,
                  accent,
                  message,
                  isInvalid: status == FieldStatus.error,
                  isDisabled: isDisabled,
                  isVisible: isVisible,
                ),
              ),
            ),
            ..._icons(
              theme,
              metrics,
              status,
              texts,
              isDisabled: isDisabled,
              isVisible: isVisible,
            ),
          ],
        ),
      ),
    );
  }

  Widget _text(
    OhmyuiThemeData theme,
    FieldSize metrics,
    Color accent,
    String message, {
    required bool isInvalid,
    required bool isDisabled,
    required bool isVisible,
  }) {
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
      placeholder: widget.placeholder,
      semanticLabel: _name,
      semanticHint: message,
      expanded: isVisible,
      invalid: isInvalid,
      required: widget.required,
      disabled: isDisabled,
      corrected: false,
      // On a phone the keyboard closes with the choice.
      keepsFocus: !isTouchPlatform,
      onTapped: (Offset? position) => _open(),
      onChanged: _handleTyped,
      onSubmitted: _handleSubmitted,
      builder: (BuildContext context, Widget text) => Padding(
        padding: EdgeInsetsDirectional.only(
          top: FieldBox.insetOf(metrics.height) + FieldBox.borderWidth,
          bottom: FieldBox.insetOf(metrics.height) + FieldBox.borderWidth,
          start: metrics.paddingX,
          end: math.max(0, metrics.gap - _overhangOf(metrics)),
        ),
        child: Align(alignment: AlignmentDirectional.centerStart, child: text),
      ),
    );
  }

  /// Space around the icon of a button that is part of the button.
  double _overhangOf(FieldSize metrics) =>
      (OhmyuiTokens.controlTargetMin - metrics.iconSize) / 2;

  /// The clear button, or the icon of the validation state, and the button that
  /// opens the list.
  List<Widget> _icons(
    OhmyuiThemeData theme,
    FieldSize metrics,
    FieldStatus status,
    OhmyuiComboboxMessages texts, {
    required bool isDisabled,
    required bool isVisible,
  }) {
    final double overhang = _overhangOf(metrics);
    return <Widget>[
      if (widget.clearable &&
          !isDisabled &&
          (widget.value != null || _controller.text != ''))
        FieldButton(
          icon: OhmyuiIcons.x,
          iconSize: metrics.iconSize,
          label: texts.clear,
          end: math.max(0, metrics.gap - 2 * overhang),
          onPressed: _clear,
        )
      else if (status != FieldStatus.none)
        Padding(
          padding: EdgeInsetsDirectional.only(
            end: math.max(metrics.gap, 2 * overhang) - overhang,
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
        icon: OhmyuiIcons.chevronDown,
        iconSize: metrics.iconSize,
        label: texts.toggle,
        end: metrics.paddingX - overhang,
        isOpen: isVisible,
        isArrow: true,
        isLoading: widget.loading,
        onPressed: isDisabled ? null : _handleTogglePressed,
      ),
    ];
  }

  Widget _list(
    FieldSize metrics,
    OhmyuiComboboxMessages texts,
    Color accent,
    List<OhmyuiComboboxOption<T>> shown,
  ) {
    final int active = _activeIn(shown);
    return ListboxPanel(
      label: _name,
      items: shown,
      isChosen: (int index) => shown[index].value == widget.value,
      isMultiple: false,
      activeIndex: active,
      showsActive: _isTyping,
      nodes: _nodes,
      accent: accent,
      fontSize: metrics.fontSize,
      iconSize: metrics.iconSize,
      maxHeight: widget.maxHeight,
      query: widget.filter == OhmyuiComboboxFilter.none ? '' : _query,
      emptyText: texts.noResults,
      loadingText: widget.loading ? texts.loading : '',
      resultsText: _isMovedByKey && active >= 0
          ? shown[active].label
          : widget.loading
          ? texts.loading
          : shown.isEmpty
          ? texts.noResults
          : !_isTyping
          ? ''
          : interpolate(texts.results, <String, Object>{'count': shown.length}),
      onActivated: (int index) => setState(() {
        _highlighted = index;
        _isMovedByKey = false;
      }),
      onChosen: _choose,
    );
  }

  /// Name of the field for screen readers.
  String get _name => <String>[
    widget.label,
    widget.semanticLabel,
    widget.placeholder,
  ].firstWhere((String text) => text != '', orElse: () => '');

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiComboboxVariant.primary => colors.primary,
    OhmyuiComboboxVariant.secondary => colors.secondary,
    OhmyuiComboboxVariant.tertiary => colors.tertiary,
    OhmyuiComboboxVariant.success => colors.success,
    OhmyuiComboboxVariant.warning => colors.warning,
    OhmyuiComboboxVariant.error => colors.error,
    OhmyuiComboboxVariant.info => colors.info,
  };
}

FieldSize _metricsOf(OhmyuiComboboxSize size) => switch (size) {
  OhmyuiComboboxSize.xs => FieldSize.xs,
  OhmyuiComboboxSize.sm => FieldSize.sm,
  OhmyuiComboboxSize.md => FieldSize.md,
  OhmyuiComboboxSize.lg => FieldSize.lg,
  OhmyuiComboboxSize.xl => FieldSize.xl,
};
