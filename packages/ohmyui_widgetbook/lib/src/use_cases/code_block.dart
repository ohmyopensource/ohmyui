// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file code_block.dart
// @description Use cases of OhmyuiCodeBlock.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the block of code.
final WidgetbookComponent codeBlockComponent = WidgetbookComponent(
  name: 'CodeBlock',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Languages',
      child: SizedBox(
        width: _width,
        child: Column(
          spacing: OhmyuiTokens.spacing4,
          children: <Widget>[
            for (final MapEntry<String, String> sample in _samples.entries)
              OhmyuiCodeBlock(
                sample.value,
                language: sample.key.split('.').last,
                filename: sample.key,
              ),
          ],
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Numbers and highlighted lines',
      child: const SizedBox(
        width: _width,
        child: OhmyuiCodeBlock(
          _widget,
          language: 'dart',
          filename: 'student.dart',
          lineNumbers: true,
          startLine: 8,
          highlight: <int>{14, 15},
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Long lines',
      child: const Showcase(width: _width, <String, Widget>{
        'scrolling': OhmyuiCodeBlock(
          _command,
          language: 'bash',
          lineNumbers: true,
        ),
        'wrapped': OhmyuiCodeBlock(
          _command,
          language: 'bash',
          lineNumbers: true,
          wrap: true,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Maximum height',
      child: const SizedBox(
        width: _width,
        child: OhmyuiCodeBlock(
          _widget,
          language: 'dart',
          filename: 'student.dart',
          lineNumbers: true,
          maxHeight: 140,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Without a header',
      child: const SizedBox(
        width: _width,
        child: OhmyuiCodeBlock(
          'Plain text, without colors and without a header.',
          copyable: false,
        ),
      ),
    ),
  ],
);

const double _width = 560;

const String _widget = r'''
class Student {
  const Student({required this.name, this.grades = const <double>[]});

  final String name;
  final List<double> grades;

  /// Average grade, 0 without grades.
  double get average => grades.isEmpty
      ? 0
      : grades.reduce((double a, double b) => a + b) / grades.length;

  @override
  String toString() => '$name: ${average.toStringAsFixed(1)}';
}
''';

const String _command = r'''
curl -X POST "https://api.example.com/v1/students/S-104729/exams?sort=-date" -H "Authorization: Bearer $TOKEN" -H "Accept: application/json"
echo "done"
''';

/// Code of each language, by the name of the file.
const Map<String, String> _samples = <String, String>{
  'student.ts': '''
/** Student of a course. */
export interface Student {
  name: string;
  grades: number[];
}

const honors = (student: Student) => student.grades.every((g) => g >= 28);
''',
  'student-card.html': '''
<article class="card">
  <h3>{{ name }}</h3>
  <!-- The badge shows only for honors -->
  <ohmyui-badge variant="success">Honors</ohmyui-badge>
</article>
''',
  'student-card.css': '''
.card {
  display: grid;
  gap: 8px;
  padding: var(--ohmyui-spacing-4);
  border-color: #13673d !important;
}
''',
  'student.json': '''
{
  "id": "S-104729",
  "grades": [30, 28, 27.5],
  "erasmus": false,
  "advisor": null
}
''',
  'start.sh': r'''
# Install and start the documentation
export PORT=4400
pnpm nx run ohmyui-angular:storybook --port "$PORT"
''',
  'grades.py': '''
from statistics import mean

def average(grades: list[float]) -> float:
    return mean(grades) if grades else 0.0
''',
  'StudentController.java': '''
@RestController
public class StudentController {
    @GetMapping("/{id}")
    public Student find(@PathVariable String id) {
        return service.find(id).orElseThrow();
    }
}
''',
  'top-students.sql': '''
-- Students with an average of 28 or more
SELECT s.name, AVG(e.grade) AS average
FROM students s
JOIN exams e ON e.student_id = s.id
GROUP BY s.name
HAVING AVG(e.grade) >= 28;
''',
  'ci.yml': '''
name: CI
on:
  push:
    branches: [dev]
jobs:
  test:
    runs-on: ubuntu-latest # all projects
''',
};

Widget _buildPlayground(BuildContext context) {
  final bool scrolls = context.knobs.boolean(label: 'maxHeight');
  return SizedBox(
    width: _width,
    child: OhmyuiCodeBlock(
      context.knobs.string(label: 'code', initialValue: _widget, maxLines: 8),
      language: context.knobs.string(label: 'language', initialValue: 'dart'),
      filename: context.knobs.string(
        label: 'filename',
        initialValue: 'student.dart',
      ),
      lineNumbers: context.knobs.boolean(label: 'lineNumbers'),
      startLine: context.knobs.int.slider(
        label: 'startLine',
        initialValue: 1,
        min: 1,
        max: 200,
      ),
      wrap: context.knobs.boolean(label: 'wrap'),
      maxHeight: scrolls ? 140 : null,
      copyable: context.knobs.boolean(label: 'copyable', initialValue: true),
    ),
  );
}
