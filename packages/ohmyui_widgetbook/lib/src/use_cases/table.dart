// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table.dart
// @description Use cases of OhmyuiTable.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the table.
final WidgetbookComponent tableComponent = WidgetbookComponent(
  name: 'Table',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 720, <String, Widget>{
        for (final OhmyuiTableVariant variant in OhmyuiTableVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 720, <String, Widget>{
        for (final OhmyuiTableSize size in OhmyuiTableSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Scroll',
      child: const Showcase(<String, Widget>{
        'under the headers': SizedBox(
          width: 720,
          child: _Example(maxHeight: 160),
        ),
        'to the side': SizedBox(width: 320, child: _Example(stackBelow: 0)),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Cards',
      child: const SizedBox(width: 360, child: _Example()),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 720, <String, Widget>{
        'loading': _Example(loading: true),
        'empty': _Example(isEmpty: true),
        'striped': _Example(striped: true),
      }),
    ),
  ],
);

typedef _Exam = ({String name, int? credits, DateTime day, bool isBooked});

final List<_Exam> _exams = <_Exam>[
  (name: 'Algebra', credits: 9, day: DateTime(2027, 1, 18), isBooked: true),
  (name: 'Databases', credits: 12, day: DateTime(2027, 2, 3), isBooked: false),
  (name: 'Networks', credits: 6, day: DateTime(2027, 1, 25), isBooked: false),
  (name: 'Thesis', credits: null, day: DateTime(2027, 7, 12), isBooked: false),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 720,
    child: _Example(
      variant: enumKnob(context, 'variant', OhmyuiTableVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiTableSize.values,
        initial: OhmyuiTableSize.md,
      ),
      striped: context.knobs.boolean(label: 'striped'),
      loading: context.knobs.boolean(label: 'loading'),
      isEmpty: context.knobs.boolean(label: 'empty'),
      stackBelow: context.knobs.double.slider(
        label: 'stackBelow',
        initialValue: 640,
        max: 960,
      ),
    ),
  );
}

/// Table that keeps the sort and the selected rows.
class _Example extends StatefulWidget {
  const _Example({
    this.variant = OhmyuiTableVariant.primary,
    this.size = OhmyuiTableSize.md,
    this.striped = false,
    this.loading = false,
    this.isEmpty = false,
    this.maxHeight,
    this.stackBelow = 640,
  });

  final OhmyuiTableVariant variant;
  final OhmyuiTableSize size;
  final bool striped;
  final bool loading;
  final bool isEmpty;
  final double? maxHeight;
  final double stackBelow;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  OhmyuiTableSort? _sort = const OhmyuiTableSort('name');
  Set<Object> _selection = <Object>{'Databases'};

  @override
  Widget build(BuildContext context) => OhmyuiTable<_Exam>(
    caption: 'Exams',
    columns: <OhmyuiTableColumn<_Exam>>[
      OhmyuiTableColumn<_Exam>(
        id: 'name',
        label: 'Name',
        value: (_Exam exam) => exam.name,
        sortable: true,
      ),
      OhmyuiTableColumn<_Exam>(
        id: 'day',
        label: 'Day',
        value: (_Exam exam) => exam.day,
        text: (_Exam exam) =>
            '${exam.day.day}/${exam.day.month}/${exam.day.year}',
        sortable: true,
      ),
      OhmyuiTableColumn<_Exam>(
        id: 'credits',
        label: 'Credits',
        value: (_Exam exam) => exam.credits,
        sortable: true,
        align: .end,
      ),
      OhmyuiTableColumn<_Exam>(
        id: 'state',
        label: 'State',
        builder: (BuildContext context, _Exam exam) => OhmyuiBadge(
          label: exam.isBooked ? 'Booked' : 'Open',
          size: .sm,
          variant: exam.isBooked ? .success : .neutral,
        ),
      ),
    ],
    rows: widget.isEmpty ? const <_Exam>[] : _exams,
    rowKey: (_Exam exam) => exam.name,
    sort: _sort,
    selection: _selection,
    loading: widget.loading,
    variant: widget.variant,
    size: widget.size,
    striped: widget.striped,
    maxHeight: widget.maxHeight,
    stackBelow: widget.stackBelow,
    onSortChanged: (OhmyuiTableSort? sort) => setState(() => _sort = sort),
    onSelectionChanged: (Set<Object> selection) =>
        setState(() => _selection = selection),
  );
}
