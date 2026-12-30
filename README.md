# OhMyUI!

Design system with design tokens and components for Angular, React and Flutter.

## What it is

OhMyUI! is the design system of OhMyOpenSource!. This repository is an Nx monorepo, managed with pnpm, that holds the source code of every package:

| Package                          | Folder                       | Contents                                                                                                                                                                           |
| -------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@ohmyopensource/ohmyui-tokens`  | `packages/ohmyui-tokens`     | Design tokens generated with Style Dictionary: CSS custom properties for the light and the dark theme, and the fonts; the Dart constants of the Flutter package come from them too |
| `ohmyui-i18n`                    | `packages/ohmyui-i18n`       | Texts of the components in English and Italian, the single source of the translations of every library; not published                                                              |
| `@ohmyopensource/ohmyui-core-js` | `packages/ohmyui-core-js`    | Logic and texts that the JavaScript libraries share, without a framework: dates, times, colors, QR codes, lists of options, placement of overlays and the translations             |
| `@ohmyopensource/ohmyui-angular` | `packages/ohmyui-angular`    | Angular components: actions, form fields, navigation, overlays, data display and chat                                                                                              |
| `@ohmyopensource/ohmyui-react`   | `packages/ohmyui-react`      | React components with the HTML and the styles of the Angular ones: [the list](packages/ohmyui-react/README.md#components)                                                          |
| `ohmyui_flutter`                 | `packages/ohmyui_flutter`    | Flutter widgets with the look of the Angular components, without Material or Cupertino: [the list](packages/ohmyui_flutter/README.md#widgets)                                      |
| `ohmyui_widgetbook`              | `packages/ohmyui_widgetbook` | Widgetbook of the Flutter widgets, with every variant and state; not published                                                                                                     |

The Angular, React and Flutter libraries, the JavaScript core and the tokens are released together, with one version number. Their READMEs explain how to install and use them: [Angular components](packages/ohmyui-angular/README.md), [React components](packages/ohmyui-react/README.md) and [Flutter widgets](packages/ohmyui_flutter/README.md), each with the list of what it has, [JavaScript core](packages/ohmyui-core-js/README.md), which the Angular and React libraries install, and [design tokens](packages/ohmyui-tokens/README.md).

No package is published to a registry yet. The user documentation is written in the [ohmyui-docs](https://github.com/ohmyopensource/ohmyui-docs) repository, and the changes of every version are listed in the [changelog](CHANGELOG.md).

## Getting started

Requirements: Node.js 26, pnpm 12 and, only for the Flutter package, Flutter 3.50.

```bash
pnpm install
pnpm nx storybook ohmyui-angular
```

The second command builds the tokens and starts Storybook with the Angular components.

## Running the checks

```bash
pnpm nx format:check --all
pnpm nx run-many -t lint typecheck test build
```

The first command checks the formatting of every file with Prettier, the second runs lint, type checks, unit tests and builds of every project, as the CI does. `pnpm nx run ohmyui_flutter:check` checks the formatting of the Flutter package, analyzes it and runs its tests. The other commands, such as the accessibility check of Storybook and the check of the packages as npm would publish them, are listed in [CONTRIBUTING.md](CONTRIBUTING.md).

## Contributing

Read the [OhMyOpenSource! guidelines](https://github.com/ohmyopensource/ohmyopensource-guidelines) and [CONTRIBUTING.md](CONTRIBUTING.md), which explains how to add a component.

## License

OhMyUI! is released under the [Mozilla Public License 2.0](LICENSE).

The bundled fonts are distributed under the SIL Open Font License 1.1: [Outfit](packages/ohmyui-tokens/src/fonts/Outfit-OFL.txt) and [Quicksand](packages/ohmyui-tokens/src/fonts/Quicksand-OFL.txt).
