// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file data_table.dart
// @description Use cases of OhmyuiDataTable.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the data table.
final WidgetbookComponent dataTableComponent = WidgetbookComponent(
  name: 'DataTable',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 720, <String, Widget>{
        for (final OhmyuiTableVariant variant in OhmyuiTableVariant.values)
          variant.name: _Example(variant: variant, pageSize: 5),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 720, <String, Widget>{
        for (final OhmyuiTableSize size in OhmyuiTableSize.values)
          size.name: _Example(size: size, pageSize: 5),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Cards',
      child: const SizedBox(width: 360, child: _Example(pageSize: 5)),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 720, <String, Widget>{
        'loading': _Example(loading: true),
        'empty': _Example(isEmpty: true),
      }),
    ),
  ],
);

enum _Outcome {
  passed('Passed', OhmyuiBadgeVariant.success),
  failed('Failed', OhmyuiBadgeVariant.error),
  withdrawn('Withdrawn', OhmyuiBadgeVariant.warning);

  const _Outcome(this.label, this.variant);

  final String label;
  final OhmyuiBadgeVariant variant;
}

typedef _Exam = ({
  int id,
  String student,
  String course,
  DateTime day,
  int? grade,
  _Outcome outcome,
});

const List<String> _students = <String>[
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
];
const List<String> _courses = <String>[
  'Algorithms',
  'Databases',
  'Networks',
  'Compilers',
];

final List<_Exam> _exams = <_Exam>[
  for (int id = 0; id < 42; id++)
    (
      id: id,
      student: _students[id % _students.length],
      course: _courses[(id * 3) % _courses.length],
      day: DateTime(2027, id % 11 + 1, (id * 5) % 27 + 1),
      grade: id % 4 > 1 ? null : 18 + (id * 11) % 13,
      outcome: switch (id % 4) {
        2 => _Outcome.failed,
        3 => _Outcome.withdrawn,
        _ => _Outcome.passed,
      },
    ),
];

final List<OhmyuiTableColumn<_Exam>> _columns = <OhmyuiTableColumn<_Exam>>[
  OhmyuiTableColumn<_Exam>(
    id: 'student',
    label: 'Student',
    value: (_Exam exam) => exam.student,
    sortable: true,
  ),
  OhmyuiTableColumn<_Exam>(
    id: 'course',
    label: 'Course',
    value: (_Exam exam) => exam.course,
    sortable: true,
  ),
  OhmyuiTableColumn<_Exam>(
    id: 'day',
    label: 'Day',
    value: (_Exam exam) => exam.day,
    text: (_Exam exam) => '${exam.day.day}/${exam.day.month}/${exam.day.year}',
    sortable: true,
  ),
  OhmyuiTableColumn<_Exam>(
    id: 'grade',
    label: 'Grade',
    value: (_Exam exam) => exam.grade,
    text: (_Exam exam) => '${exam.grade ?? '—'}',
    sortable: true,
    align: .end,
  ),
  OhmyuiTableColumn<_Exam>(
    id: 'outcome',
    label: 'Outcome',
    value: (_Exam exam) => exam.outcome,
    text: (_Exam exam) => exam.outcome.label,
    builder: (BuildContext context, _Exam exam) => OhmyuiBadge(
      label: exam.outcome.label,
      size: .sm,
      variant: exam.outcome.variant,
    ),
  ),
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
      searchable: context.knobs.boolean(
        label: 'searchable',
        initialValue: true,
      ),
      striped: context.knobs.boolean(label: 'striped'),
      loading: context.knobs.boolean(label: 'loading'),
      isEmpty: context.knobs.boolean(label: 'empty'),
    ),
  );
}

/// Data table with filters, which keeps the selected rows.
class _Example extends StatefulWidget {
  const _Example({
    this.variant = OhmyuiTableVariant.primary,
    this.size = OhmyuiTableSize.md,
    this.pageSize = 10,
    this.searchable = true,
    this.striped = false,
    this.loading = false,
    this.isEmpty = false,
  });

  final OhmyuiTableVariant variant;
  final OhmyuiTableSize size;
  final int pageSize;
  final bool searchable;
  final bool striped;
  final bool loading;
  final bool isEmpty;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  Set<Object> _selection = <Object>{1};

  @override
  Widget build(BuildContext context) => OhmyuiDataTable<_Exam>(
    caption: 'Exams',
    columns: _columns,
    rows: widget.isEmpty ? const <_Exam>[] : _exams,
    rowKey: (_Exam exam) => exam.id,
    searchable: widget.searchable,
    searchPlaceholder: 'Search students or courses',
    selects: <OhmyuiFilterSelect>[
      OhmyuiFilterSelect(
        key: 'course',
        label: 'Course',
        placeholder: 'All courses',
        options: <OhmyuiFilterOption>[
          for (final String course in _courses)
            OhmyuiFilterOption(value: course, label: course),
        ],
      ),
    ],
    chips: <OhmyuiFilterChips>[
      OhmyuiFilterChips(
        key: 'outcome',
        label: 'Outcome',
        multiple: true,
        options: <OhmyuiFilterOption>[
          for (final _Outcome outcome in _Outcome.values)
            OhmyuiFilterOption(value: outcome, label: outcome.label),
        ],
      ),
    ],
    initialSort: const OhmyuiTableSort('day', descending: true),
    pageSize: widget.pageSize,
    pageSizeOptions: const <int>[5, 10, 25],
    selection: _selection,
    loading: widget.loading,
    variant: widget.variant,
    size: widget.size,
    striped: widget.striped,
    onSelectionChanged: (Set<Object> selection) =>
        setState(() => _selection = selection),
  );
}
