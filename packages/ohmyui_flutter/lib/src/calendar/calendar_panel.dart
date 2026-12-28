// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar_panel.dart
// @description Page of a calendar, which Calendar and the date fields share:
// the days of a month, the months and the years, with the title, the buttons to
// the other pages, the keys, the swipe and the preview of a range.

import 'dart:math' as math;

import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'calendar_dates.dart';
import 'calendar_grid.dart';
import 'date_language.dart';

/// Size of a calendar, with its measures.
enum CalendarSize {
  /// Days of 32 pixels.
  sm(
    day: 32,
    fontSize: OhmyuiTokens.fontSizeSm,
    titleSize: OhmyuiTokens.fontSizeSm,
    iconSize: OhmyuiTokens.iconSizeSm,
  ),

  /// Days of 40 pixels.
  md(
    day: 40,
    fontSize: OhmyuiTokens.fontSizeSm,
    titleSize: OhmyuiTokens.fontSizeMd,
    iconSize: OhmyuiTokens.iconSizeMd,
  ),

  /// Days of 48 pixels.
  lg(
    day: 48,
    fontSize: OhmyuiTokens.fontSizeMd,
    titleSize: OhmyuiTokens.fontSizeLg,
    iconSize: OhmyuiTokens.iconSizeLg,
  );

  const CalendarSize({
    required this.day,
    required this.fontSize,
    required this.titleSize,
    required this.iconSize,
  });

  /// Side of a day.
  final double day;

  /// Size of the text of the days.
  final double fontSize;

  /// Size of the title.
  final double titleSize;

  /// Size of the icons.
  final double iconSize;

  /// Width of the numbers of the weeks.
  double get weekNumber => 0.8 * day;
}

/// Page of a calendar that chooses a day or a range of days.
///
/// It is as wide as its days, or as its container when they do not fit. On a
/// phone each day has more space around it, for the fingers.
class CalendarPanel extends StatefulWidget {
  /// Creates a page.
  const CalendarPanel({
    super.key,
    required this.selection,
    required this.isRange,
    required this.limits,
    this.initialMonth,
    this.firstDayOfWeek,
    this.showWeekNumbers = false,
    required this.color,
    required this.size,
    this.bordered = false,
    this.disabled = false,
    this.semanticLabel = '',
    this.autofocus = false,
    required this.onChosen,
    this.onStartChosen,
    this.onMonthChanged,
  });

  /// Chosen day or range.
  final CalendarSelection selection;

  /// Whether the user chooses a range.
  final bool isRange;

  /// Limits of the days that can be chosen.
  final DateLimits limits;

  /// Month shown when no day is chosen. When null, the current one.
  final DateTime? initialMonth;

  /// Day on which the weeks start. When null, the one of the language.
  final int? firstDayOfWeek;

  /// Whether each week has its number of the year.
  final bool showWeekNumbers;

  /// Colors of the chosen days.
  final OhmyuiColorSet color;

  /// Size.
  final CalendarSize size;

  /// Whether the page has a border and a background.
  final bool bordered;

  /// Whether no day can be chosen.
  final bool disabled;

  /// Name that screen readers read.
  final String semanticLabel;

  /// Whether the page takes the focus when it appears.
  final bool autofocus;

  /// Called with the range that the user chooses, or with the chosen day as
  /// both ends.
  final ValueChanged<OhmyuiDateRange> onChosen;

  /// Called with the first day of a range, while the last one is missing.
  final ValueChanged<DateTime>? onStartChosen;

  /// Called with the first day of the month shown when the user changes it.
  final ValueChanged<DateTime>? onMonthChanged;

  /// Width of a page without a border, where there is room for it.
  static double widthOf(CalendarSize size, {required bool showWeekNumbers}) =>
      DateTime.daysPerWeek * math.max(size.day, touchTargetSize) +
      (showWeekNumbers ? size.weekNumber : 0);

  @override
  State<CalendarPanel> createState() => _CalendarPanelState();
}

class _CalendarPanelState extends State<CalendarPanel> {
  /// Space above and below a day, half of the one between two weeks.
  static const double _rowGap = OhmyuiTokens.spacing0_5 / 2;

  /// Distance of a swipe that changes the page.
  static const double _swipe = 48;

  /// Focus of the cells of the page.
  final List<FocusNode> _nodes = <FocusNode>[];

  CalendarView _view = CalendarView.days;

  /// Day that takes the focus. The page is the one that has it.
  late DateTime _current;

  /// Index of [_current] in the page.
  int _currentIndex = 0;

  /// Last month that the application knows.
  late DateTime _month;

  /// First day of a range whose last day is missing.
  DateTime? _start;

  /// Day under the mouse, which previews the last day of a range.
  DateTime? _hovered;

  double _dragged = 0;

  /// Day shown at the start: the chosen one, or the initial month, or today.
  DateTime get _firstShown {
    if (widget.selection.start case final DateTime start) return start;
    if (widget.initialMonth case final DateTime month) return dateOnly(month);
    return widget.limits.clamp(dateOnly(DateTime.now()));
  }

  @override
  void initState() {
    super.initState();
    _current = _firstShown;
    _month = startOfMonth(_current);
  }

  @override
  void didUpdateWidget(CalendarPanel oldWidget) {
    super.didUpdateWidget(oldWidget);
    final CalendarSelection selection = widget.selection;
    if (selection == oldWidget.selection &&
        widget.isRange == oldWidget.isRange &&
        widget.initialMonth == oldWidget.initialMonth) {
      return;
    }
    _start = null;
    // The day that the user has just chosen is already in its place.
    if (_current == selection.start || _current == selection.end) return;
    _view = CalendarView.days;
    _current = _firstShown;
    _month = startOfMonth(_current);
  }

  @override
  void dispose() {
    for (final FocusNode node in _nodes) {
      node.dispose();
    }
    super.dispose();
  }

  /// Focus of the cell at an index. Tab stops only on the current one.
  FocusNode _nodeOf(int index, {required bool isCurrent}) {
    while (_nodes.length <= index) {
      _nodes.add(FocusNode());
    }
    if (isCurrent) _currentIndex = index;
    return _nodes[index]..skipTraversal = !isCurrent;
  }

  /// Gives the focus to the current cell, once the page is up to date.
  void _focusCurrent() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _nodes[_currentIndex].requestFocus();
    });
  }

  /// Goes to a day within the limits, in the same view or in another one.
  void _goTo(DateTime date, [CalendarView? view]) {
    setState(() {
      _current = widget.limits.clamp(date);
      _view = view ?? _view;
    });
    final DateTime month = startOfMonth(_current);
    if (_view != CalendarView.days || month == _month) return;
    _month = month;
    widget.onMonthChanged?.call(month);
  }

  /// Goes to the page before, or to the one after with 1.
  void _turnPage(int direction) =>
      _goTo(addMonths(_current, direction * _view.monthsPerPage));

  /// Opens the months, or the years.
  void _zoomOut() {
    setState(() {
      _view = _view == CalendarView.days
          ? CalendarView.months
          : CalendarView.years;
    });
    _focusCurrent();
  }

  /// Goes back from a month or from a year to the view below.
  void _pick(DateTime date) {
    _goTo(
      date,
      _view == CalendarView.months ? CalendarView.days : CalendarView.months,
    );
    _focusCurrent();
  }

  void _choose(DateTime date) {
    final DateTime? start = _start;
    _goTo(date);
    _focusCurrent();
    setState(() {
      _hovered = null;
      _start = widget.isRange && start == null ? date : null;
    });
    if (!widget.isRange) {
      widget.onChosen((start: date, end: date));
    } else if (start == null) {
      widget.onStartChosen?.call(date);
    } else {
      widget.onChosen(
        date.isBefore(start)
            ? (start: date, end: start)
            : (start: start, end: date),
      );
    }
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    if (event is KeyUpEvent ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed ||
        keyboard.isAltPressed) {
      return KeyEventResult.ignored;
    }
    final DateTime? date = calendarKeyDate(
      _view,
      _current,
      event.logicalKey,
      isShiftPressed: keyboard.isShiftPressed,
      isLtr: Directionality.of(context) == TextDirection.ltr,
      firstDayOfWeek: _firstDayOf(_language),
    );
    if (date == null) return KeyEventResult.ignored;
    _goTo(date);
    _focusCurrent();
    return KeyEventResult.handled;
  }

  DateLanguage get _language => DateLanguage.of(OhmyuiI18n.languageOf(context));

  int _firstDayOf(DateLanguage language) =>
      widget.firstDayOfWeek ?? language.firstDayOfWeek;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final DateLanguage language = _language;
    final CalendarSize size = widget.size;
    final double border = widget.bordered ? OhmyuiTokens.borderWidthXs : 0;
    final double inset = widget.bordered ? OhmyuiTokens.spacing3 + border : 0;
    final ({bool previous, bool next}) pages = calendarPages(
      _view,
      _current,
      widget.limits,
    );

    return Align(
      alignment: AlignmentDirectional.topStart,
      widthFactor: 1,
      heightFactor: 1,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxWidth:
              CalendarPanel.widthOf(
                size,
                showWeekNumbers: widget.showWeekNumbers,
              ) +
              2 * inset,
        ),
        child: CustomPaint(
          painter: !widget.bordered
              ? null
              : SurfacePainter(
                  radius: OhmyuiTokens.radiusLg,
                  color: theme.colors.surfaceDefault,
                  borderColor: theme.colors.borderDefault,
                  borderWidth: border,
                ),
          child: Padding(
            padding: EdgeInsets.all(inset),
            child: ExcludeFocus(
              excluding: widget.disabled,
              child: Semantics(
                container: widget.semanticLabel != '',
                explicitChildNodes: true,
                label: widget.semanticLabel,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: OhmyuiTokens.spacing2,
                  children: <Widget>[
                    _header(theme, language, pages),
                    Focus(
                      canRequestFocus: false,
                      skipTraversal: true,
                      includeSemantics: false,
                      onKeyEvent: _handleKey,
                      child: MouseRegion(
                        onExit: _hovered == null
                            ? null
                            : (_) => setState(() => _hovered = null),
                        child: _swipeable(
                          pages,
                          _view == CalendarView.days
                              ? _days(theme, language)
                              : _picks(theme, language),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The page, which the finger moves to the one before or to the one after.
  Widget _swipeable(({bool previous, bool next}) pages, Widget page) {
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    return GestureDetector(
      excludeFromSemantics: true,
      supportedDevices: const <PointerDeviceKind>{
        PointerDeviceKind.touch,
        PointerDeviceKind.stylus,
      },
      onHorizontalDragStart: widget.disabled ? null : (_) => _dragged = 0,
      onHorizontalDragUpdate: widget.disabled
          ? null
          : (DragUpdateDetails details) => _dragged += details.delta.dx,
      onHorizontalDragEnd: widget.disabled
          ? null
          : (DragEndDetails details) {
              if (_dragged.abs() < _swipe) return;
              final bool isBack = (_dragged > 0) == isLtr;
              if (isBack ? pages.previous : pages.next) {
                _turnPage(isBack ? -1 : 1);
              }
            },
      child: page,
    );
  }

  Widget _header(
    OhmyuiThemeData theme,
    DateLanguage language,
    ({bool previous, bool next}) pages,
  ) {
    final OhmyuiCalendarMessages texts = OhmyuiI18n.of(context).calendar;
    final String title = calendarTitle(_view, _current, language);
    final ({String title, String previous, String next}) labels =
        calendarLabels(_view, title, texts);
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final Widget text = SizedBox(
      height: widget.size.day,
      child: Center(
        child: Text(
          title,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: _textStyle(
            theme,
            color: theme.colors.textDefault,
            size: widget.size.titleSize,
            weight: OhmyuiTokens.fontWeightSemibold,
          ).copyWith(fontFamily: theme.headingFontFamily),
        ),
      ),
    );

    return Row(
      spacing: OhmyuiTokens.spacing1,
      children: <Widget>[
        _navButton(
          theme,
          isLtr ? OhmyuiIcons.chevronLeft : OhmyuiIcons.chevronRight,
          labels.previous,
          pages.previous ? () => _turnPage(-1) : null,
        ),
        Expanded(
          // Screen readers read the new title when the page changes.
          child: _view == CalendarView.years
              ? Semantics(container: true, liveRegion: true, child: text)
              : Pressable(
                  label: labels.title,
                  semantics: const SemanticsProperties(
                    button: true,
                    liveRegion: true,
                  ),
                  onPressed: widget.disabled
                      ? null
                      : (Offset? position) => _zoomOut(),
                  builder: (BuildContext context, Set<WidgetState> states) =>
                      _control(theme, states, text),
                ),
        ),
        _navButton(
          theme,
          isLtr ? OhmyuiIcons.chevronRight : OhmyuiIcons.chevronLeft,
          labels.next,
          pages.next ? () => _turnPage(1) : null,
        ),
      ],
    );
  }

  Widget _navButton(
    OhmyuiThemeData theme,
    IconData icon,
    String label,
    VoidCallback? onPressed,
  ) {
    return Pressable(
      label: label,
      onPressed: widget.disabled || onPressed == null
          ? null
          : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) => _control(
        theme,
        states,
        SizedBox.square(
          dimension: widget.size.day,
          child: Icon(
            icon,
            size: widget.size.iconSize,
            color: _isActive(states)
                ? theme.colors.textDefault
                : theme.colors.textSubtle,
          ),
        ),
      ),
    );
  }

  /// Background and focus ring of a control of the header.
  Widget _control(
    OhmyuiThemeData theme,
    Set<WidgetState> states,
    Widget child,
  ) {
    return Opacity(
      opacity: states.contains(WidgetState.disabled) ? 0.4 : 1,
      child: CustomPaint(
        painter: SurfacePainter(
          radius: OhmyuiTokens.radiusMd,
          color: _isActive(states) ? _hoverColorOf(theme) : null,
          ringColor: states.contains(WidgetState.focused)
              ? widget.color.focus
              : null,
          ringOffset: 0,
        ),
        child: child,
      ),
    );
  }

  bool _isActive(Set<WidgetState> states) =>
      states.contains(WidgetState.hovered) ||
      states.contains(WidgetState.pressed);

  Color _hoverColorOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade200
      : theme.colors.neutral.shade100;

  /// The background of the page with a part of the color of the chosen days.
  Color _tint(OhmyuiThemeData theme, double part) =>
      Color.lerp(theme.colors.surfaceDefault, widget.color.strong, part)!;

  /// Height of a week.
  double get _weekHeight =>
      math.max(widget.size.day + 2 * _rowGap, touchTargetSize);

  /// Height of the names of the days of the week.
  double get _namesHeight => 0.75 * widget.size.day;

  Widget _days(OhmyuiThemeData theme, DateLanguage language) {
    final DateTime? start = _start;
    final List<List<CalendarDay>> weeks = calendarWeeks(
      _current,
      firstDayOfWeek: _firstDayOf(language),
      selection: start == null ? widget.selection : (start: start, end: null),
      preview: _hovered ?? _current,
      limits: widget.limits,
    );
    final DateTime today = dateOnly(DateTime.now());
    return Padding(
      padding: const EdgeInsets.only(top: 2 * _rowGap, bottom: _rowGap),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.only(bottom: _rowGap),
            child: SizedBox(
              height: _namesHeight,
              child: ExcludeSemantics(
                child: Row(
                  children: <Widget>[
                    if (widget.showWeekNumbers)
                      SizedBox(width: widget.size.weekNumber),
                    for (final CalendarDay day in weeks.first)
                      Expanded(
                        child: _smallText(
                          theme,
                          language.shortWeekdayName(day.date),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
          for (final (int row, List<CalendarDay> week) in weeks.indexed)
            _week(theme, language, week, row, today),
        ],
      ),
    );
  }

  Widget _week(
    OhmyuiThemeData theme,
    DateLanguage language,
    List<CalendarDay> week,
    int row,
    DateTime today,
  ) {
    // The number is the one of the Thursday of the week.
    final int number = isoWeek(
      week
          .firstWhere(
            (CalendarDay day) => day.date.weekday == DateTime.thursday,
          )
          .date,
    );
    final ({double start, double end})? band = rangeBand(week);
    return SizedBox(
      height: _weekHeight,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          if (widget.showWeekNumbers)
            Semantics(
              container: true,
              label: '${OhmyuiI18n.of(context).calendar.week} $number',
              child: ExcludeSemantics(
                child: SizedBox(
                  width: widget.size.weekNumber,
                  child: _smallText(theme, '$number'),
                ),
              ),
            ),
          Expanded(
            child: CustomPaint(
              painter: band == null
                  ? null
                  : _BandPainter(
                      start: band.start,
                      end: band.end,
                      height: widget.size.day,
                      color: _tint(theme, theme.isDark ? 0.24 : 0.16),
                      isLtr: Directionality.of(context) == TextDirection.ltr,
                    ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: <Widget>[
                  for (final (int column, CalendarDay day) in week.indexed)
                    Expanded(
                      child: _day(
                        theme,
                        language,
                        day,
                        row * week.length + column,
                        isToday: day.date == today,
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _day(
    OhmyuiThemeData theme,
    DateLanguage language,
    CalendarDay day,
    int index, {
    required bool isToday,
  }) {
    final String label = language.label(day.date);
    return MouseRegion(
      onEnter: _start == null
          ? null
          : (_) => setState(() => _hovered = day.date),
      child: _cell(
        theme,
        index: index,
        isCurrent: day.date == _current,
        label: isToday ? '$label, ${language.today}' : label,
        text: '${day.date.day}',
        size: widget.size.day,
        isChosen: day.isChosen,
        isMarked: isToday,
        isMuted: day.isOutside,
        activeColor: day.isInRange ? _tint(theme, 0.28) : _hoverColorOf(theme),
        onPressed: day.isDisabled ? null : () => _choose(day.date),
      ),
    );
  }

  /// The months or the years, in the space of the days.
  Widget _picks(OhmyuiThemeData theme, DateLanguage language) {
    final bool isMonths = _view == CalendarView.months;
    final int unit = isMonths ? 1 : 12;
    final DateTime first = pageStart(_view, _current);
    final DateTime today = DateTime.now();
    final DateTime? chosen = widget.selection.start;
    bool isIn(DateTime? date, DateTime pick) =>
        date != null &&
        date.year == pick.year &&
        (!isMonths || date.month == pick.month);

    Widget pick(int index) {
      final DateTime date = addMonths(first, index * unit);
      final DateTime last = addDays(addMonths(date, unit), -1);
      final bool isDisabled =
          widget.limits.clamp(date).isAfter(last) ||
          widget.limits.clamp(last).isBefore(date);
      return _cell(
        theme,
        index: index,
        isCurrent: isIn(_current, date),
        label: isMonths ? language.monthName(date) : '${date.year}',
        text: isMonths ? language.shortMonthName(date) : '${date.year}',
        isChosen: isIn(chosen, date),
        isMarked: isIn(today, date),
        activeColor: _hoverColorOf(theme),
        // The same day of that month or of that year.
        onPressed: isDisabled
            ? null
            : () => _pick(
                addMonths(
                  _current,
                  12 * (date.year - _current.year) +
                      (isMonths ? date.month - _current.month : 0),
                ),
              ),
      );
    }

    return SizedBox(
      height: 4 * _rowGap + _namesHeight + 6 * _weekHeight,
      child: Column(
        spacing: OhmyuiTokens.spacing1,
        children: <Widget>[
          for (int row = 0; row < 12 / picksPerRow; row++)
            Expanded(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: OhmyuiTokens.spacing1,
                children: <Widget>[
                  for (int column = 0; column < picksPerRow; column++)
                    Expanded(child: pick(row * picksPerRow + column)),
                ],
              ),
            ),
        ],
      ),
    );
  }

  /// A day, a month or a year. Without a [size] it fills its place.
  Widget _cell(
    OhmyuiThemeData theme, {
    required int index,
    required bool isCurrent,
    required String label,
    required String text,
    double? size,
    required bool isChosen,
    required bool isMarked,
    bool isMuted = false,
    required Color activeColor,
    required VoidCallback? onPressed,
  }) {
    final OhmyuiColorSet color = widget.color;
    return Pressable(
      label: label,
      semantics: SemanticsProperties(button: true, selected: isChosen),
      // The cell has its own space for the fingers.
      enlarged: false,
      // The arrows also stop on the days that cannot be chosen.
      focusable: true,
      focusNode: _nodeOf(index, isCurrent: isCurrent),
      autofocus: widget.autofocus && isCurrent,
      onPressed: widget.disabled || onPressed == null
          ? null
          : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) => Center(
        child: Opacity(
          opacity: states.contains(WidgetState.disabled) ? 0.4 : 1,
          child: SizedBox(
            width: size ?? double.infinity,
            height: size ?? double.infinity,
            child: CustomPaint(
              painter: SurfacePainter(
                radius: OhmyuiTokens.radiusMd,
                color: isChosen
                    ? color.strong
                    : _isActive(states)
                    ? activeColor
                    : null,
                borderColor: !isMarked
                    ? null
                    : isChosen
                    ? color.onStrong
                    : color.strong,
                borderWidth: 1.5,
                ringColor: states.contains(WidgetState.focused)
                    ? color.focus
                    : null,
                ringOffset: 0,
              ),
              child: Center(
                child: FittedBox(
                  // A larger text stays inside the cell.
                  fit: BoxFit.scaleDown,
                  child: Text(
                    text,
                    style: _textStyle(
                      theme,
                      color: isChosen
                          ? color.onStrong
                          : isMuted
                          ? theme.colors.textSubtle
                          : theme.colors.textDefault,
                      size: widget.size.fontSize,
                      weight: isChosen
                          ? OhmyuiTokens.fontWeightSemibold
                          : isMarked
                          ? OhmyuiTokens.fontWeightBold
                          : OhmyuiTokens.fontWeightRegular,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Name of a day of the week, or number of a week.
  Widget _smallText(OhmyuiThemeData theme, String text) {
    return Center(
      child: FittedBox(
        fit: BoxFit.scaleDown,
        child: Text(
          text,
          style: _textStyle(
            theme,
            color: theme.colors.textSubtle,
            size: OhmyuiTokens.fontSizeXs,
            weight: OhmyuiTokens.fontWeightSemibold,
          ),
        ),
      ),
    );
  }

  TextStyle _textStyle(
    OhmyuiThemeData theme, {
    required Color color,
    required double size,
    required FontWeight weight,
  }) => TextStyle(
    color: color,
    fontFamily: theme.bodyFontFamily,
    fontSize: size,
    fontWeight: weight,
    fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
    height: OhmyuiTokens.fontLineHeightNone,
    leadingDistribution: TextLeadingDistribution.even,
    decoration: TextDecoration.none,
  );
}

/// Paints the band of a range behind the days of a week.
class _BandPainter extends CustomPainter {
  const _BandPainter({
    required this.start,
    required this.end,
    required this.height,
    required this.color,
    required this.isLtr,
  });

  /// Ends of the band, from 0 to 1.
  final double start;
  final double end;

  final double height;
  final Color color;
  final bool isLtr;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(
      Rect.fromLTWH(
        (isLtr ? start : 1 - end) * size.width,
        (size.height - height) / 2,
        (end - start) * size.width,
        height,
      ),
      Paint()..color = color,
    );
  }

  @override
  bool shouldRepaint(_BandPainter oldDelegate) =>
      start != oldDelegate.start ||
      end != oldDelegate.end ||
      height != oldDelegate.height ||
      color != oldDelegate.color ||
      isLtr != oldDelegate.isLtr;
}
