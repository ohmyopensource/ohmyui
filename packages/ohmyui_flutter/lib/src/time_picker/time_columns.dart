// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file time_columns.dart
// @description Columns of the hours, of the minutes, of the seconds and of the
// halves of the day, which the dialogs of the time fields share. Each one
// scrolls, with the chosen option on top.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'clock.dart';
import 'time.dart';
import 'time_parts.dart';

/// Size of the columns, with their measures.
enum TimeColumnsSize {
  /// Options of 28 pixels.
  sm(
    option: OhmyuiTokens.spacing7,
    width: OhmyuiTokens.spacing12,
    fontSize: OhmyuiTokens.fontSizeSm,
  ),

  /// Options of 32 pixels.
  md(
    option: OhmyuiTokens.spacing8,
    width: OhmyuiTokens.spacing14,
    fontSize: OhmyuiTokens.fontSizeSm,
  ),

  /// Options of 40 pixels.
  lg(
    option: OhmyuiTokens.spacing10,
    width: OhmyuiTokens.spacing16,
    fontSize: OhmyuiTokens.fontSizeMd,
  );

  const TimeColumnsSize({
    required this.option,
    required this.width,
    required this.fontSize,
  });

  /// Height of an option.
  final double option;

  /// Width of a column.
  final double width;

  /// Size of the texts.
  final double fontSize;
}

/// Columns of a time, as wide and as high as their place.
///
/// Every choice passes the new time at once, moved to the nearest one that can
/// be chosen with the same option. The arrows up and down choose the next
/// option, the ones on the sides move to the other columns, and a typed number
/// finds its option.
class TimeColumns extends StatefulWidget {
  /// Creates the columns.
  const TimeColumns({
    super.key,
    required this.chosen,
    required this.start,
    required this.rules,
    required this.cycle,
    required this.color,
    required this.size,
    this.autofocus = false,
    required this.onChanged,
    required this.onDone,
  });

  /// Chosen time in seconds of the day, or null.
  final int? chosen;

  /// Time that the columns show when they appear without a chosen one, in
  /// seconds of the day.
  final int start;

  /// Times that can be chosen.
  final ClockRules rules;

  /// Hours of the clock.
  final OhmyuiHourCycle cycle;

  /// Colors of the chosen options.
  final OhmyuiColorSet color;

  /// Size.
  final TimeColumnsSize size;

  /// Whether the hours take the focus when they appear.
  final bool autofocus;

  /// Called with the time that the user chooses, in seconds of the day.
  final ValueChanged<int> onChanged;

  /// Called when the user confirms the time with Enter.
  final VoidCallback onDone;

  /// Width of the columns of some times.
  static double widthOf(
    TimeColumnsSize size,
    ClockRules rules,
    OhmyuiHourCycle cycle,
  ) => timeParts(rules, cycle).length * size.width;

  /// Height of the columns with a number of options in sight. On a phone an
  /// option is higher, for the fingers.
  static double heightOf(TimeColumnsSize size, int options) =>
      options * math.max(size.option, touchTargetSize) +
      2 * OhmyuiTokens.spacing1;

  @override
  State<TimeColumns> createState() => _TimeColumnsState();
}

class _TimeColumnsState extends State<TimeColumns> {
  /// Space between two options.
  static const double _gap = OhmyuiTokens.spacing0_5;

  /// Space above the first option and below the last one, without the one of
  /// the option.
  static const double _padding = OhmyuiTokens.spacing1 - _gap / 2;

  /// Time after which a typed character starts a new search.
  static const Duration _typingTime = Duration(seconds: 1);

  final Map<TimePart, ScrollController> _controllers =
      <TimePart, ScrollController>{};
  final Map<TimePart, FocusNode> _nodes = <TimePart, FocusNode>{
    for (final TimePart part in TimePart.values) part: FocusNode(),
  };

  /// Time that gives the parts when no time is chosen.
  late final int _reference;

  /// Characters typed to find an option, and when.
  String _typed = '';
  Duration _typedAt = Duration.zero;

  @override
  void initState() {
    super.initState();
    _reference = widget.start;
  }

  @override
  void didUpdateWidget(TimeColumns oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.chosen != oldWidget.chosen) _showCurrent();
  }

  @override
  void dispose() {
    for (final ScrollController controller in _controllers.values) {
      controller.dispose();
    }
    for (final FocusNode node in _nodes.values) {
      node.dispose();
    }
    super.dispose();
  }

  TimeState get _state => (
    chosen: widget.chosen,
    reference: _reference,
    rules: widget.rules,
    cycle: widget.cycle,
  );

  List<TimeColumn> get _columns =>
      timeColumns(_state, OhmyuiI18n.of(context).timePicker);

  /// Height of an option, with the space around it.
  double get _slot => math.max(widget.size.option + _gap, touchTargetSize);

  /// Whether a column scrolls: two options, such as AM and PM, always have room.
  bool _scrolls(TimeColumn column) => column.options.length > 2;

  /// Scrolls every column to its current option, once it is up to date.
  void _showCurrent() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final bool isStill = reducesMotionOf(context);
      for (final TimeColumn column in _columns) {
        final ScrollController? controller = _controllers[column.part];
        if (!_scrolls(column) || controller == null || !controller.hasClients) {
          continue;
        }
        final double offset = column.current * _slot;
        if ((controller.offset - offset).abs() < 1) continue;
        if (isStill) {
          controller.jumpTo(offset);
        } else {
          controller.animateTo(
            offset,
            duration: OhmyuiTokens.transitionDurationNormal,
            curve: OhmyuiTokens.transitionEasingEaseInOut,
          );
        }
      }
    });
  }

  void _choose(TimeColumn column, int index) {
    final TimeOption option = column.options[index];
    if (option.isDisabled) return;
    _nodes[column.part]!.requestFocus();
    _showCurrent();
    final int? time = pickTimePart(_state, column.part, option.value);
    if (time != null) widget.onChanged(time);
  }

  KeyEventResult _handleKey(TimePart part, KeyEvent event) {
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    if (event is KeyUpEvent ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed ||
        keyboard.isAltPressed) {
      return KeyEventResult.ignored;
    }
    final List<TimeColumn> columns = _columns;
    final int place = columns.indexWhere(
      (TimeColumn column) => column.part == part,
    );
    final TimeColumn column = columns[place];
    final LogicalKeyboardKey key = event.logicalKey;
    switch (key) {
      case LogicalKeyboardKey.arrowLeft || LogicalKeyboardKey.arrowRight:
        // The columns go from the left in every language.
        final int next =
            place + (key == LogicalKeyboardKey.arrowRight ? 1 : -1);
        if (next >= 0 && next < columns.length) {
          _nodes[columns[next].part]!.requestFocus();
        }
        return KeyEventResult.handled;
      case LogicalKeyboardKey.enter || LogicalKeyboardKey.numpadEnter:
        if (!column.options[column.current].isChosen) {
          _choose(column, column.current);
        }
        widget.onDone();
        return KeyEventResult.handled;
      case LogicalKeyboardKey.space:
        _choose(column, column.current);
        return KeyEventResult.handled;
    }
    final int? index =
        timeKeyIndex(column.options, column.current, key) ??
        _findTyped(column.options, event);
    if (index == null) return KeyEventResult.ignored;
    if (!column.options[index].isChosen) _choose(column, index);
    return KeyEventResult.handled;
  }

  /// Index of the option that a typed character finds, or null.
  int? _findTyped(List<TimeOption> options, KeyEvent event) {
    final String character = event.character?.trim() ?? '';
    if (character.length != 1) return null;
    final (:int? index, :String typed) = findTimeOption(
      options,
      event.timeStamp - _typedAt > _typingTime ? '' : _typed,
      character,
    );
    _typed = typed;
    _typedAt = event.timeStamp;
    return index;
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return FocusTraversalGroup(
      child: Directionality(
        // Times are read from the left in every language.
        textDirection: TextDirection.ltr,
        child: LayoutBuilder(
          builder: (BuildContext context, BoxConstraints constraints) => Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              for (final (int place, TimeColumn column) in _columns.indexed)
                Expanded(
                  key: ValueKey<TimePart>(column.part),
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      border: Border(
                        left: place == 0
                            ? BorderSide.none
                            : BorderSide(color: theme.colors.borderDefault),
                      ),
                    ),
                    child: _column(
                      theme,
                      column,
                      constraints.maxHeight,
                      isFirst: place == 0,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _column(
    OhmyuiThemeData theme,
    TimeColumn column,
    double height, {
    required bool isFirst,
  }) {
    final FocusNode node = _nodes[column.part]!;
    final TimeOption current = column.options[column.current];
    final bool isFocused =
        node.hasPrimaryFocus &&
        FocusManager.instance.highlightMode == FocusHighlightMode.traditional;
    return Focus(
      focusNode: node,
      autofocus: widget.autofocus && isFirst,
      // The keyboard is on the column, not on each option.
      descendantsAreFocusable: false,
      includeSemantics: false,
      onFocusChange: (_) => setState(() {}),
      onKeyEvent: (FocusNode node, KeyEvent event) =>
          _handleKey(column.part, event),
      child: Semantics(
        container: true,
        explicitChildNodes: true,
        focusable: true,
        focused: node.hasPrimaryFocus,
        onFocus: node.requestFocus,
        label: column.label,
        value: current.isChosen ? current.text : '',
        child: ListView.builder(
          controller: _controllers.putIfAbsent(
            column.part,
            () => ScrollController(
              initialScrollOffset: _scrolls(column)
                  ? column.current * _slot
                  : 0,
            ),
          ),
          primary: false,
          padding: EdgeInsets.only(
            top: _padding,
            // The last option can scroll to the top too.
            bottom: _scrolls(column)
                ? math.max(0, height - _slot - _padding)
                : 0,
          ),
          itemExtent: _slot,
          itemCount: column.options.length,
          itemBuilder: (BuildContext context, int index) => _option(
            theme,
            column,
            index,
            isFocused: isFocused && index == column.current,
          ),
        ),
      ),
    );
  }

  Widget _option(
    OhmyuiThemeData theme,
    TimeColumn column,
    int index, {
    required bool isFocused,
  }) {
    final TimeOption option = column.options[index];
    final OhmyuiColorSet color = widget.color;
    return Pressable(
      label: option.text,
      semantics: SemanticsProperties(
        button: true,
        selected: option.isChosen,
        inMutuallyExclusiveGroup: true,
      ),
      // It is already as high as a finger needs.
      enlarged: false,
      onPressed: option.isDisabled
          ? null
          : (Offset? position) => _choose(column, index),
      builder: (BuildContext context, Set<WidgetState> states) => Padding(
        padding: const EdgeInsets.symmetric(
          vertical: _gap / 2,
          horizontal: OhmyuiTokens.spacing1,
        ),
        child: Opacity(
          opacity: option.isDisabled ? 0.4 : 1,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusSm,
              color: option.isChosen
                  ? color.strong
                  : !states.contains(WidgetState.hovered) &&
                        !states.contains(WidgetState.pressed)
                  ? null
                  : theme.isDark
                  ? theme.colors.neutral.shade200
                  : theme.colors.neutral.shade100,
              borderColor: isFocused && option.isChosen ? color.onStrong : null,
              borderWidth: 2,
              ringColor: isFocused ? color.focus : null,
              ringWidth: 2,
              ringOffset: option.isChosen ? 0 : -2,
            ),
            child: Center(
              child: FittedBox(
                // A larger text stays inside the option.
                fit: BoxFit.scaleDown,
                child: Text(
                  option.text,
                  style: TextStyle(
                    color: option.isChosen
                        ? color.onStrong
                        : theme.colors.textDefault,
                    fontFamily: theme.bodyFontFamily,
                    fontSize: widget.size.fontSize,
                    fontWeight: option.isChosen
                        ? OhmyuiTokens.fontWeightSemibold
                        : OhmyuiTokens.fontWeightRegular,
                    fontFeatures: const <FontFeature>[
                      FontFeature.tabularFigures(),
                    ],
                    height: OhmyuiTokens.fontLineHeightNone,
                    leadingDistribution: TextLeadingDistribution.even,
                    decoration: TextDecoration.none,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
