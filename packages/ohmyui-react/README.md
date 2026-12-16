# OhMyUI! - React

`@ohmyopensource/ohmyui-react` holds the React components of [OhMyUI!](https://github.com/ohmyopensource/ohmyui), the OhMyOpenSource! design system. They are the components of the Angular library rewritten for React: each one renders the same HTML, with the same tag and the same classes, and uses the same styles, converted from the Angular stylesheets, so the two libraries look and behave the same.

> **In development.** The package is not published yet. It contains Button, Badge, Text, Email and Link; the other components follow, in the order of the Angular library.

## Requirements

- React 19
- `lucide-react` 1, for the icons
- `@ohmyopensource/ohmyui-tokens` of the same version

## Setup

Include the stylesheet of the tokens and the stylesheet of the components once, in the entry point of the application:

```ts
import '@ohmyopensource/ohmyui-tokens/styles.css';
import '@ohmyopensource/ohmyui-react/styles.css';
```

## Usage

```tsx
import { Send } from 'lucide-react';
import { Badge, Button } from '@ohmyopensource/ohmyui-react';

export function Contact() {
  return (
    <>
      <Badge label="New" variant="success" />
      <Button label="Send" icon={<Send />} onClicked={() => send()} />
    </>
  );
}
```

The props have the names of the Angular inputs, and the callbacks the names of the Angular outputs with `on` in front:

| Angular                                      | React                                         |
| -------------------------------------------- | --------------------------------------------- |
| Inputs: `label`, `variant`, `disabled`       | Props with the same names                     |
| Outputs: `clicked`, `removed`                | Callbacks: `onClicked`, `onRemoved`           |
| Icons as Lucide data: `LucideSend.icon`      | Icons as lucide-react elements: `<Send />`    |
| `provideOhmyuiI18n({ locale: 'it' })`        | `<OhmyuiI18nProvider locale="it">`            |
| Internal links open with the Angular Router  | Internal links open with OhmyuiRouterProvider |
| `<ohmyui-button>` with the classes of Button | The same element and the same classes         |
| `<h2 ohmyuiText variant="h2">`               | `<Text as="h2" variant="h2">`                 |

The components that use state, events or context are client components (`'use client'`), so they work in the App Router of Next.js too; Text uses none of them and renders on the server too.

## Languages

The texts of the components are in English. To use Italian, or to replace single texts, wrap the application in `OhmyuiI18nProvider`:

```tsx
import { OhmyuiI18nProvider } from '@ohmyopensource/ohmyui-react';

<OhmyuiI18nProvider
  locale="it"
  messages={{ it: { badge: { remove: 'Togli {label}' } } }}
>
  <App />
</OhmyuiI18nProvider>;
```

Changing `locale` updates every component inside the provider.

## Internal links

A Button with `mode="link-internal"` and a Link with `mode="internal"` render a link to a path of the application. To open these links with the router of the application, without loading the page again, wrap the application in `OhmyuiRouterProvider` with the navigate function of the router:

```tsx
import { useNavigate } from 'react-router';
import { OhmyuiRouterProvider } from '@ohmyopensource/ohmyui-react';

function Root() {
  const navigate = useNavigate();
  return (
    <OhmyuiRouterProvider navigate={navigate}>
      <App />
    </OhmyuiRouterProvider>
  );
}
```

With Next.js, pass `router.push` of `useRouter()`. A click with Ctrl, Cmd, Shift or Alt, or with a button other than the main one, is left to the browser, which opens the link in a new tab or window. Without a provider, internal links load the page as plain links do.

## Dark theme

The dark theme applies to the components inside an element with the `dark-theme` class, usually the root element of the page:

```ts
document.documentElement.classList.toggle('dark-theme', dark);
```

## Contributing

Each component lives in `src/lib/<component>/`, in a folder with the name of the Angular one, and has no stylesheet of its own: `pnpm nx run ohmyui-react:styles` converts the stylesheets of the Angular components into `build/styles.css`, and the build and Storybook run it first. Read [CONTRIBUTING.md](https://github.com/ohmyopensource/ohmyui/blob/main/CONTRIBUTING.md) before opening a pull request.

## License

[Mozilla Public License 2.0](https://github.com/ohmyopensource/ohmyui/blob/main/LICENSE).
