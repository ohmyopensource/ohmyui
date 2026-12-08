# OhMyUI! - Angular

Angular components of OhMyUI!, the OhMyOpenSource! design system.

`@ohmyopensource/ohmyui-angular` provides more than 80 standalone components and directives, from buttons and form fields to data tables and chat, in the style of OhMyOpenSource!. The components read their colors, sizes and fonts from the design tokens of [`@ohmyopensource/ohmyui-tokens`](https://www.npmjs.com/package/@ohmyopensource/ohmyui-tokens), have a light and a dark theme, and speak English and Italian.

Versions 0.x are development releases: the public API can change from one minor version to the next. The changes of every version are listed in the [changelog](https://github.com/ohmyopensource/ohmyui/blob/main/CHANGELOG.md).

## Requirements

- Angular 22: `@angular/core`, `@angular/common`, `@angular/forms` and `@angular/router`.
- [`@lucide/angular`](https://www.npmjs.com/package/@lucide/angular) 1.68 or later, for the icons.
- `@ohmyopensource/ohmyui-tokens`, at the same version as this package.

The components run in the browsers supported by Angular 22.

## Installation

```bash
npm install @ohmyopensource/ohmyui-angular @ohmyopensource/ohmyui-tokens @lucide/angular
```

Include the stylesheet of the tokens once, in the global styles of the application (`src/styles.css`):

```css
@import '@ohmyopensource/ohmyui-tokens/styles.css';
```

It defines the custom properties that the components read, their values in the dark theme and the fonts. The components use the fonts of OhMyUI! on their own; to give the same look to the rest of the page:

```css
body {
  font-family: var(--ohmyui-font-family-body);
  color: var(--ohmyui-color-text-default);
  background-color: var(--ohmyui-color-surface-default);
}
```

## Usage

Every component is standalone: import it in the component that uses it.

```ts
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideSend } from '@lucide/angular';
import {
  ButtonComponent,
  InputComponent,
} from '@ohmyopensource/ohmyui-angular';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, ButtonComponent, InputComponent],
  template: `
    <ohmyui-input label="Email" type="email" [formControl]="email" />
    <ohmyui-button label="Send" [icon]="sendIcon" (clicked)="send()" />
  `,
})
export class ContactComponent {
  readonly email = new FormControl('');
  readonly sendIcon = LucideSend.icon;

  send(): void {
    // Send the message.
  }
}
```

- Icons are Lucide icons, passed as their data: `LucideSend.icon`.
- Form fields work with Angular forms (`formControl`, `formControlName`, `ngModel`) and with `[(value)]`.
- Outputs are named in the past tense: `clicked`, `selected`, `closed`.

## Dark theme

The dark theme applies to the components inside an element with the `dark-theme` class, usually the root element of the page:

```ts
document.documentElement.classList.toggle('dark-theme', dark);
```

The class is set by the application, so it can follow a setting of the user or the system preference (`matchMedia('(prefers-color-scheme: dark)')`).

## Languages

The texts of the components, including the labels read by screen readers, are in English by default. To use Italian, or to replace some texts, add the provider to the configuration of the application:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideOhmyuiI18n } from '@ohmyopensource/ohmyui-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideOhmyuiI18n({
      locale: 'it',
      messages: { it: { modal: { close: 'Chiudi la finestra' } } },
    }),
  ],
};
```

To change the language while the application runs, call `setLocale('en')` on the `OhmyuiI18n` service: every component on the page follows.

## Toasts

Place the container once, in the root template of the application, and show the toasts with `ToastService`:

```html
<ohmyui-toast-container />
```

```ts
inject(ToastService).success('Message sent');
```

`provideOhmyuiToast()` sets the default duration, the position and how many toasts each position shows.

## Customization

Colors, sizes and fonts are CSS custom properties with the `--ohmyui-` prefix. Redefine them after the stylesheet of the tokens, for example the steps of a palette:

```css
:root {
  --ohmyui-color-primary-500: #2563eb;
  --ohmyui-color-primary-700: #1d4ed8;
}
```

Every component also has its own custom properties, such as `--ohmyui-button-*`, for changes to that component only.

## Accessibility

The components follow the keyboard and screen reader patterns of the WAI-ARIA Authoring Practices, meet the color contrast of WCAG 2.2 AA in both themes and respect `prefers-reduced-motion`. Every example of the component catalog is checked with axe, in the light and in the dark theme.

## Components

- **Actions**: Button, CopyButton, Fab (floating action button), SpeedDial.
- **Forms**: Input (also textarea), NumberInput, Select, Combobox, TagInput, Checkbox, CheckboxGroup, RadioGroup, Switch, Slider, Rating, ToggleGroup, Otp, FileUpload, Calendar, DatePicker, TimePicker, DateTimePicker, ColorPicker, Filter.
- **Navigation**: Link, Email, Breadcrumb, Tabs, Pagination, Stepper, DropdownMenu and context menu, CommandPalette.
- **Overlays and feedback**: Modal, Popover, Tooltip, Toast, Alert, Progress, Spinner, Skeleton, EmptyState.
- **Data**: Table, DataTable, List, VirtualList, DescriptionList, TreeView, Timeline, Accordion, Card and its variants (Simple, Minimal, Stat, Status, Nav, Review, Team), Avatar, AvatarGroup, AvatarProfilePanel, Badge, Kbd, Text, Divider, CodeBlock, QrCode, Image, Embed, Carousel, Lightbox.
- **Chat**: ChatThread, ChatMessage, ChatComposer, ConversationItem, Reactions, TypingIndicator, RelativeTime.

## Contributing

The source code is in the [ohmyui](https://github.com/ohmyopensource/ohmyui) repository. Read the [OhMyOpenSource! guidelines](https://github.com/ohmyopensource/ohmyopensource-guidelines) and [CONTRIBUTING.md](https://github.com/ohmyopensource/ohmyui/blob/main/CONTRIBUTING.md), and report bugs in the [issues](https://github.com/ohmyopensource/ohmyui/issues).

## License

[Mozilla Public License 2.0](https://github.com/ohmyopensource/ohmyui/blob/main/LICENSE).
