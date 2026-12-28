// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file select.dart
// @description OhmyuiSelect: a field that opens a list of options, with a
// search, groups, a second line on the options, one or more choices, a clear
// button, a loading state and messages, in seven colors, three looks and five
// sizes.

import 'dart:async';

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../field/field_box.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../listbox/listbox.dart';
import '../listbox/listbox_panel.dart';
import '../listbox/listbox_search.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/list_layout.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/spinning_loader.dart';
import '../utils/touch_target.dart';

/// Color of the border and of the focus ring of a focused [OhmyuiSelect], and
/// of its chosen options.
enum OhmyuiSelectVariant {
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

/// Look of the field of an [OhmyuiSelect].
enum OhmyuiSelectAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiSelect].
enum OhmyuiSelectSize {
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

/// Option of an [OhmyuiSelect].
@immutable
class OhmyuiSelectOption<T extends Object> implements ListboxItem {
  /// Creates an option.
  const OhmyuiSelectOption({
    required this.value,
    required this.label,
    this.description = '',
    this.group = '',
    this.disabled = false,
  });

  /// Value that the select passes to the application.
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

/// Field that opens a list of options.
///
/// The application keeps what is chosen: `onChanged` gets the new value, and
/// the select shows it when it is built again with it. It is as wide as its
/// container.
///
/// ```dart
/// OhmyuiSelect<Language>(
///   label: 'Language',
///   options: const <OhmyuiSelectOption<Language>>[
///     OhmyuiSelectOption<Language>(value: Language.dart, label: 'Dart'),
///     OhmyuiSelectOption<Language>(value: Language.java, label: 'Java'),
///   ],
///   value: language,
///   onChanged: (Language? value) => setState(() => language = value),
/// )
/// ```
class OhmyuiSelect<T extends Object> extends StatefulWidget {
  /// Creates a select with one choice.
  const OhmyuiSelect({
    super.key,
    required this.options,
    required this.value,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiSelectVariant.primary,
    this.appearance = OhmyuiSelectAppearance.outline,
    this.size = OhmyuiSelectSize.md,
    this.searchable = false,
    this.searchPlaceholder = '',
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.loading = false,
    this.maxHeight = 260,
    this.focusNode,
    required this.onChanged,
  }) : isMultiple = false,
       values = const <Never>[],
       onValuesChanged = null;

  /// Creates a select with more choices, whose list stays open while the user
  /// chooses.
  const OhmyuiSelect.multiple({
    super.key,
    required this.options,
    required this.values,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiSelectVariant.primary,
    this.appearance = OhmyuiSelectAppearance.outline,
    this.size = OhmyuiSelectSize.md,
    this.searchable = false,
    this.searchPlaceholder = '',
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.loading = false,
    this.maxHeight = 260,
    this.focusNode,
    required ValueChanged<List<T>>? onChanged,
  }) : isMultiple = true,
       value = null,
       onChanged = null,
       onValuesChanged = onChanged;

  /// Options, in the order of the list. The ones of a group go together.
  final List<OhmyuiSelectOption<T>> options;

  /// Whether the user can choose more options.
  final bool isMultiple;

  /// Chosen value, or null when nothing is chosen.
  final T? value;

  /// Chosen values of a select with more choices, in the order of the choices.
  final List<T> values;

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label].
  final String semanticLabel;

  /// Text of the field when nothing is chosen. When empty, "Select an option"
  /// in the language of the application.
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the focused field and of the chosen options.
  final OhmyuiSelectVariant variant;

  /// Look of the field.
  final OhmyuiSelectAppearance appearance;

  /// Size of the field and of the list.
  final OhmyuiSelectSize size;

  /// Whether the list has a search field. The search ignores case and accents.
  final bool searchable;

  /// Text of the empty search field. When empty, "Search…" in the language of
  /// the application.
  final String searchPlaceholder;

  /// Whether a button clears the choice.
  final bool clearable;

  /// Whether the select is disabled. It is also disabled when its group is, or
  /// without the function to call when the choice changes.
  final bool disabled;

  /// Whether a choice is required.
  final bool required;

  /// Whether the options are loading: a loader shows and the list stays closed.
  final bool loading;

  /// Highest height of the list, without the search field.
  final double maxHeight;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Called with the value that the user chooses, or with null when the clear
  /// button is pressed.
  final ValueChanged<T?>? onChanged;

  /// Called with the values of a select with more choices when the user changes
  /// them.
  final ValueChanged<List<T>>? onValuesChanged;

  @override
  State<OhmyuiSelect<T>> createState() => _OhmyuiSelectState<T>();
}

class _OhmyuiSelectState<T extends Object> extends State<OhmyuiSelect<T>>
    with WidgetsBindingObserver {
  /// Pause after which the letters that the user types are a new word.
  static const Duration _typingPause = Duration(milliseconds: 500);

  final MenuController _menu = MenuController();
  final FocusScopeNode _panelNode = FocusScopeNode();
  final TextEditingController _search = TextEditingController();
  final FocusNode _searchNode = FocusNode();
  final List<FocusNode> _optionNodes = <FocusNode>[];
  FocusNode? _ownFocusNode;

  bool _isOpen = false;
  ListSide _side = ListSide();

  /// Index of the highlighted option among the shown ones, or -1.
  int _activeIndex = -1;

  /// Letters that the user is typing without a search field.
  String _typed = '';
  Duration _typedAt = Duration.zero;

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  List<T> get _values => widget.isMultiple ? widget.values : <T>[?widget.value];

  /// Options of the list, with the search.
  List<OhmyuiSelectOption<T>> get _shown =>
      searchItems(widget.options, _isOpen ? _search.text : '');

  bool _isDisabled(BuildContext context) =>
      widget.disabled ||
      FieldsetScope.disabledOf(context) ||
      (widget.isMultiple ? widget.onValuesChanged : widget.onChanged) == null;

  @override
  void didUpdateWidget(OhmyuiSelect<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!_isOpen) return;
    if (widget.loading || _isDisabled(context)) {
      _menu.close();
    } else if (_activeIndex >= _shown.length) {
      _activeIndex = firstEnabled(_shown);
    }
  }

  @override
  void didChangeMetrics() {
    // The keyboard of a phone changes the space of the list.
    setState(() => _side = ListSide());
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _panelNode.dispose();
    _search.dispose();
    _searchNode.dispose();
    for (final FocusNode node in _optionNodes) {
      node.dispose();
    }
    _ownFocusNode?.dispose();
    super.dispose();
  }

  FocusNode _nodeOf(int index) {
    while (_optionNodes.length <= index) {
      _optionNodes.add(FocusNode());
    }
    return _optionNodes[index];
  }

  /// Opens the list with the option at [index] highlighted. Without an index,
  /// the chosen one or the first.
  void _open({int? index, String query = ''}) {
    _search.text = query;
    final List<OhmyuiSelectOption<T>> shown = searchItems(
      widget.options,
      query,
    );
    final int chosen = shown.indexWhere(_isChosen);
    _activeIndex = index ?? (chosen >= 0 ? chosen : firstEnabled(shown));
    _side = ListSide();
    _menu.open();
  }

  void _handleOpened() {
    setState(() => _isOpen = true);
    WidgetsBinding.instance
      ..addObserver(this)
      // The list takes the focus when it is there.
      ..addPostFrameCallback((_) {
        if (!mounted || !_isOpen) return;
        // On a phone the keyboard opens when the search field is pressed.
        if (widget.searchable && (!isTouchPlatform || _search.text != '')) {
          _reveal(_activeIndex);
          _focusSearch();
        } else if (_activeIndex >= 0) {
          _moveTo(_activeIndex);
        } else {
          _panelNode.requestFocus();
        }
      });
  }

  void _handleClosed() {
    WidgetsBinding.instance.removeObserver(this);
    setState(() => _isOpen = false);
    if (_panelNode.hasFocus) _focusNode.requestFocus();
  }

  bool _isChosen(OhmyuiSelectOption<T> option) =>
      _values.contains(option.value);

  void _choose(int index) {
    final T value = _shown[index].value;
    if (widget.isMultiple) {
      setState(() => _activeIndex = index);
      widget.onValuesChanged!(<T>[
        for (final T other in widget.values)
          if (other != value) other,
        if (!widget.values.contains(value)) value,
      ]);
    } else {
      _menu.close();
      if (value != widget.value) widget.onChanged!(value);
    }
  }

  void _clear() {
    _menu.close();
    if (widget.isMultiple) {
      widget.onValuesChanged!(<T>[]);
    } else {
      widget.onChanged!(null);
    }
    // The button goes away with the choice: keep the focus in the field.
    _focusNode.requestFocus();
  }

  /// Highlights an option and gives it the focus.
  void _moveTo(int index) {
    if (index < 0) return;
    setState(() => _activeIndex = index);
    _nodeOf(index).requestFocus();
    _reveal(index);
  }

  /// Scrolls the list to an option that is not in sight.
  void _reveal(int index) {
    if (index < 0) return;
    final BuildContext? option = _nodeOf(index).context;
    if (option == null || !option.mounted) return;
    for (final ScrollPositionAlignmentPolicy policy
        in const <ScrollPositionAlignmentPolicy>[
          ScrollPositionAlignmentPolicy.keepVisibleAtEnd,
          ScrollPositionAlignmentPolicy.keepVisibleAtStart,
        ]) {
      Scrollable.ensureVisible(option, alignmentPolicy: policy);
    }
  }

  /// Gives the focus to the search field, with the cursor after its text.
  void _focusSearch() {
    _searchNode.requestFocus();
    // On a computer a field selects its text when it takes the focus: the next
    // letter would replace it.
    scheduleMicrotask(() {
      if (!mounted) return;
      _search.selection = TextSelection.collapsed(offset: _search.text.length);
    });
  }

  /// Highlights the first option that the search finds.
  void _handleSearch(String query) {
    setState(() => _activeIndex = firstEnabled(_shown));
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && _isOpen) _reveal(_activeIndex);
    });
  }

  /// Chooses the highlighted option.
  void _handleSearchSubmitted(String query) {
    if (!_isOpen) return;
    if (_activeIndex >= 0) {
      _choose(_activeIndex);
    } else {
      _menu.close();
    }
    // The field gives the focus away when its text is confirmed.
    if (_isOpen) _focusSearch();
  }

  /// Keys of the closed field: open the list. Enter and Space are the ones of
  /// every button.
  KeyEventResult _handleFieldKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent || _isOpen || widget.loading) {
      return KeyEventResult.ignored;
    }
    final LogicalKeyboardKey key = event.logicalKey;
    final int? Function(List<ListboxItem> options)? target = switch (key) {
      LogicalKeyboardKey.arrowDown when _values.isEmpty => firstEnabled,
      LogicalKeyboardKey.arrowUp when _values.isEmpty => lastEnabled,
      LogicalKeyboardKey.arrowDown || LogicalKeyboardKey.arrowUp => (_) => null,
      LogicalKeyboardKey.home => firstEnabled,
      LogicalKeyboardKey.end => lastEnabled,
      _ => null,
    };
    if (target == null) return _handleTyping(event);
    _open(index: target(_shown));
    return KeyEventResult.handled;
  }

  /// Keys of the open list. Enter and Space choose the option with the focus.
  KeyEventResult _handlePanelKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final bool isSearching = _searchNode.hasFocus;
    final List<OhmyuiSelectOption<T>> shown = _shown;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowDown:
        _moveTo(stepEnabled(shown, _activeIndex, 1));
      case LogicalKeyboardKey.arrowUp:
        final int index = stepEnabled(shown, _activeIndex, -1);
        if (widget.searchable && index == _activeIndex) {
          _focusSearch();
        } else {
          _moveTo(index);
        }
      case LogicalKeyboardKey.home when !isSearching:
        _moveTo(firstEnabled(shown));
      case LogicalKeyboardKey.end when !isSearching:
        _moveTo(lastEnabled(shown));
      case LogicalKeyboardKey.escape:
        _menu.close();
      case LogicalKeyboardKey.tab:
        // The focus goes on from the field.
        _menu.close();
        if (HardwareKeyboard.instance.isShiftPressed) {
          _focusNode.previousFocus();
        } else {
          _focusNode.nextFocus();
        }
      default:
        return isSearching ? KeyEventResult.ignored : _handleTyping(event);
    }
    return KeyEventResult.handled;
  }

  /// Letters outside of the search field: they go in it or, without one, look
  /// for an option that starts with them.
  KeyEventResult _handleTyping(KeyEvent event) {
    final String letter = event.character ?? '';
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    final bool isSpace = letter == ' ';
    final bool goesOn = event.timeStamp - _typedAt < _typingPause;
    if (letter == '' ||
        letter.codeUnitAt(0) < 0x20 ||
        letter.codeUnitAt(0) == 0x7F ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed ||
        keyboard.isAltPressed ||
        // Without a word before it, a space opens the list or chooses.
        (isSpace && (widget.searchable || !goesOn || _typed == ''))) {
      return KeyEventResult.ignored;
    }
    if (widget.searchable) {
      if (_isOpen) {
        _search.text += letter;
        _handleSearch(_search.text);
        _focusSearch();
      } else {
        _open(
          index: firstEnabled(searchItems(widget.options, letter)),
          query: letter,
        );
      }
      return KeyEventResult.handled;
    }
    _typed = goesOn ? _typed + letter : letter;
    _typedAt = event.timeStamp;
    final int index = typedIndex(_shown, _isOpen ? _activeIndex : -1, _typed);
    if (index >= 0) {
      if (_isOpen) {
        _moveTo(index);
      } else {
        _open(index: index);
      }
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    return PopScope<Object?>(
      // The back gesture of Android closes the list, not the page.
      canPop: !_isOpen,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop) _menu.close();
      },
      child: ListenableBuilder(
        listenable: _focusNode,
        builder: (BuildContext context, Widget? child) =>
            _field(context, isDisabled: _isDisabled(context)),
      ),
    );
  }

  Widget _field(BuildContext context, {required bool isDisabled}) {
    final OhmyuiSelectMessages texts = OhmyuiI18n.of(context).select;
    final _SelectMetrics metrics = _metricsOf(widget.size);
    final FieldStatus status = FieldStatus.of(
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
    );
    final String message = switch (status) {
      FieldStatus.none => widget.hint,
      FieldStatus.success => widget.successMessage,
      FieldStatus.error => widget.errorMessage,
    };
    final bool isClearable =
        widget.clearable &&
        _values.isNotEmpty &&
        !isDisabled &&
        !widget.loading;
    return FieldBox(
      height: metrics.height,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      appearance: switch (widget.appearance) {
        OhmyuiSelectAppearance.outline => FieldAppearance.outline,
        OhmyuiSelectAppearance.filled => FieldAppearance.filled,
        OhmyuiSelectAppearance.ghost => FieldAppearance.ghost,
      },
      status: status,
      focused:
          _isOpen ||
          (_focusNode.hasFocus &&
              FocusManager.instance.highlightMode ==
                  FocusHighlightMode.traditional),
      disabled: isDisabled,
      label: widget.label,
      required: widget.required,
      onLabelPressed: _focusNode.requestFocus,
      message: message,
      child: RawMenuAnchor(
        controller: _menu,
        childFocusNode: _focusNode,
        onOpen: _handleOpened,
        onClose: _handleClosed,
        overlayBuilder: _panel,
        child: Stack(
          fit: StackFit.passthrough,
          children: <Widget>[
            Focus(
              canRequestFocus: false,
              skipTraversal: true,
              onKeyEvent: _handleFieldKey,
              child: Pressable(
                label: _nameOf(texts),
                value: widget.loading
                    ? OhmyuiI18n.of(context).spinner.label
                    : _textOf(texts),
                semantics: SemanticsProperties(
                  button: true,
                  expanded: _isOpen,
                  isRequired: widget.required,
                  validationResult: status == FieldStatus.error
                      ? SemanticsValidationResult.invalid
                      : SemanticsValidationResult.none,
                  hint: <String>[
                    if (_values.isEmpty && widget.label != '')
                      _placeholderOf(texts),
                    message,
                  ].where((String text) => text != '').join('\n'),
                ),
                focusNode: _focusNode,
                focusable: !isDisabled,
                onPressed: isDisabled || widget.loading
                    ? null
                    : (Offset? position) => _isOpen ? _menu.close() : _open(),
                builder: (BuildContext context, Set<WidgetState> states) =>
                    _content(
                      context,
                      metrics,
                      status,
                      texts,
                      isClearable: isClearable,
                    ),
              ),
            ),
            if (isClearable)
              PositionedDirectional(
                top: 0,
                bottom: 0,
                // Before the arrow, which opens the list.
                end:
                    metrics.paddingX +
                    metrics.iconSize +
                    metrics.gap -
                    (OhmyuiTokens.controlTargetMin - metrics.iconSize) / 2,
                child: FieldButton(
                  icon: OhmyuiIcons.x,
                  iconSize: metrics.iconSize,
                  label: texts.clear,
                  end: 0,
                  onPressed: _clear,
                ),
              ),
          ],
        ),
      ),
    );
  }

  /// The choice, or the text of the empty field, and the icons.
  Widget _content(
    BuildContext context,
    _SelectMetrics metrics,
    FieldStatus status,
    OhmyuiSelectMessages texts, {
    required bool isClearable,
  }) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final bool isEmpty = _values.isEmpty;
    return Padding(
      padding: EdgeInsets.symmetric(
        vertical: FieldBox.insetOf(metrics.height) + FieldBox.borderWidth,
        horizontal: metrics.paddingX,
      ),
      child: IconTheme.merge(
        data: IconThemeData(color: colors.textSubtle, size: metrics.iconSize),
        child: Row(
          spacing: metrics.gap,
          children: <Widget>[
            Expanded(
              child: Text(
                isEmpty ? _placeholderOf(texts) : _textOf(texts),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  color: isEmpty ? colors.textSubtle : colors.neutral.shade800,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: metrics.fontSize,
                  fontWeight: OhmyuiTokens.fontWeightRegular,
                  height: OhmyuiTokens.fontLineHeightNormal,
                  leadingDistribution: TextLeadingDistribution.even,
                  decoration: TextDecoration.none,
                ),
              ),
            ),
            if (isClearable)
              // The button is above.
              SizedBox(width: metrics.iconSize)
            else if (status == FieldStatus.success)
              Icon(OhmyuiIcons.circleCheck, color: colors.success.strong)
            else if (status == FieldStatus.error)
              Icon(
                OhmyuiIcons.circleExclamationPoint,
                color: colors.error.strong,
              ),
            if (widget.loading)
              const SpinningLoader(slowsDown: true)
            else
              AnimatedRotation(
                turns: _isOpen ? 0.5 : 0,
                duration: reducesMotionOf(context)
                    ? Duration.zero
                    : OhmyuiTokens.transitionDurationFast,
                curve: OhmyuiTokens.transitionEasingEaseInOut,
                child: const Icon(OhmyuiIcons.chevronDown),
              ),
          ],
        ),
      ),
    );
  }

  Widget _panel(BuildContext context, RawMenuOverlayInfo info) {
    final OhmyuiSelectMessages texts = OhmyuiI18n.of(context).select;
    final _SelectMetrics metrics = _metricsOf(widget.size);
    final double inset = FieldBox.insetOf(metrics.height);
    // The one of the screen: the page around the field can have a keyboard that
    // it already took away from its own space.
    final MediaQueryData screen = MediaQueryData.fromView(View.of(context));
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final Color accent = FieldBox.colorsOf(
      colors,
      FieldStatus.of(
        errorMessage: widget.errorMessage,
        successMessage: widget.successMessage,
      ),
      _colorOf(colors),
    ).strong;
    final List<OhmyuiSelectOption<T>> shown = _shown;
    final bool isSearching = _search.text.trim() != '';

    return CustomSingleChildLayout(
      delegate: ListLayout(
        anchor: Rect.fromLTRB(
          info.anchorRect.left,
          info.anchorRect.top + inset,
          info.anchorRect.right,
          info.anchorRect.bottom - inset,
        ),
        covered: screen.padding + screen.viewInsets,
        direction: Directionality.of(context),
        fillsAnchor: true,
        side: _side,
      ),
      child: TapRegion(
        groupId: info.tapRegionGroupId,
        onTapOutside: (PointerDownEvent event) => _menu.close(),
        // The search field keeps the focus when an option is pressed.
        child: TextFieldTapRegion(
          child: FocusScope(
            node: _panelNode,
            child: Focus(
              canRequestFocus: false,
              skipTraversal: true,
              onKeyEvent: _handlePanelKey,
              child: ListboxPanel(
                label: _nameOf(texts),
                items: shown,
                isChosen: (int index) => _isChosen(shown[index]),
                isMultiple: widget.isMultiple,
                activeIndex: _activeIndex,
                nodeOf: _nodeOf,
                accent: accent,
                fontSize: metrics.fontSize,
                iconSize: metrics.iconSize,
                maxHeight: widget.maxHeight,
                header: widget.searchable
                    ? ListboxSearch(
                        controller: _search,
                        focusNode: _searchNode,
                        label: texts.search,
                        placeholder: widget.searchPlaceholder != ''
                            ? widget.searchPlaceholder
                            : texts.searchPlaceholder,
                        accent: accent,
                        fontSize: metrics.fontSize,
                        iconSize: metrics.iconSize,
                        onChanged: _handleSearch,
                        onSubmitted: _handleSearchSubmitted,
                      )
                    : null,
                query: _search.text,
                emptyText: texts.noResults,
                resultsText: !isSearching
                    ? ''
                    : shown.isEmpty
                    ? texts.noResults
                    : interpolate(texts.results, <String, Object>{
                        'count': shown.length,
                      }),
                onActivated: (int index) {
                  setState(() => _activeIndex = index);
                  if (!_searchNode.hasFocus) _nodeOf(index).requestFocus();
                },
                onChosen: _choose,
              ),
            ),
          ),
        ),
      ),
    );
  }

  String _placeholderOf(OhmyuiSelectMessages texts) =>
      widget.placeholder != '' ? widget.placeholder : texts.placeholder;

  String _nameOf(OhmyuiSelectMessages texts) => widget.label != ''
      ? widget.label
      : widget.semanticLabel != ''
      ? widget.semanticLabel
      : _placeholderOf(texts);

  /// The chosen option, or the number of the chosen ones.
  String _textOf(OhmyuiSelectMessages texts) {
    final List<T> values = _values;
    if (values.isEmpty) return '';
    if (values.length > 1) {
      return interpolate(texts.selected, <String, Object>{
        'count': values.length,
      });
    }
    for (final OhmyuiSelectOption<T> option in widget.options) {
      if (option.value == values.first) return option.label;
    }
    return '${values.first}';
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiSelectVariant.primary => colors.primary,
    OhmyuiSelectVariant.secondary => colors.secondary,
    OhmyuiSelectVariant.tertiary => colors.tertiary,
    OhmyuiSelectVariant.success => colors.success,
    OhmyuiSelectVariant.warning => colors.warning,
    OhmyuiSelectVariant.error => colors.error,
    OhmyuiSelectVariant.info => colors.info,
  };
}

/// Measures of a select. The padding includes the border.
typedef _SelectMetrics = ({
  double height,
  double fontSize,
  double iconSize,
  double paddingX,
  double gap,
});

_SelectMetrics _metricsOf(OhmyuiSelectSize size) {
  _SelectMetrics metricsOf(
    double height,
    double fontSize,
    double iconSize,
    double paddingX,
  ) => (
    height: height,
    fontSize: fontSize,
    iconSize: iconSize,
    paddingX: paddingX * fontSize + FieldBox.borderWidth,
    gap: 0.4 * fontSize,
  );
  return switch (size) {
    OhmyuiSelectSize.xs => metricsOf(
      OhmyuiTokens.controlHeightXs,
      OhmyuiTokens.fontSizeXs,
      OhmyuiTokens.iconSizeXs,
      0.65,
    ),
    OhmyuiSelectSize.sm => metricsOf(
      OhmyuiTokens.controlHeightSm,
      OhmyuiTokens.fontSizeSm,
      OhmyuiTokens.iconSizeSm,
      0.75,
    ),
    OhmyuiSelectSize.md => metricsOf(
      OhmyuiTokens.controlHeightMd,
      OhmyuiTokens.fontSizeMd,
      OhmyuiTokens.iconSizeMd,
      0.9,
    ),
    OhmyuiSelectSize.lg => metricsOf(
      OhmyuiTokens.controlHeightLg,
      OhmyuiTokens.fontSizeLg,
      OhmyuiTokens.iconSizeLg,
      1,
    ),
    OhmyuiSelectSize.xl => metricsOf(
      56,
      OhmyuiTokens.fontSizeXl,
      OhmyuiTokens.iconSizeXl,
      1,
    ),
  };
}
