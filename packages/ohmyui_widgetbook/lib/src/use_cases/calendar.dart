// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar.dart
// @description Use cases of OhmyuiCalendar.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the calendar.
final WidgetbookComponent calendarComponent = WidgetbookComponent(
  name: 'Calendar',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiCalendarVariant variant
            in OhmyuiCalendarVariant.values)
          variant.name: _Example(variant: variant, size: .sm),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiCalendarSize size in OhmyuiCalendarSize.values)
          size.name: _Example(size: size, bordered: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Range',
      child: Showcase(<String, Widget>{
        'range': const _Range(),
        'up to five days': const _Range(maxDays: 5),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Limits and week numbers',
      child: Showcase(<String, Widget>{
        'next three weeks, no weekends': _Example(
          min: DateTime.now(),
          max: DateTime.now().add(const Duration(days: 21)),
          isDateDisabled: (DateTime date) => date.weekday > DateTime.friday,
        ),
        'week numbers from Monday': const _Example(
          firstDayOfWeek: DateTime.monday,
          showWeekNumbers: true,
        ),
        'disabled': const _Example(disabled: true),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return _Example(
    variant: enumKnob(context, 'variant', OhmyuiCalendarVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiCalendarSize.values,
      initial: OhmyuiCalendarSize.md,
    ),
    bordered: context.knobs.boolean(label: 'bordered', initialValue: true),
    showWeekNumbers: context.knobs.boolean(label: 'showWeekNumbers'),
    disabled: context.knobs.boolean(label: 'disabled'),
  );
}

/// Calendar that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.min,
    this.max,
    this.isDateDisabled,
    this.firstDayOfWeek,
    this.showWeekNumbers = false,
    this.variant = OhmyuiCalendarVariant.primary,
    this.size = OhmyuiCalendarSize.md,
    this.bordered = false,
    this.disabled = false,
  });

  final DateTime? min;
  final DateTime? max;
  final bool Function(DateTime date)? isDateDisabled;
  final int? firstDayOfWeek;
  final bool showWeekNumbers;
  final OhmyuiCalendarVariant variant;
  final OhmyuiCalendarSize size;
  final bool bordered;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  DateTime? _value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiCalendar(
      semanticLabel: 'Exam date',
      value: _value,
      min: widget.min,
      max: widget.max,
      isDateDisabled: widget.isDateDisabled,
      firstDayOfWeek: widget.firstDayOfWeek,
      showWeekNumbers: widget.showWeekNumbers,
      variant: widget.variant,
      size: widget.size,
      bordered: widget.bordered,
      disabled: widget.disabled,
      onChanged: (DateTime value) => setState(() => _value = value),
    );
  }
}

/// Calendar for a range, up to a number of days.
class _Range extends StatefulWidget {
  const _Range({this.maxDays});

  final int? maxDays;

  @override
  State<_Range> createState() => _RangeState();
}

class _RangeState extends State<_Range> {
  OhmyuiDateRange? _value;

  /// First day, while the last one is missing.
  DateTime? _start;

  @override
  Widget build(BuildContext context) {
    final DateTime? start = _start;
    final int? maxDays = widget.maxDays;
    return OhmyuiCalendar.range(
      semanticLabel: 'Stay',
      value: _value,
      isDateDisabled: start == null || maxDays == null
          ? null
          : (DateTime date) => date.difference(start).inDays.abs() >= maxDays,
      onStarted: (DateTime date) => setState(() => _start = date),
      onChanged: (OhmyuiDateRange value) => setState(() {
        _value = value;
        _start = null;
      }),
    );
  }
}
