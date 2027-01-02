# Contributing to OhMyUI!

Thank you for your interest in contributing! OhMyUI! is an open source design system and every contribution helps make it better.

---

## Before you start

Read the [OhMyOpenSource! guidelines](https://github.com/ohmyopensource/ohmyopensource-guidelines) — they cover commit conventions, branching strategy, pull request standards and code review practices that apply to all our repositories.

The development setup and the steps to add a component are described below, in [Development](#development).

---

## How to contribute

### Reporting a bug

Open an issue using the **Bug report** template. Include the platform (Angular, React or Flutter), steps to reproduce, and what you expected to happen.

### Suggesting a new component

Open an issue using the **Feature request** template. Describe the component, which platforms it should target, and link any design references.

### Submitting a component or fix

1. Fork the repository
2. Create a branch from `dev`, named `feature/<name>`, `fix/<name>` or `docs/<name>`:
   ```bash
   git checkout dev
   git checkout -b feature/angular-switch
   ```
3. Make your change as described in [Development](#development)
4. Run the checks listed there: they must pass before you open the pull request
5. Open a pull request targeting `dev`

---

## Development

### Requirements

- Node.js 26
- pnpm 12 (the exact version is set in the `packageManager` field of `package.json`)
- Flutter 3.50, only to work on `packages/ohmyui_flutter` and `packages/ohmyui_widgetbook`
- Google Chrome, only for the accessibility check of Storybook (the `CHROME_PATH` variable sets another Chrome executable)
- npm, which comes with Node.js, and access to the npm registry, only for the package check

Install the dependencies from the repository root:

```bash
pnpm install
```

### Commands

| Command                                    | What it does                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------ |
| `pnpm nx storybook ohmyui-angular`         | Starts Storybook for the Angular components (it builds the tokens first)       |
| `pnpm nx storybook ohmyui-react`           | Starts Storybook for the React components (it builds tokens and styles first)  |
| `pnpm nx test ohmyui-react`                | Runs the unit tests of the React library                                       |
| `pnpm nx run ohmyui-react:styles`          | Converts the Angular styles into the stylesheet of the React library           |
| `pnpm nx test ohmyui-angular`              | Runs the unit tests of the Angular library                                     |
| `pnpm nx build ohmyui-angular`             | Builds the Angular library and checks every template in strict mode            |
| `pnpm nx build ohmyui-tokens`              | Generates the CSS tokens in `packages/ohmyui-tokens/build`                     |
| `pnpm nx run ohmyui-i18n:generate`         | Writes the translations into the JavaScript core and into the Flutter package  |
| `pnpm nx run ohmyui_flutter:generate`      | Writes the tokens, the colors, the icons and the fonts of the Flutter package  |
| `pnpm nx run ohmyui_flutter:check`         | Checks the formatting of the Flutter package, analyzes it and runs its tests   |
| `pnpm nx run ohmyui_widgetbook:check`      | Checks the formatting of the Widgetbook of the Flutter widgets and analyzes it |
| `pnpm nx format:check --all`               | Checks the formatting of every file with Prettier, as the CI does              |
| `pnpm nx run-many -t lint test build`      | Runs lint, tests and builds of every project, as the CI does                   |
| `pnpm nx typecheck ohmyui-react`           | Checks the types of the React stories and tests, which no other command reads  |
| `pnpm nx run ohmyui-angular:a11y`          | Builds Storybook and checks every story with axe, in the light and dark theme  |
| `pnpm nx run ohmyui-react:a11y`            | Builds the React Storybook and checks every story with axe, in both themes     |
| `pnpm nx run ohmyui-angular:package-check` | Packs the packages as npm would and builds a new Angular app with them         |
| `pnpm nx run ohmyui-react:package-check`   | Packs the token, core and React packages and builds a new Vite app with them   |

The Flutter package keeps its generated files in the repository, because pub.dev publishes them: after a change to the tokens, the translations or the version of `lucide-static`, run the two `generate` commands and commit what they write. `lint` reports the files that are not up to date.

Widgetbook is the Storybook of the Flutter widgets. To open it, run `flutter run -d chrome` in `packages/ohmyui_widgetbook`.

The package check compares the files of each package with the lists in `tools/package-check.mjs`: when a change adds or removes a file of a published package, update the list in the same pull request.

### Continuous integration

Every pull request runs these jobs, and they must pass before it is merged:

- **Web (lint, test, build)**: formatting, lint, the types of the React stories and tests, unit tests and builds of every project;
- **Storybook (build)** and **Accessibility**: both Storybooks are built, and every Angular and React story is checked with axe in the light and in the dark theme;
- **Package (pack, install, build)**: the packages are packed as npm would publish them; the Angular library is installed in a new Angular application and the React library in a new Vite application, each built with the lowest and the latest versions of the framework and of Lucide that the library accepts;
- **Flutter (analyze, test)**: formatting, analysis and tests of the Flutter package;
- **Widgetbook (analyze, build)**: formatting, analysis and web build of the Widgetbook.

### Adding an Angular component

1. Create the folder `packages/ohmyui-angular/src/lib/<component>/` with:
   - `<component>.ts`: a standalone component with `ChangeDetectionStrategy.OnPush` and the selector `ohmyui-<component>`;
   - `<component>.html` and `<component>.css`;
   - `<component>.stories.ts`: stories under `Components/<Name>`, with a `Playground` story first;
   - `<component>.spec.ts`: unit tests.

   Every file starts with the license header and the `@file` and `@description` block, as the existing files do.

   Code that does not depend on Angular, such as calculations, parsing and formatting, goes in `packages/ohmyui-core-js/src/lib/<component>/`, with its unit tests, and is exported from `packages/ohmyui-core-js/src/index.ts`: the React library uses it too. Its relative imports end with `.js`, and the component imports it from `@ohmyopensource/ohmyui-core-js`.

2. Style it only with the design tokens. For the dark theme use `:host-context(.dark-theme)`, never `prefers-color-scheme`.
3. Write no interface text in the component, not even an `aria-label`: add it to `packages/ohmyui-i18n/src/en.json` and `it.json`, under the name of the component, run `pnpm nx run ohmyui-i18n:generate` and read it from `OhmyuiI18n`.
4. Export the component and its public types from `packages/ohmyui-angular/src/index.ts`.
5. Run `pnpm nx format:check --all` and `pnpm nx run-many -t lint test build`. Storybook does not check templates strictly: only the library build catches template errors.
6. Run `pnpm nx run ohmyui-angular:a11y`: every story must pass axe in the light and in the dark theme. The Accessibility panel of Storybook shows the issues of the open story.
7. Describe the change for users of the library under `## [Unreleased]` in `CHANGELOG.md`.

### Adding a React component

The React library ports the components of the Angular library, one by one: a React component exists only after its Angular one.

1. Create the folder `packages/ohmyui-react/src/lib/<component>/`, with the name of the Angular folder, with:
   - `<component>.tsx`: a function component that renders the same HTML as the Angular template, inside the host element `ohmyui-<component>`, with the same classes and the same ARIA attributes, and starts with `'use client'` when it uses state, events or context;
   - `<component>.stories.tsx`: the stories of the Angular component, with the same titles, names and arguments;
   - `<component>.spec.tsx`: the unit tests of the Angular component, written with Testing Library.

   Every file starts with the license header and the `@file` and `@description` block. Relative imports end with `.js`, as in the JavaScript core.

2. Give the props the names of the Angular inputs and the callbacks the names of the Angular outputs with `on` in front: `clicked` becomes `onClicked`. Icons are `ReactNode` props, such as `<Plus />` from lucide-react. Fields have a controlled and an uncontrolled form (`value` and `defaultValue`), with `name` for the form data, and every component takes `ref`. In `src/lib/field/field.ts`, `useFieldValue` gives the value of a field in both forms and `useFormReset` brings an uncontrolled field back to its starting value when its form is reset; `mergeRefs` of `src/lib/utils/merge-refs.ts` passes the native element both to the component and to `ref`.
3. Write no CSS: `pnpm nx run ohmyui-react:styles` converts the stylesheet of the Angular component, where `:host` becomes the tag of the component; the stylesheet of a component without view encapsulation, such as Text, is copied as it is. A style that the React component needs goes in the Angular stylesheet.
4. Read the texts with `useOhmyuiI18n()`, and use the logic of the JavaScript core, from `@ohmyopensource/ohmyui-core-js`, instead of copying it. Logic that is still in the Angular component and does not depend on Angular moves to the core first.
5. Export the component and its public types from `packages/ohmyui-react/src/index.ts`. Every public name starts with `Ohmyui`, such as `OhmyuiButton` and `OhmyuiButtonProps`, a function with `ohmyui`, a hook with `useOhmyui` and a constant with `OHMYUI_`. A type of the JavaScript core is exported again with the prefix: `CalendarDate as OhmyuiCalendarDate`.
6. Run `pnpm nx format:check --all` and `pnpm nx run-many -t lint typecheck test build`, and compare the stories with the Angular ones in Storybook, in the light and in the dark theme.
7. Run `pnpm nx run ohmyui-react:a11y`: every story must pass axe in the light and in the dark theme.

### Adding a Flutter widget

The Flutter package ports the same components: the Angular one sets the look and the behavior.

1. Create `packages/ohmyui_flutter/lib/src/<component>/<component>.dart`, with a widget named `Ohmyui<Component>`, and its tests in `packages/ohmyui_flutter/test/<component>/<component>_test.dart`. Every file starts with the license header and the `@file` and `@description` lines, and every public member has a `///` comment.
2. Import only `package:flutter/widgets.dart` and the layers below it, never Material or Cupertino, and add no plugin: where a widget needs one, the application passes the widget or the function.
3. Give the parameters the names of the Angular inputs, and use the ones of Flutter where it has a habit: `onPressed`, `onChanged`, `child`, `semanticLabel`. Icons are widgets.
4. Read the colors and the fonts from `OhmyuiTheme.of(context)`, the measures from `OhmyuiTokens` and the texts from `OhmyuiI18n.of(context)`. `lib/src/utils/` has what the widgets share: `Pressable` for what can be pressed, `SurfacePainter` and `cssShadow` to paint as CSS does, `reducesMotionOf` for the users who reduce the motion. A field starts from `lib/src/field/`, with the box, the label and the messages, and a text field also from `TextEditor` in `lib/src/editing/`.
5. Follow the platform where the behavior is native, on Android and on iOS, with the same look on both. A control takes at least the touch area of the platform.
6. Test the widget with the accessibility guidelines of Flutter (`meetsGuideline`): the touch area on Android and iOS, the labels, and the contrast in the light and in the dark theme.
7. Export the widget from `packages/ohmyui_flutter/lib/ohmyui_flutter.dart` and add its use cases to `packages/ohmyui_widgetbook/lib/src/use_cases/`.
8. Run `pnpm nx run ohmyui_flutter:check` and `pnpm nx run ohmyui_widgetbook:check`.

---

## Key rules

- **Use design tokens** — never hardcode colors, spacing or typography. Use the `--ohmyui-*` custom properties in CSS, and `OhmyuiTokens` and `OhmyuiColors` in Dart.
- **Translate every text** — the texts of the components live in `packages/ohmyui-i18n/src`, in English and Italian.
- **One component per PR** — keep PRs focused and easy to review.
- **Add yourself to `AUTHORS`** — in your first PR, append a line `Name <email address>` to [AUTHORS](AUTHORS): the copyright notice of the source files refers to the people listed there.
- **Follow commit conventions** — see [commit conventions](https://github.com/ohmyopensource/ohmyopensource-guidelines/blob/main/git/commit-conventions.md).
- **Never push to `main` or `dev` directly** — always open a Pull Request.

---

## License

By contributing, you agree that your contributions will be licensed under the [Mozilla Public License 2.0](LICENSE).
