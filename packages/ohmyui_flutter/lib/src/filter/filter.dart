// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file filter.dart
// @description OhmyuiFilter: a search field, selects and groups of chips that
// filter a list, in seven color variants and three sizes. The filters apply
// with the search button or, live, at every change.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../button/button.dart';
import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/flex_wrap.dart';
import '../utils/option_menu.dart';
import 'filter_parts.dart';

/// Color of the search button, of the chips that are on and of the focus of an
/// [OhmyuiFilter].
enum OhmyuiFilterVariant {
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

/// Size of an [OhmyuiFilter].
enum OhmyuiFilterSize {
  /// Fields of 34 pixels.
  sm,

  /// Fields of 42 pixels.
  md,

  /// Fields of 52 pixels.
  lg,
}

/// Option of a select or of a group of chips of an [OhmyuiFilter].
@immutable
class OhmyuiFilterOption {
  /// Creates an option.
  const OhmyuiFilterOption({
    required this.value,
    required this.label,
    this.disabled = false,
  });

  /// Value of the option in the state of the filter.
  final Object value;

  /// Text of the option.
  final String label;

  /// Whether the option cannot be chosen.
  final bool disabled;
}

/// Select of an [OhmyuiFilter].
@immutable
class OhmyuiFilterSelect {
  /// Creates a select.
  const OhmyuiFilterSelect({
    required this.key,
    required this.label,
    this.placeholder = '',
    required this.options,
  });

  /// Key of the select in the state of the filter.
  final String key;

  /// Text above the select.
  final String label;

  /// Text of the option that clears the select. When empty, "All" in the
  /// language of the application.
  final String placeholder;

  /// Options of the select.
  final List<OhmyuiFilterOption> options;
}

/// Group of chips of an [OhmyuiFilter].
@immutable
class OhmyuiFilterChips {
  /// Creates a group of chips.
  const OhmyuiFilterChips({
    required this.key,
    required this.label,
    required this.options,
    this.multiple = false,
  });

  /// Key of the group in the state of the filter.
  final String key;

  /// Text above the chips.
  final String label;

  /// Options of the group, one chip each.
  final List<OhmyuiFilterOption> options;

  /// Whether more than one chip can be on.
  final bool multiple;
}

/// What the user searched and chose in an [OhmyuiFilter].
@immutable
class OhmyuiFilterState {
  /// Creates a state, empty by default.
  const OhmyuiFilterState({
    this.search = '',
    this.selects = const <String, Object?>{},
    this.chips = const <String, List<Object>>{},
  });

  /// Text of the search, without spaces at its ends.
  final String search;

  /// Value of each select, null when it filters nothing.
  final Map<String, Object?> selects;

  /// Values of the chips that are on in each group.
  final Map<String, List<Object>> chips;
}

/// Filters of a list: a search field, selects and groups of chips.
///
/// The filter keeps what the user writes and chooses. The application gets it
/// with [onChanged], when the user presses the search button or Enter or, with
/// [live], at every change.
///
/// ```dart
/// OhmyuiFilter(
///   selects: const <OhmyuiFilterSelect>[
///     OhmyuiFilterSelect(
///       key: 'status',
///       label: 'Status',
///       options: <OhmyuiFilterOption>[
///         OhmyuiFilterOption(value: Status.open, label: 'Open'),
///         OhmyuiFilterOption(value: Status.closed, label: 'Closed'),
///       ],
///     ),
///   ],
///   onChanged: (OhmyuiFilterState state) => load(state),
/// )
/// ```
class OhmyuiFilter extends StatefulWidget {
  /// Creates a filter.
  const OhmyuiFilter({
    super.key,
    this.selects = const <OhmyuiFilterSelect>[],
    this.chips = const <OhmyuiFilterChips>[],
    this.searchable = true,
    this.searchPlaceholder = '',
    this.searchLabel = '',
    this.resetLabel = '',
    this.showActiveCount = true,
    this.variant = OhmyuiFilterVariant.primary,
    this.size = OhmyuiFilterSize.md,
    this.initialState = const OhmyuiFilterState(),
    this.live = false,
    this.searchDebounce = const Duration(milliseconds: 300),
    this.semanticLabel = '',
    required this.onChanged,
    this.onReset,
  });

  /// Selects, in order.
  final List<OhmyuiFilterSelect> selects;

  /// Groups of chips, in order.
  final List<OhmyuiFilterChips> chips;

  /// Whether the filter has a search field.
  final bool searchable;

  /// Text of the empty search field. When empty, "Search…" in the language of
  /// the application.
  final String searchPlaceholder;

  /// Text of the search button and name of the search field. When empty,
  /// "Search" in the language of the application.
  final String searchLabel;

  /// Text of the button that clears the filters. When empty, "Reset" in the
  /// language of the application.
  final String resetLabel;

  /// Whether the number of active filters is visible.
  final bool showActiveCount;

  /// Color of the search button, of the chips that are on and of the focus.
  final OhmyuiFilterVariant variant;

  /// Size of the fields, of the buttons and of the chips.
  final OhmyuiFilterSize size;

  /// State at the start. To apply another one later, give the filter another
  /// [key].
  final OhmyuiFilterState initialState;

  /// Whether every change calls [onChanged], without a search button.
  final bool live;

  /// Pause after the last letter before a [live] search.
  final Duration searchDebounce;

  /// Name that screen readers read. When empty, "Filters" in the language of
  /// the application. Each filter of a page needs a name of its own.
  final String semanticLabel;

  /// Called with the state when the user searches or, with [live], at every
  /// change. Also called after a reset.
  final ValueChanged<OhmyuiFilterState> onChanged;

  /// Called with the empty state when the user clears the filters.
  final ValueChanged<OhmyuiFilterState>? onReset;

  @override
  State<OhmyuiFilter> createState() => _OhmyuiFilterState();
}

class _OhmyuiFilterState extends State<OhmyuiFilter> {
  late final TextEditingController _search = TextEditingController(
    text: widget.initialState.search,
  );
  late Map<String, Object?> _selects = widget.initialState.selects;
  late Map<String, List<Object>> _chips = widget.initialState.chips;

  /// Focus of the first field: the search, a select or a chip.
  final FocusNode _firstField = FocusNode();
  final FocusNode _resetButton = FocusNode();
  Timer? _searchTimer;

  /// State for the application, with an entry for each filter.
  OhmyuiFilterState get _state => OhmyuiFilterState(
    search: _search.text.trim(),
    selects: <String, Object?>{
      for (final OhmyuiFilterSelect select in widget.selects)
        select.key: _selects[select.key],
    },
    chips: <String, List<Object>>{
      for (final OhmyuiFilterChips group in widget.chips)
        group.key: <Object>[...?_chips[group.key]],
    },
  );

  @override
  void dispose() {
    _searchTimer?.cancel();
    _search.dispose();
    _firstField.dispose();
    _resetButton.dispose();
    super.dispose();
  }

  void _submit() {
    _searchTimer?.cancel();
    widget.onChanged(_state);
  }

  void _handleSearchChanged(String text) {
    if (!widget.live) return;
    _searchTimer?.cancel();
    _searchTimer = Timer(widget.searchDebounce, _submit);
  }

  void _clearSearch() {
    _search.clear();
    // The button goes away with the text: keep the focus in the field.
    _firstField.requestFocus();
    if (widget.live) _submit();
  }

  void _choose(OhmyuiFilterSelect select, Object? value) {
    setState(() {
      _selects = <String, Object?>{..._selects, select.key: value};
    });
    if (widget.live) _submit();
  }

  /// Turns a chip on or off. Without a multiple choice the others go off.
  void _toggle(OhmyuiFilterChips group, Object value) {
    final List<Object> current = _chips[group.key] ?? const <Object>[];
    setState(() {
      _chips = <String, List<Object>>{
        ..._chips,
        group.key: <Object>[
          if (group.multiple) ...current.where((Object on) => on != value),
          if (!current.contains(value)) value,
        ],
      };
    });
    if (widget.live) _submit();
  }

  void _reset() {
    // The button goes away with the filters.
    if (_resetButton.hasFocus) _firstField.requestFocus();
    setState(() {
      _search.clear();
      _selects = const <String, Object?>{};
      _chips = const <String, List<Object>>{};
    });
    widget.onReset?.call(_state);
    _submit();
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiFilterMessages texts = OhmyuiI18n.of(context).filter;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.form,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      child: ListenableBuilder(
        listenable: Listenable.merge(<Listenable>[_search, _firstField]),
        builder: (BuildContext context, Widget? child) =>
            _content(context, texts),
      ),
    );
  }

  Widget _content(BuildContext context, OhmyuiFilterMessages texts) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final FilterMetrics metrics = _metricsOf(widget.size);
    final bool isNarrow = MediaQuery.sizeOf(context).width <= 600;
    // On a phone the touch areas already keep the fields apart.
    final double inset = FieldBox.insetOf(metrics.height);
    double gapOf(double gap, {int insets = 1}) =>
        math.max(0, gap - insets * inset);

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: gapOf(OhmyuiTokens.spacing3),
      children: <Widget>[
        FlexWrap(
          spacing: isNarrow ? OhmyuiTokens.spacing1_5 : OhmyuiTokens.spacing2,
          runSpacing: gapOf(
            isNarrow ? OhmyuiTokens.spacing1_5 : OhmyuiTokens.spacing2,
            insets: 2,
          ),
          children: _mainRow(theme, texts, metrics, color, isNarrow: isNarrow),
        ),
        if (widget.selects.isNotEmpty)
          FlexWrap(
            spacing: OhmyuiTokens.spacing3,
            runSpacing: gapOf(OhmyuiTokens.spacing3),
            children: <Widget>[
              for (final (int index, OhmyuiFilterSelect select)
                  in widget.selects.indexed)
                FlexWrapItem(
                  key: ValueKey<String>(select.key),
                  basis: isNarrow ? double.infinity : 160,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    spacing: gapOf(OhmyuiTokens.spacing1),
                    children: <Widget>[
                      FilterLabel(select.label),
                      _select(
                        texts,
                        metrics,
                        color,
                        select,
                        isFirst: !widget.searchable && index == 0,
                      ),
                    ],
                  ),
                ),
            ],
          ),
        if (widget.chips.isNotEmpty)
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: OhmyuiTokens.spacing2_5,
            children: <Widget>[
              for (final (int index, OhmyuiFilterChips group)
                  in widget.chips.indexed)
                _chipGroup(
                  metrics,
                  color,
                  group,
                  isFirst:
                      !widget.searchable &&
                      widget.selects.isEmpty &&
                      index == 0,
                ),
            ],
          ),
      ],
    );
  }

  /// The search field, the buttons and the number of active filters.
  List<Widget> _mainRow(
    OhmyuiThemeData theme,
    OhmyuiFilterMessages texts,
    FilterMetrics metrics,
    OhmyuiColorSet color, {
    required bool isNarrow,
  }) {
    final String searchText = widget.searchLabel != ''
        ? widget.searchLabel
        : texts.search;
    final OhmyuiFilterState state = _state;
    final int activeCount =
        state.selects.values.nonNulls.length +
        state.chips.values.where((List<Object> on) => on.isNotEmpty).length;
    final OhmyuiButton searchButton = OhmyuiButton(
      label: searchText,
      icon: const Icon(OhmyuiIcons.search),
      variant: _buttonVariant,
      size: _buttonSize,
      onPressed: _submit,
    );

    return <Widget>[
      if (widget.searchable)
        FlexWrapItem(
          basis: isNarrow ? double.infinity : 220,
          child: _searchField(theme, texts, metrics, color, searchText),
        ),
      if (widget.searchable && !widget.live)
        isNarrow ? FlexWrapItem(child: searchButton) : searchButton,
      if (state.search != '' || activeCount > 0)
        OhmyuiButton(
          label: widget.resetLabel != '' ? widget.resetLabel : texts.reset,
          icon: const Icon(OhmyuiIcons.rotateCcw),
          variant: OhmyuiButtonVariant.ghost,
          size: _buttonSize,
          focusNode: _resetButton,
          onPressed: _reset,
        ),
      if (widget.showActiveCount && activeCount > 0)
        FilterCount(
          count: activeCount,
          label: interpolate(texts.activeCount, <String, Object>{
            'count': activeCount,
          }),
          color: color,
          fontSize: metrics.fontSize,
        ),
    ];
  }

  Widget _searchField(
    OhmyuiThemeData theme,
    OhmyuiFilterMessages texts,
    FilterMetrics metrics,
    OhmyuiColorSet color,
    String label,
  ) {
    final double font = metrics.fontSize;
    final bool hasText = _search.text != '';
    return TextFieldTapRegion(
      child: FilterFieldBox(
        height: metrics.height,
        color: color,
        isActive: _firstField.hasFocus,
        child: Row(
          children: <Widget>[
            Expanded(
              child: TextEditor(
                controller: _search,
                focusNode: _firstField,
                style: filterTextStyle(
                  theme,
                  color: theme.colors.neutral.shade600,
                  fontSize: font,
                  weight: OhmyuiTokens.fontWeightMedium,
                ),
                accent: color.strong,
                placeholder: widget.searchPlaceholder != ''
                    ? widget.searchPlaceholder
                    : texts.searchPlaceholder,
                semanticLabel: label,
                inputAction: TextInputAction.search,
                onChanged: _handleSearchChanged,
                onSubmitted: (String text) => _submit(),
                builder: (BuildContext context, Widget text) => ConstrainedBox(
                  constraints: BoxConstraints(
                    minHeight:
                        metrics.height + 2 * FieldBox.insetOf(metrics.height),
                  ),
                  child: Padding(
                    padding: EdgeInsetsDirectional.only(
                      start: 0.7 * font,
                      end: hasText ? 0.25 * font : font,
                    ),
                    child: Row(
                      spacing:
                          1.5 * font + FieldBox.borderWidth - metrics.iconSize,
                      children: <Widget>[
                        Icon(
                          OhmyuiIcons.search,
                          size: metrics.iconSize,
                          color: theme.colors.textSubtle,
                        ),
                        Expanded(child: text),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            if (hasText)
              FieldButton(
                icon: OhmyuiIcons.x,
                iconSize: metrics.smallIconSize,
                label: texts.clearSearch,
                onPressed: _clearSearch,
              ),
          ],
        ),
      ),
    );
  }

  Widget _select(
    OhmyuiFilterMessages texts,
    FilterMetrics metrics,
    OhmyuiColorSet color,
    OhmyuiFilterSelect select, {
    required bool isFirst,
  }) {
    final Object? value = _selects[select.key];
    final bool isKnown = select.options.any(
      (OhmyuiFilterOption option) => option.value == value,
    );
    return FilterSelectField(
      label: select.label,
      options: <OptionMenuItem<Object?>>[
        OptionMenuItem<Object?>(
          null,
          select.placeholder != '' ? select.placeholder : texts.all,
        ),
        for (final OhmyuiFilterOption option in select.options)
          OptionMenuItem<Object?>(
            option.value,
            option.label,
            disabled: option.disabled,
          ),
      ],
      value: isKnown ? value : null,
      metrics: metrics,
      color: color,
      focusNode: isFirst ? _firstField : null,
      onChanged: (Object? value) => _choose(select, value),
    );
  }

  Widget _chipGroup(
    FilterMetrics metrics,
    OhmyuiColorSet color,
    OhmyuiFilterChips group, {
    required bool isFirst,
  }) {
    final List<Object> on = _chips[group.key] ?? const <Object>[];
    // Height of a chip on a page.
    final double height =
        0.82 * metrics.fontSize * (OhmyuiTokens.fontLineHeightTight + 0.6) +
        2 * FieldBox.borderWidth;
    final double inset = FieldBox.insetOf(height);
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: group.label,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: math.max(0, OhmyuiTokens.spacing1_5 - inset),
        children: <Widget>[
          FilterLabel(group.label),
          Wrap(
            spacing: OhmyuiTokens.spacing1_5,
            runSpacing: math.max(0, OhmyuiTokens.spacing1_5 - 2 * inset),
            children: <Widget>[
              for (final (int index, OhmyuiFilterOption option)
                  in group.options.indexed)
                FilterChipButton(
                  label: option.label,
                  isOn: on.contains(option.value),
                  color: color,
                  fontSize: metrics.fontSize,
                  focusNode: isFirst && index == 0 ? _firstField : null,
                  onPressed: option.disabled
                      ? null
                      : () => _toggle(group, option.value),
                ),
            ],
          ),
        ],
      ),
    );
  }

  OhmyuiButtonVariant get _buttonVariant => switch (widget.variant) {
    OhmyuiFilterVariant.primary => OhmyuiButtonVariant.primary,
    OhmyuiFilterVariant.secondary => OhmyuiButtonVariant.secondary,
    OhmyuiFilterVariant.tertiary => OhmyuiButtonVariant.tertiary,
    OhmyuiFilterVariant.success => OhmyuiButtonVariant.success,
    OhmyuiFilterVariant.warning => OhmyuiButtonVariant.warning,
    OhmyuiFilterVariant.error => OhmyuiButtonVariant.error,
    OhmyuiFilterVariant.info => OhmyuiButtonVariant.info,
  };

  OhmyuiButtonSize get _buttonSize => switch (widget.size) {
    OhmyuiFilterSize.sm => OhmyuiButtonSize.sm,
    OhmyuiFilterSize.md => OhmyuiButtonSize.md,
    OhmyuiFilterSize.lg => OhmyuiButtonSize.lg,
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiFilterVariant.primary => colors.primary,
    OhmyuiFilterVariant.secondary => colors.secondary,
    OhmyuiFilterVariant.tertiary => colors.tertiary,
    OhmyuiFilterVariant.success => colors.success,
    OhmyuiFilterVariant.warning => colors.warning,
    OhmyuiFilterVariant.error => colors.error,
    OhmyuiFilterVariant.info => colors.info,
  };
}

FilterMetrics _metricsOf(OhmyuiFilterSize size) => switch (size) {
  OhmyuiFilterSize.sm => (
    height: OhmyuiTokens.controlHeightSm,
    fontSize: OhmyuiTokens.fontSizeSm,
    iconSize: OhmyuiTokens.iconSizeSm,
    smallIconSize: OhmyuiTokens.iconSizeXs,
  ),
  OhmyuiFilterSize.md => (
    height: OhmyuiTokens.controlHeightMd,
    fontSize: OhmyuiTokens.fontSizeMd,
    iconSize: OhmyuiTokens.iconSizeMd,
    smallIconSize: OhmyuiTokens.iconSizeSm,
  ),
  OhmyuiFilterSize.lg => (
    height: OhmyuiTokens.controlHeightLg,
    fontSize: OhmyuiTokens.fontSizeLg,
    iconSize: OhmyuiTokens.iconSizeLg,
    smallIconSize: OhmyuiTokens.iconSizeMd,
  ),
};
