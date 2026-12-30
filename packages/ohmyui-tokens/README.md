# OhMyUI! - Design tokens

Design tokens of OhMyUI!, the OhMyOpenSource! design system: CSS custom properties of the light and dark theme, and the fonts.

`@ohmyopensource/ohmyui-tokens` holds the values shared by every OhMyUI! library: colors, spacing, radii, typography, shadows, layers and motion, as CSS custom properties with the `--ohmyui-` prefix. The components of [`@ohmyopensource/ohmyui-angular`](https://www.npmjs.com/package/@ohmyopensource/ohmyui-angular) and [`@ohmyopensource/ohmyui-react`](https://www.npmjs.com/package/@ohmyopensource/ohmyui-react) read them, and any page can use them to match the look of OhMyOpenSource!.

Versions 0.x are development releases: tokens can be renamed from one minor version to the next. This package and the component libraries are released together, with the same version number. The changes of every version are listed in the [changelog](https://github.com/ohmyopensource/ohmyui/blob/main/CHANGELOG.md).

## Installation

```bash
npm install @ohmyopensource/ohmyui-tokens
```

Include the stylesheet once, in the global styles of the application:

```css
@import '@ohmyopensource/ohmyui-tokens/styles.css';
```

With Angular, the stylesheet can also go in the `styles` of `angular.json`: `"@ohmyopensource/ohmyui-tokens/styles.css"`.

## Stylesheets

| Import                                             | Contents                                                      |
| -------------------------------------------------- | ------------------------------------------------------------- |
| `@ohmyopensource/ohmyui-tokens/styles.css`         | The three stylesheets below                                   |
| `@ohmyopensource/ohmyui-tokens/css/variables.css`  | The custom properties of the light theme, on `:root`          |
| `@ohmyopensource/ohmyui-tokens/css/theme-dark.css` | Their dark values, under the `.dark-theme` class              |
| `@ohmyopensource/ohmyui-tokens/css/fonts.css`      | The font faces of Outfit (headings) and Quicksand (body text) |

Import the stylesheets on their own to leave one out, for example to load the fonts from elsewhere. Only these paths are exported: the other files of the package are internal.

## Tokens

| Group      | Examples                                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Palettes   | `--ohmyui-color-primary-50` to `--ohmyui-color-primary-900`, also `secondary`, `tertiary`, `success`, `warning`, `error`, `info`, `neutral`  |
| Roles      | `--ohmyui-color-primary-strong`, `--ohmyui-color-primary-on-strong`, `--ohmyui-color-primary-text`, `--ohmyui-color-primary-focus`           |
| Surfaces   | `--ohmyui-color-text-default`, `--ohmyui-color-text-subtle`, `--ohmyui-color-surface-default`, `--ohmyui-color-border-default`               |
| Spacing    | `--ohmyui-spacing-1` to `--ohmyui-spacing-32`, where `--ohmyui-spacing-n` is n times 4px                                                     |
| Radii      | `--ohmyui-radius-xs` to `--ohmyui-radius-xl`, `--ohmyui-radius-full`                                                                         |
| Typography | `--ohmyui-font-family-body`, `--ohmyui-font-family-heading`, `--ohmyui-font-size-md`, `--ohmyui-font-weight-bold`, `--ohmyui-typescale-h1-*` |
| Shadows    | `--ohmyui-shadow-sm`, `--ohmyui-shadow-md`, `--ohmyui-shadow-lg`                                                                             |
| Layers     | `--ohmyui-z-dropdown`, `--ohmyui-z-modal`, `--ohmyui-z-toast`, `--ohmyui-z-tooltip`                                                          |
| Controls   | `--ohmyui-control-height-xs` to `--ohmyui-control-height-lg`, `--ohmyui-icon-size-2xs` to `--ohmyui-icon-size-xl`                            |

```css
.panel {
  padding: var(--ohmyui-spacing-4);
  border-radius: var(--ohmyui-radius-md);
  background-color: var(--ohmyui-color-surface-default);
  color: var(--ohmyui-color-text-default);
  font-family: var(--ohmyui-font-family-body);
  box-shadow: var(--ohmyui-shadow-sm);
}
```

## Dark theme

The tokens take their dark values inside an element with the `dark-theme` class, usually the root element of the page:

```ts
document.documentElement.classList.toggle('dark-theme', dark);
```

## Customization

Redefine a token after the stylesheet, for example the steps of a palette: the tokens that refer to them, such as `--ohmyui-color-primary-light`, `-dark` and `-strong`, follow. The text, focus and shadow colors of a role, and the role colors of the dark theme under `.dark-theme`, have values of their own: redefine them too when a palette changes a lot.

```css
:root {
  --ohmyui-color-primary-500: #2563eb;
  --ohmyui-color-primary-700: #1d4ed8;
}
```

## Contributing

The source code is in the [ohmyui](https://github.com/ohmyopensource/ohmyui) repository, where the tokens are generated with Style Dictionary. Read the [OhMyOpenSource! guidelines](https://github.com/ohmyopensource/ohmyopensource-guidelines) and [CONTRIBUTING.md](https://github.com/ohmyopensource/ohmyui/blob/main/CONTRIBUTING.md), and report bugs in the [issues](https://github.com/ohmyopensource/ohmyui/issues).

## License

The tokens and the stylesheets are released under the [Mozilla Public License 2.0](https://github.com/ohmyopensource/ohmyui/blob/main/LICENSE). The fonts are distributed under the SIL Open Font License 1.1, whose texts are next to them in the package: [Outfit](https://github.com/ohmyopensource/ohmyui/blob/main/packages/ohmyui-tokens/src/fonts/Outfit-OFL.txt) and [Quicksand](https://github.com/ohmyopensource/ohmyui/blob/main/packages/ohmyui-tokens/src/fonts/Quicksand-OFL.txt).
