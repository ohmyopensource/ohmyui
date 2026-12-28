// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tag_input.dart
// @description OhmyuiTagInput: a field that turns the typed text into tags,
// with separators, a limit, suggestions in a list, a clear button, a counter
// and messages, in seven colors, three looks and five sizes.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../field/field_box.dart';
import '../field/field_size.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../listbox/listbox.dart';
import '../listbox/listbox_overlay.dart';
import '../listbox/listbox_panel.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/flex_wrap.dart';
import '../utils/spinning_loader.dart';
import '../utils/touch_target.dart';
import 'tag_chip.dart';
import 'tag_rules.dart';

/// Color of the border and of the focus ring of a focused [OhmyuiTagInput], and
/// of its focused tag.
enum OhmyuiTagInputVariant {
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

/// Look of the field of an [OhmyuiTagInput].
enum OhmyuiTagInputAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiTagInput]. The field grows with its tags.
enum OhmyuiTagInputSize {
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

/// Field that turns the typed text into tags.
///
/// The application keeps the tags: [onChanged] gets the new ones, and the field
/// shows them when it is built again with them. Enter or a separator adds the
/// typed text, a pasted list adds one tag for each part. With the keyboard,
/// Backspace in the empty field removes the last tag, and the arrow at the
/// start of the text moves to the tags, where Backspace and Delete remove one.
///
/// ```dart
/// OhmyuiTagInput(
///   label: 'Topics',
///   tags: topics,
///   suggestions: const <String>['Dart', 'Flutter', 'Java'],
///   onChanged: (List<String> tags) => setState(() => topics = tags),
/// )
/// ```
class OhmyuiTagInput extends StatefulWidget {
  /// Creates a field.
  const OhmyuiTagInput({
    super.key,
    required this.tags,
    this.suggestions,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiTagInputVariant.primary,
    this.appearance = OhmyuiTagInputAppearance.outline,
    this.size = OhmyuiTagInputSize.md,
    this.separators = const <String>[','],
    this.maxTags,
    this.allowDuplicates = false,
    this.allowCustom = true,
    this.addOnUnfocus = true,
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.loading = false,
    this.searchDebounce = const Duration(milliseconds: 300),
    this.maxHeight = 280,
    this.focusNode,
    required this.onChanged,
    this.onSearchChanged,
  });

  /// Tags, in the order in which they were added.
  final List<String> tags;

  /// Suggestions in a list below the field, without the ones that are already
  /// tags. When null, there is no list; when empty, they come later, such as
  /// from a server.
  final List<String>? suggestions;

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label].
  final String semanticLabel;

  /// Text shown in the field without tags.
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the focused field and of the focused tag.
  final OhmyuiTagInputVariant variant;

  /// Look of the field.
  final OhmyuiTagInputAppearance appearance;

  /// Size of the field and of the tags.
  final OhmyuiTagInputSize size;

  /// Texts that end a tag while the user types, and that divide a pasted list.
  final List<String> separators;

  /// Highest number of tags, with a counter below the field. When null, there
  /// is no limit.
  final int? maxTags;

  /// Whether the same tag can be there twice. Two tags are the same also with a
  /// different case or other accents.
  final bool allowDuplicates;

  /// Whether any text can be a tag, or only the [suggestions].
  final bool allowCustom;

  /// Whether the typed text becomes a tag when the user leaves the field.
  final bool addOnUnfocus;

  /// Whether a button removes all the tags.
  final bool clearable;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without [onChanged].
  final bool disabled;

  /// Whether a tag is required.
  final bool required;

  /// Whether other suggestions are loading.
  final bool loading;

  /// Pause after the last letter before [onSearchChanged].
  final Duration searchDebounce;

  /// Highest height of the list of suggestions.
  final double maxHeight;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Called with the tags when the user changes them.
  final ValueChanged<List<String>>? onChanged;

  /// Called with the typed text after a pause, to load the suggestions from a
  /// server.
  final ValueChanged<String>? onSearchChanged;

  @override
  State<OhmyuiTagInput> createState() => _OhmyuiTagInputState();
}

class _OhmyuiTagInputState extends State<OhmyuiTagInput> {
  final TextEditingController _controller = TextEditingController();
  final ListboxNodes _nodes = ListboxNodes();

  /// Focus of the buttons of the tags. Tab does not stop on them.
  final List<FocusNode> _tagNodes = <FocusNode>[];
  FocusNode? _ownFocusNode;
  Timer? _searchTimer;
  bool _isOpen = false;

  /// Index of the suggestion that the user highlighted, or null for the first
  /// one that matches the typed text.
  int? _highlighted;

  /// Whether the keyboard highlighted it: screen readers read it.
  bool _isMovedByKey = false;

  /// Last change that screen readers read.
  String _announcement = '';

  FocusNode get _focusNode =>
      widget.focusNode ?? (_ownFocusNode ??= FocusNode());

  bool get _hasText => _controller.text.trim() != '';

  /// Suggestions of the list, with the typed text.
  List<TagSuggestion> get _shown => suggestTags(
    widget.suggestions ?? const <String>[],
    widget.tags,
    _controller.text,
  );

  /// Index of the highlighted suggestion among the [shown] ones, or -1.
  int _activeIn(List<TagSuggestion> shown) => switch (_highlighted) {
    final int index => index < shown.length ? index : -1,
    null => _hasText ? firstEnabled(shown) : -1,
  };

  /// Whether the list has something to show.
  bool _isVisible(List<TagSuggestion> shown) =>
      _isOpen &&
      widget.suggestions != null &&
      (shown.isNotEmpty || widget.loading || (!widget.allowCustom && _hasText));

  bool _isDisabled(BuildContext context) =>
      widget.disabled ||
      widget.onChanged == null ||
      FieldsetScope.disabledOf(context);

  @override
  void didUpdateWidget(OhmyuiTagInput oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (_isDisabled(context)) _isOpen = false;
  }

  @override
  void dispose() {
    _searchTimer?.cancel();
    _controller.dispose();
    _nodes.dispose();
    for (final FocusNode node in _tagNodes) {
      node.dispose();
    }
    _ownFocusNode?.dispose();
    super.dispose();
  }

  FocusNode _tagNodeOf(int index) {
    while (_tagNodes.length <= index) {
      _tagNodes.add(FocusNode(skipTraversal: true));
    }
    return _tagNodes[index];
  }

  /// Gives the focus to a tag, or to the field when there is no such tag.
  void _focusTag(int index) =>
      (index >= 0 && index < widget.tags.length
              ? _tagNodeOf(index)
              : _focusNode)
          .requestFocus();

  void _announce(String text) {
    setState(() {
      // The same text again is read only when it changes: end it with a
      // no-break space.
      _announcement = text == _announcement ? '$text\u00A0' : text;
    });
  }

  /// Opens the list with the suggestion that [highlight] finds, if any.
  void _open([int Function(List<ListboxItem> items)? highlight]) {
    setState(() {
      _isOpen = true;
      _highlighted = highlight?.call(_shown);
      _isMovedByKey = highlight != null;
    });
  }

  void _close() {
    if (_isOpen) setState(() => _isOpen = false);
  }

  /// Highlights a suggestion with the keyboard.
  void _moveTo(int index) {
    setState(() {
      _highlighted = index;
      _isMovedByKey = true;
    });
    _revealActive();
  }

  /// Scrolls the list to the highlighted suggestion, once the list is up to
  /// date.
  void _revealActive() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _nodes.reveal(_activeIn(_shown));
    });
  }

  /// Adds the texts that can be tags, and tells screen readers what changed and
  /// why the last refused one is not there. Returns whether a tag was added.
  bool _add(List<String> texts) {
    final OhmyuiTagInputMessages messages = OhmyuiI18n.of(context).tagInput;
    final List<String> added = <String>[];
    String refused = '';
    for (final String text in texts) {
      final TagCheck(:String tag, :TagRefusal? refusal) = checkTag(
        text,
        <String>[...widget.tags, ...added],
        suggestions: widget.suggestions,
        allowCustom: widget.allowCustom,
        allowDuplicates: widget.allowDuplicates,
        maxTags: widget.maxTags,
      );
      switch (refusal) {
        case null:
          added.add(tag);
        case TagRefusal.limit:
          refused = interpolate(messages.limit, <String, Object>{
            'max': widget.maxTags!,
          });
        case TagRefusal.duplicate:
          refused = interpolate(messages.duplicate, <String, Object>{
            'tag': tag,
          });
        case TagRefusal.empty || TagRefusal.unknown:
      }
    }
    if (added.isNotEmpty) {
      widget.onChanged!(<String>[...widget.tags, ...added]);
    }
    final String change = <String>[
      if (added.isNotEmpty)
        interpolate(messages.added, <String, Object>{'tag': added.join(', ')}),
      if (refused != '') refused,
    ].join('. ');
    if (change != '') _announce(change);
    return added.isNotEmpty;
  }

  /// Adds a text as a tag. When it cannot be one, it stays in the field.
  void _addText(String text) {
    _searchTimer?.cancel();
    if (_add(<String>[text])) _controller.clear();
    _close();
  }

  /// Removes the tag at an index.
  void _remove(int index) {
    final String tag = widget.tags[index];
    widget.onChanged!(<String>[
      for (final (int position, String other) in widget.tags.indexed)
        if (position != index) other,
    ]);
    _announceRemoved(tag);
  }

  void _announceRemoved(String tags) => _announce(
    interpolate(OhmyuiI18n.of(context).tagInput.removed, <String, Object>{
      'tag': tags,
    }),
  );

  /// Removes a tag, and gives the focus to the one [before] it or after it. At
  /// the end of the tags it goes to the other side, or to the field when no tag
  /// is left.
  void _removeAndMove(int index, {required bool before}) {
    final int previous = index - 1;
    // The tag after the removed one takes its index.
    final int next = index < widget.tags.length - 1 ? index : -1;
    final int preferred = before ? previous : next;
    _remove(index);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      _focusTag(
        preferred >= 0
            ? preferred
            : before
            ? next
            : previous,
      );
    });
  }

  void _clear() {
    final String tags = widget.tags.join(', ');
    widget.onChanged!(const <String>[]);
    _announceRemoved(tags);
    // The button goes away with the tags: keep the focus in the field.
    _focusNode.requestFocus();
  }

  void _handleTyped(String text) {
    _searchTimer?.cancel();
    if (splitTags(text, widget.separators) case final List<String> parts) {
      _handleParts(<String>[
        for (final String part in parts)
          if (part.trim() != '') part,
      ]);
      return;
    }
    setState(() {
      _isOpen = widget.suggestions != null && text.trim() != '';
      _highlighted = null;
      _isMovedByKey = false;
      _announcement = '';
    });
    _revealActive();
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

  /// Adds the parts of a text with a separator: the typed one, which stays in
  /// the field when it cannot be a tag, or the ones of a pasted list.
  void _handleParts(List<String> parts) {
    final bool isAdded = _add(parts);
    final String text = !isAdded && parts.length == 1 ? parts.single : '';
    _controller.value = TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
    _close();
  }

  /// Adds the highlighted suggestion or the typed text.
  void _handleSubmitted(String text) {
    final List<TagSuggestion> shown = _shown;
    final int active = _activeIn(shown);
    if (_isVisible(shown) && active >= 0) {
      _addText(shown[active].label);
    } else if (text.trim() != '') {
      _addText(text);
    }
  }

  void _leave() {
    if (widget.addOnUnfocus && _hasText) _addText(_controller.text);
    // Also without a list: one of the tags had the focus.
    setState(() => _isOpen = false);
  }

  /// Keys of the field that are not for its text. Enter confirms the text.
  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final List<TagSuggestion> shown = _shown;
    final bool isVisible = _isVisible(shown);
    final bool hasList = widget.suggestions != null;
    final TextSelection selection = _controller.selection;
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final bool isAtStart =
        widget.tags.isNotEmpty &&
        selection.isCollapsed &&
        selection.baseOffset <= 0;
    switch (event.logicalKey) {
      // Only a new press: the one that empties the text does not go on with the
      // tags.
      case LogicalKeyboardKey.backspace
          when event is KeyDownEvent &&
              _controller.text == '' &&
              widget.tags.isNotEmpty:
        _remove(widget.tags.length - 1);
      case LogicalKeyboardKey.arrowLeft when isAtStart && isLtr:
      case LogicalKeyboardKey.arrowRight when isAtStart && !isLtr:
        _close();
        _focusTag(widget.tags.length - 1);
      case LogicalKeyboardKey.arrowDown when isVisible:
        _moveTo(stepEnabled(shown, _activeIn(shown), 1));
      case LogicalKeyboardKey.arrowUp when isVisible:
        _moveTo(stepEnabled(shown, _activeIn(shown), -1));
      case LogicalKeyboardKey.arrowDown when hasList:
        _open(firstEnabled);
      case LogicalKeyboardKey.arrowUp when hasList:
        _open(lastEnabled);
      case LogicalKeyboardKey.escape when isVisible:
        _close();
      case LogicalKeyboardKey.escape when _controller.text != '':
        _close();
        _controller.clear();
      default:
        return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  /// Keys of a tag: they move between the tags, remove one or go back to the
  /// field.
  KeyEventResult _handleTagKey(int index, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowLeft:
      case LogicalKeyboardKey.arrowRight:
        final bool isBack =
            (event.logicalKey == LogicalKeyboardKey.arrowLeft) == isLtr;
        // After the last tag there is the field.
        _focusTag(isBack ? math.max(0, index - 1) : index + 1);
      case LogicalKeyboardKey.home:
        _focusTag(0);
      case LogicalKeyboardKey.end:
        _focusTag(widget.tags.length - 1);
      case LogicalKeyboardKey.backspace:
        _removeAndMove(index, before: true);
      case LogicalKeyboardKey.delete:
        _removeAndMove(index, before: false);
      case LogicalKeyboardKey.escape:
        _focusNode.requestFocus();
      default:
        return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  /// Removes a tag with its button.
  void _handleRemoved(int index, bool isWithPointer) {
    if (!isWithPointer) {
      _removeAndMove(index, before: false);
      return;
    }
    _remove(index);
    // On a phone the focus would open the keyboard.
    if (!isTouchPlatform) _focusNode.requestFocus();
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
    final OhmyuiMessages texts = OhmyuiI18n.of(context);
    final FieldSize metrics = _metricsOf(widget.size);
    final FieldStatus status = FieldStatus.of(
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
    );
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final OhmyuiColorSet accent = FieldBox.colorsOf(
      theme.colors,
      status,
      color,
    );
    final String message = switch (status) {
      FieldStatus.none => widget.hint,
      FieldStatus.success => widget.successMessage,
      FieldStatus.error => widget.errorMessage,
    };
    final List<TagSuggestion> shown = _shown;
    final bool isVisible = _isVisible(shown);
    final double inset = FieldBox.insetOf(metrics.height);

    return FieldBox(
      height: metrics.height,
      color: color,
      appearance: switch (widget.appearance) {
        OhmyuiTagInputAppearance.outline => FieldAppearance.outline,
        OhmyuiTagInputAppearance.filled => FieldAppearance.filled,
        OhmyuiTagInputAppearance.ghost => FieldAppearance.ghost,
      },
      status: status,
      focused: _hasFocus || isVisible,
      disabled: isDisabled,
      label: widget.label,
      required: widget.required,
      onLabelPressed: _focusNode.requestFocus,
      message: message,
      counter: widget.maxTags == null ? null : _counter(theme, texts.tagInput),
      child: ListboxOverlay(
        isOpen: isVisible,
        inset: inset,
        onOpened: _revealActive,
        onClosed: _close,
        onLeft: _leave,
        listBuilder: (BuildContext context) =>
            _list(metrics, texts.combobox, accent.strong, shown),
        child: Stack(
          fit: StackFit.passthrough,
          children: <Widget>[
            // The empty space of the field gives the focus to its text.
            GestureDetector(
              behavior: HitTestBehavior.opaque,
              excludeFromSemantics: true,
              onTap: _focusNode.requestFocus,
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Expanded(
                    child: _tags(
                      theme,
                      metrics,
                      accent,
                      message,
                      isInvalid: status == FieldStatus.error,
                      isDisabled: isDisabled,
                      isVisible: isVisible,
                    ),
                  ),
                  // Next to the first row of tags.
                  SizedBox(
                    height: metrics.height + 2 * inset,
                    child: Row(
                      children: _icons(
                        theme,
                        metrics,
                        status,
                        texts.tagInput,
                        isDisabled: isDisabled,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            if (_announcement != '')
              PositionedDirectional(
                start: 0,
                bottom: 0,
                child: Semantics(
                  container: true,
                  liveRegion: true,
                  label: _announcement,
                  // Screen readers leave out what has no size.
                  child: const SizedBox.square(dimension: 1),
                ),
              ),
          ],
        ),
      ),
    );
  }

  /// Whether the text or one of the tags has the focus.
  bool get _hasFocus =>
      _focusNode.hasFocus || _tagNodes.any((FocusNode node) => node.hasFocus);

  /// The tags and, after them, the text.
  Widget _tags(
    OhmyuiThemeData theme,
    FieldSize metrics,
    OhmyuiColorSet accent,
    String message, {
    required bool isInvalid,
    required bool isDisabled,
    required bool isVisible,
  }) {
    final OhmyuiTagInputMessages texts = OhmyuiI18n.of(context).tagInput;
    final TagMetrics tagMetrics = _tagMetricsOf(widget.size);
    // Space around the tags that keeps one row as high as the other fields.
    final double edge = (metrics.height - tagMetrics.height) / 2;
    // On a phone a row is as high as a finger, with the tags in its center.
    final double row = math.max(tagMetrics.height, touchTargetSize);
    final double inset = FieldBox.insetOf(metrics.height);
    final bool isEmpty = widget.tags.isEmpty;
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isRaised =
        isDisabled ||
        (widget.appearance == OhmyuiTagInputAppearance.filled && !_hasFocus);
    return Padding(
      padding: EdgeInsetsDirectional.symmetric(
        vertical: math.max(0, (metrics.height + 2 * inset - row) / 2),
        horizontal: edge,
      ),
      child: FlexWrap(
        spacing: OhmyuiTokens.spacing1,
        runSpacing: math.max(
          0,
          OhmyuiTokens.spacing1 - (row - tagMetrics.height),
        ),
        children: <Widget>[
          for (final (int index, String tag) in widget.tags.indexed)
            TagChip(
              key: ValueKey<int>(index),
              text: tag,
              metrics: tagMetrics,
              color: accent,
              background: isRaised
                  ? (theme.isDark ? neutral.shade100 : neutral.shade0)
                  : (theme.isDark ? neutral.shade200 : neutral.shade100),
              removeLabel: interpolate(texts.remove, <String, Object>{
                'tag': tag,
              }),
              focusNode: _tagNodeOf(index),
              onKeyEvent: (FocusNode node, KeyEvent event) =>
                  _handleTagKey(index, event),
              onRemoved: isDisabled
                  ? null
                  : (bool isWithPointer) =>
                        _handleRemoved(index, isWithPointer),
            ),
          FlexWrapItem(
            key: const ValueKey<String>('text'),
            basis: 4 * metrics.fontSize,
            child: Focus(
              canRequestFocus: false,
              skipTraversal: true,
              includeSemantics: false,
              onKeyEvent: _handleKey,
              child: TextEditor(
                controller: _controller,
                focusNode: _focusNode,
                style: TextStyle(
                  color: neutral.shade800,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: metrics.fontSize,
                  fontWeight: OhmyuiTokens.fontWeightRegular,
                  height: OhmyuiTokens.fontLineHeightNormal,
                  leadingDistribution: TextLeadingDistribution.even,
                ),
                accent: accent.strong,
                placeholder: isEmpty ? widget.placeholder : '',
                semanticLabel: _name,
                semanticHint: message,
                expanded: widget.suggestions == null ? null : isVisible,
                invalid: isInvalid,
                required: widget.required,
                disabled: isDisabled,
                corrected: false,
                // The user goes on with another tag. On a phone, without a
                // text, the button of the keyboard closes it.
                keepsFocus: !isTouchPlatform || _hasText,
                // A phone has no arrows to open the list without a text.
                onTapped: (Offset? position) {
                  if (isTouchPlatform && widget.suggestions != null) _open();
                },
                onChanged: _handleTyped,
                onSubmitted: _handleSubmitted,
                builder: (BuildContext context, Widget text) => ConstrainedBox(
                  constraints: BoxConstraints(minHeight: row),
                  child: Padding(
                    padding: EdgeInsetsDirectional.only(
                      // Without tags the text starts where the one of the other
                      // fields does.
                      start: isEmpty
                          ? math.max(0, metrics.paddingX - edge)
                          : 0.25 * metrics.fontSize,
                      end: 0.25 * metrics.fontSize,
                    ),
                    child: Align(
                      alignment: AlignmentDirectional.centerStart,
                      heightFactor: 1,
                      child: text,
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

  /// The clear button, or the icon of the validation state, and the loader.
  List<Widget> _icons(
    OhmyuiThemeData theme,
    FieldSize metrics,
    FieldStatus status,
    OhmyuiTagInputMessages texts, {
    required bool isDisabled,
  }) {
    final double overhang =
        (OhmyuiTokens.controlTargetMin - metrics.iconSize) / 2;
    final double end = widget.loading ? metrics.gap : metrics.paddingX;
    return <Widget>[
      if (widget.clearable && !isDisabled && widget.tags.isNotEmpty)
        FieldButton(
          icon: OhmyuiIcons.x,
          iconSize: metrics.iconSize,
          label: texts.clear,
          end: math.max(0, end - overhang),
          onPressed: _clear,
        )
      else if (status != FieldStatus.none)
        Padding(
          padding: EdgeInsetsDirectional.only(end: end),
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
      if (widget.loading)
        Padding(
          padding: EdgeInsetsDirectional.only(end: metrics.paddingX),
          child: SpinningLoader(
            size: metrics.iconSize,
            color: theme.colors.textSubtle,
            slowsDown: true,
          ),
        ),
    ];
  }

  Widget _list(
    FieldSize metrics,
    OhmyuiComboboxMessages texts,
    Color accent,
    List<TagSuggestion> shown,
  ) {
    final int active = _activeIn(shown);
    return ListboxPanel(
      label: _name,
      items: shown,
      isChosen: (int index) => false,
      isMultiple: true,
      hasCheck: false,
      activeIndex: active,
      showsActive: _hasText,
      nodes: _nodes,
      accent: accent,
      fontSize: metrics.fontSize,
      iconSize: metrics.iconSize,
      maxHeight: widget.maxHeight,
      query: _controller.text,
      emptyText: texts.noResults,
      loadingText: widget.loading ? texts.loading : '',
      resultsText: _isMovedByKey && active >= 0
          ? shown[active].label
          : widget.loading
          ? texts.loading
          : shown.isEmpty
          ? texts.noResults
          : !_hasText
          ? ''
          : interpolate(texts.results, <String, Object>{'count': shown.length}),
      onActivated: (int index) => setState(() {
        _highlighted = index;
        _isMovedByKey = false;
      }),
      onChosen: (int index) => _addText(shown[index].label),
    );
  }

  Widget _counter(OhmyuiThemeData theme, OhmyuiTagInputMessages texts) {
    final int count = widget.tags.length;
    final int max = widget.maxTags!;
    final bool isFull = count >= max;
    return Semantics(
      container: true,
      label: interpolate(texts.count, <String, Object>{
        'count': count,
        'max': max,
      }),
      child: ExcludeSemantics(
        child: Text(
          '$count/$max',
          style: TextStyle(
            color: isFull
                ? theme.colors.neutral.shade800
                : theme.colors.textSubtle,
            fontFamily: theme.bodyFontFamily,
            fontSize: OhmyuiTokens.fontSizeSm,
            fontWeight: isFull
                ? OhmyuiTokens.fontWeightSemibold
                : OhmyuiTokens.fontWeightRegular,
            fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
            height: OhmyuiTokens.fontLineHeightSnug,
            leadingDistribution: TextLeadingDistribution.even,
            decoration: TextDecoration.none,
          ),
        ),
      ),
    );
  }

  /// Name of the field for screen readers.
  String get _name => <String>[
    widget.label,
    widget.semanticLabel,
    widget.placeholder,
  ].firstWhere((String text) => text != '', orElse: () => '');

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiTagInputVariant.primary => colors.primary,
    OhmyuiTagInputVariant.secondary => colors.secondary,
    OhmyuiTagInputVariant.tertiary => colors.tertiary,
    OhmyuiTagInputVariant.success => colors.success,
    OhmyuiTagInputVariant.warning => colors.warning,
    OhmyuiTagInputVariant.error => colors.error,
    OhmyuiTagInputVariant.info => colors.info,
  };
}

FieldSize _metricsOf(OhmyuiTagInputSize size) => switch (size) {
  OhmyuiTagInputSize.xs => FieldSize.xs,
  OhmyuiTagInputSize.sm => FieldSize.sm,
  OhmyuiTagInputSize.md => FieldSize.md,
  OhmyuiTagInputSize.lg => FieldSize.lg,
  OhmyuiTagInputSize.xl => FieldSize.xl,
};

TagMetrics _tagMetricsOf(OhmyuiTagInputSize size) => switch (size) {
  OhmyuiTagInputSize.xs => (
    height: 20,
    fontSize: OhmyuiTokens.fontSizeXs,
    removeSize: 14,
  ),
  OhmyuiTagInputSize.sm => (
    height: 24,
    fontSize: 0.875 * OhmyuiTokens.fontSizeSm,
    removeSize: 16,
  ),
  OhmyuiTagInputSize.md => (
    height: 28,
    fontSize: 0.875 * OhmyuiTokens.fontSizeMd,
    removeSize: 18,
  ),
  OhmyuiTagInputSize.lg => (
    height: 34,
    fontSize: 0.875 * OhmyuiTokens.fontSizeLg,
    removeSize: 22,
  ),
  OhmyuiTagInputSize.xl => (
    height: 38,
    fontSize: 0.875 * OhmyuiTokens.fontSizeXl,
    removeSize: 24,
  ),
};
