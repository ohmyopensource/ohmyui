/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file code-block.stories.ts
 * @description Storybook stories of CodeBlockComponent: the languages with
 * colors, line numbers and highlighted lines, wrapping, a maximum height,
 * a block without header and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { componentWrapperDecorator } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { CodeBlockComponent } from './code-block';

const component = `import { Component, Input } from '@angular/core';

/** Card of a student, with the name and the average grade. */
@Component({
  selector: 'app-student-card',
  templateUrl: './student-card.html',
})
export class StudentCardComponent {
  @Input() name = '';
  @Input() grades: number[] = [];

  get average(): number {
    const total = this.grades.reduce((sum, grade) => sum + grade, 0);
    return this.grades.length ? total / this.grades.length : 0;
  }
}
`;

const samples: { language: string; filename: string; code: string }[] = [
  {
    language: 'html',
    filename: 'student-card.html',
    code: `<article class="card" [class.card--top]="average >= 28">
  <h3>{{ name }}</h3>
  @if (grades.length) {
    <p>Average: {{ average | number: '1.0-1' }}</p>
  }
  <!-- The badge shows only for honors -->
  <ohmyui-badge variant="success">Honors</ohmyui-badge>
</article>`,
  },
  {
    language: 'css',
    filename: 'student-card.css',
    code: `.card {
  display: grid;
  gap: 8px;
  padding: var(--ohmyui-spacing-4);
  border-radius: 16px;
}

.card--top {
  border-color: #13673d !important;
}`,
  },
  {
    language: 'json',
    filename: 'student.json',
    code: `{
  "id": "S-104729",
  "name": "Giulia Rossi",
  "year": 2,
  "grades": [30, 28, 27.5],
  "erasmus": false,
  "advisor": null
}`,
  },
  {
    language: 'bash',
    filename: '',
    code: `# Install and start the documentation
pnpm add @ohmyopensource/ohmyui-angular --save
export PORT=4400
pnpm nx run ohmyui-angular:storybook --port "$PORT"`,
  },
  {
    language: 'python',
    filename: 'grades.py',
    code: `from statistics import mean

def average(grades: list[float]) -> float:
    """Average grade, 0 without grades."""
    return mean(grades) if grades else 0.0

print(f"Average: {average([30, 28, 27.5]):.1f}")`,
  },
  {
    language: 'java',
    filename: 'StudentController.java',
    code: `@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentService service;

    @GetMapping("/{id}")
    public Student find(@PathVariable String id) {
        return service.find(id).orElseThrow();
    }
}`,
  },
  {
    language: 'dart',
    filename: 'student.dart',
    code: `class Student {
  const Student({required this.name, this.grades = const []});

  final String name;
  final List<double> grades;

  double get average =>
      grades.isEmpty ? 0 : grades.reduce((a, b) => a + b) / grades.length;
}`,
  },
  {
    language: 'sql',
    filename: 'top-students.sql',
    code: `-- Students with an average of 28 or more
SELECT s.name, AVG(e.grade) AS average
FROM students s
JOIN exams e ON e.student_id = s.id
WHERE e.passed = TRUE
GROUP BY s.name
HAVING AVG(e.grade) >= 28
ORDER BY average DESC
LIMIT 10;`,
  },
  {
    language: 'yaml',
    filename: 'ci.yml',
    code: `name: CI
on:
  push:
    branches: [dev]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pnpm nx run-many -t lint test build # all projects`,
  },
];

const meta: Meta<CodeBlockComponent> = {
  title: 'Components/CodeBlock',
  component: CodeBlockComponent,
  argTypes: {
    copied: { action: 'copied' },
  },
  args: {
    code: component,
    language: 'ts',
    filename: 'student-card.ts',
    label: '',
    lineNumbers: false,
    startLine: 1,
    highlight: [],
    wrap: false,
    maxHeight: '',
    copyable: true,
    copied: fn(),
  },
  decorators: [
    componentWrapperDecorator(
      (story) => `<div style="max-width: 720px">${story}</div>`,
    ),
  ],
};
export default meta;
type Story = StoryObj<CodeBlockComponent>;

/* Playground */
export const Playground: Story = {};

/* Languages */
export const Languages: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'TypeScript, JavaScript, JSON, HTML, CSS, Bash, Python, Java, Dart, SQL and YAML have colors, also by their usual aliases (`ts`, `js`, `sh`, `py`, `yml`, `scss`…). The header shows the file, and the language next to it; without a file it shows the language.',
      },
    },
  },
  render: () => ({
    props: { samples },
    template: `
      <div style="display: grid; gap: 16px">
        @for (sample of samples; track sample.language) {
          <ohmyui-code-block [code]="sample.code" [language]="sample.language" [filename]="sample.filename" />
        }
      </div>
    `,
  }),
};

/* Lines */
export const LineNumbers: Story = {
  name: 'Lines / Numbers and highlights',
  parameters: {
    docs: {
      description: {
        story:
          '`lineNumbers` shows the numbers from `startLine`; they are not copied with the text nor read by screen readers. `highlight` lists the lines to highlight, with their shown numbers.',
      },
    },
  },
  args: { lineNumbers: true, startLine: 8, highlight: [13, 14, 15] },
};

export const Wrap: Story = {
  name: 'Lines / Wrapping',
  parameters: {
    docs: {
      description: {
        story:
          'Without `wrap` long lines scroll sideways; with it they wrap, and the line numbers stay at the first row of each line.',
      },
    },
  },
  args: {
    wrap: true,
    lineNumbers: true,
    language: 'bash',
    filename: '',
    code: `curl -X POST "https://api.example.com/v1/universities/unimol/students/S-104729/exams?include=grades,teachers&sort=-date" -H "Authorization: Bearer $TOKEN" -H "Accept: application/json"
echo "done"`,
  },
};

/* Height */
export const MaxHeight: Story = {
  name: 'Height / Maximum height',
  parameters: {
    docs: {
      description: {
        story:
          'With `maxHeight` the code scrolls; the block can then be reached with Tab, to scroll it with the keyboard, and it is a region named after the file.',
      },
    },
  },
  args: { maxHeight: '220px', lineNumbers: true },
};

/* Header */
export const WithoutHeader: Story = {
  name: 'Header / Without header',
  parameters: {
    docs: {
      description: {
        story:
          'Without a file, a language and `copyable` the block has no header.',
      },
    },
  },
  args: {
    language: '',
    filename: '',
    copyable: false,
    code: 'Plain text, without colors and without header.',
  },
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The copy button is named "Copy code" and says "Copied to the clipboard" after a copy. Line numbers are hidden from screen readers. When the code scrolls, the frame has `tabindex="0"` and `role="region"`, named by `label` or "Code: " and the file or the language. Highlights are visual only: say in the text around the block why some lines matter. The colors of the code have a contrast of at least 4.5:1 in both themes.',
      },
    },
  },
  args: { maxHeight: '220px' },
};
