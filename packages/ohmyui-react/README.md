# OhMyUI! - React

`@ohmyopensource/ohmyui-react` holds the React components of [OhMyUI!](https://github.com/ohmyopensource/ohmyui), the OhMyOpenSource! design system. They are the components of the Angular library rewritten for React: each one renders the same HTML, with the same tag and the same classes, and uses the same styles, converted from the Angular stylesheets, so the two libraries look and behave the same.

Versions 0.x are development releases: the public API can change from one minor version to the next. The changes of every version are listed in the [changelog](https://github.com/ohmyopensource/ohmyui/blob/main/CHANGELOG.md).

## Requirements

- React 19
- `lucide-react` 1.68 or later, for the icons
- `@ohmyopensource/ohmyui-tokens` of the same version

## Installation

```bash
npm install @ohmyopensource/ohmyui-react @ohmyopensource/ohmyui-tokens lucide-react
```

Include the stylesheet of the tokens and the stylesheet of the components once, in the entry point of the application:

```ts
import '@ohmyopensource/ohmyui-tokens/styles.css';
import '@ohmyopensource/ohmyui-react/styles.css';
```

## Usage

```tsx
import { Send } from 'lucide-react';
import { OhmyuiBadge, OhmyuiButton } from '@ohmyopensource/ohmyui-react';

export function Contact() {
  return (
    <>
      <OhmyuiBadge label="New" variant="success" />
      <OhmyuiButton label="Send" icon={<Send />} onClicked={() => send()} />
    </>
  );
}
```

Every name that the package exports starts with `Ohmyui`: Button is `OhmyuiButton` and its props are `OhmyuiButtonProps`. Functions and constants do the same: `ohmyuiToast`, `useOhmyuiHotkeyKeys`, `OHMYUI_TOAST_POSITIONS`. Outside of the code, this document writes the names of the components without the prefix.

The props have the names of the Angular inputs, and the callbacks the names of the Angular outputs with `on` in front:

| Angular                                      | React                                               |
| -------------------------------------------- | --------------------------------------------------- |
| Inputs: `label`, `variant`, `disabled`       | Props with the same names                           |
| Outputs: `clicked`, `removed`                | Callbacks: `onClicked`, `onRemoved`                 |
| Icons as Lucide data: `LucideSend.icon`      | Icons as lucide-react elements: `<Send />`          |
| `provideOhmyuiI18n({ locale: 'it' })`        | `<OhmyuiI18nProvider locale="it">`                  |
| Internal links open with the Angular Router  | Internal links open with OhmyuiRouterProvider       |
| `<ohmyui-button>` with the classes of Button | The same element and the same classes               |
| `<h2 ohmyuiText variant="h2">`               | `<OhmyuiText as="h2" variant="h2">`                 |
| `[(checked)]` or `formControlName`           | `checked` and `onCheckedChange`, or `name`          |
| `formControlName` on an Input                | `value` and `onInputChange`, or `name`              |
| `[(value)]` of a RadioGroup                  | `value` and `onValueChange`, or `name`              |
| `[(visible)]` and `[footer]` of a Modal      | `visible` and `onVisibleChange`, and `footer`       |
| `contentTemplate` of an Accordion            | `content` of each item, a text or elements          |
| `*ohmyuiSkeleton="loading"`                  | `loading ? <OhmyuiSkeleton count={3} /> : content`  |
| `<span ohmyuiAlertActions>` in an Alert      | `actions` of the Alert                              |
| `[ohmyuiTooltip]="text"` on an element       | `<OhmyuiTooltip text={text}>` around the element    |
| `[ohmyuiPopoverTrigger]` on a button         | `trigger` of the Popover, with the button           |
| `[ohmyuiMenuTrigger]` on a button            | `trigger` of a DropdownMenu, with the button        |
| `[ohmyuiContextMenu]="menu"` on an area      | `<OhmyuiContextMenu items={items}>` around the area |
| `[ohmyuiCommandPaletteTrigger]` on a button  | `trigger` of the CommandPalette                     |
| `palette.hotkeyKeys` of a CommandPalette     | `useOhmyuiHotkeyKeys('mod+k')`                      |
| `<ohmyui-step>` in a Stepper                 | `steps` of the Stepper, with their `content`        |
| `<ohmyui-carousel-slide>` in a Carousel      | `slides` of the Carousel, with their content        |
| `box.open(2)` of a Lightbox                  | `visible`, with `index` or `defaultIndex`           |
| `ohmyuiTableCell="status"` in a Table        | `render` of the column, from value and row          |
| `ohmyuiTableEmptyActions` in a Table         | `emptyActions` of the Table, or of the List         |
| `[itemTemplate]` of a List or a Timeline     | `renderItem`, from the item and its index           |
| `ohmyuiVirtualItem` in a VirtualList         | `renderItem`, from the item and its index           |
| `list.scrollToIndex(100)` of a VirtualList   | `handle.current.scrollToIndex(100)`                 |
| `code.download('svg')` of a QrCode           | `handle.current.download('svg')`                    |
| `ohmyuiDescriptionValue` in DescriptionList  | `content` of the item, a text or elements           |
| `ohmyuiChatMessageActions` in a ChatMessage  | `actions` of the ChatMessage                        |
| `<ohmyui-reactions>` in a ChatMessage        | `reactions` of the ChatMessage                      |
| `[messageTemplate]` of a ChatThread          | `renderMessage`, from the message and place         |
| `[actionsTemplate]` of a ChatThread          | `renderActions`, from the message and place         |
| `<ohmyui-typing-indicator>` in a ChatThread  | `typing` of the ChatThread                          |
| `ohmyuiChatComposerActions` in ChatComposer  | `actions` of the ChatComposer                       |
| `inject(ToastService).success('Saved')`      | `ohmyuiToast.success('Saved')`                      |
| `provideOhmyuiToast({ duration: 5000 })`     | `<OhmyuiToastContainer duration={5000} />`          |

The components that use state, events or context are client components (`'use client'`), so they work in the App Router of Next.js too; the others, such as Text and CardSimple, render on the server too. On a server RelativeTime, ChatMessage and ConversationItem write only the instant of their time: its text, which depends on the time zone of the reader, comes in the browser, and so do the days of a ChatThread.

## Components

In the code each name starts with `Ohmyui`, as in `OhmyuiButton`.

- **Base**: Button, Fab, SpeedDial, CopyButton, Badge, Text, Email, Link, Divider, Kbd, Avatar, AvatarGroup, AvatarProfilePanel
- **Cards**: Card, CardSimple, CardMinimal, CardStat, CardStatus, CardNav, CardReview, CardTeam
- **Forms**: Checkbox, CheckboxGroup, RadioGroup, Switch, ToggleGroup, Rating, Input, NumberInput, Otp, Slider, Select, Combobox, TagInput, Calendar, DatePicker, TimePicker, DateTimePicker, ColorPicker, FileUpload, Filter
- **Navigation**: Tabs, Pagination, Breadcrumb, Stepper, DropdownMenu, ContextMenu, CommandPalette
- **Overlays and feedback**: Modal, Popover, Tooltip, Toast, Alert, Progress, Spinner, EmptyState, Skeleton, SkeletonCard, SkeletonListItem, SkeletonStat
- **Data**: Table, DataTable, List, VirtualList, DescriptionList, TreeView, Timeline, Accordion, CodeBlock, QrCode, Image, Lightbox, Carousel, Embed
- **Chat**: ChatThread, ChatMessage, ChatComposer, ConversationItem, Reactions, TypingIndicator, RelativeTime

## Forms

A field is controlled by the application or keeps its own value. To control it, pass the value and update it from the callback; to let the field keep its value, pass the starting value, or nothing. With `name` the value goes into the data of the form, so the field works in a `<form>` with an action as a native field does, and `ref` gives the native element.

```tsx
import { useState } from 'react';
import { OhmyuiCheckbox, OhmyuiInput } from '@ohmyopensource/ohmyui-react';

export function Signup({ save }: { save: (data: FormData) => void }) {
  const [terms, setTerms] = useState(false);
  return (
    <form action={save}>
      <OhmyuiInput label="Email" type="email" name="email" required />
      <OhmyuiCheckbox
        label="I accept the terms"
        checked={terms}
        onCheckedChange={setTerms}
      />
      <OhmyuiCheckbox
        label="Weekly newsletter"
        name="newsletter"
        value="yes"
        defaultChecked
      />
    </form>
  );
}
```

The reset of the form, which React also does after its action, brings a field that keeps its own value back to its starting value, and leaves a field controlled by the application as it is. A Select or a ToggleGroup with `multiple` and a TagInput take and pass an array, and send one entry for each value; a Slider with `range` takes and passes `[start, end]`, a Calendar or a DatePicker with `range` takes and passes `{ start, end }`, and they send `<name>-start` and `<name>-end`. A NumberInput sends its number with a point as the decimal separator, Calendar and DatePicker their days as `YYYY-MM-DD`, a TimePicker its time as `HH:mm` and a DateTimePicker both as `YYYY-MM-DDTHH:mm`, in every language; a ColorPicker sends its color in `format`. A FileUpload with `name` sends the chosen files. Tabs and Pagination follow the same model: `activeTab` with `onTabChange`, or `defaultActiveTab`; `currentPage` with `onPageChange` and `pageSize` with `onPageSizeChange`, or `defaultCurrentPage` and `defaultPageSize`. So do `sort` with `onSortChange` in a Table and `selection` with `onSelectionChange` in a Table or a List, or `defaultSort` and `defaultSelection`; `expanded` with `onExpandedChange` and `selected` with `onSelectedChange` in a TreeView, or `defaultExpanded` and `defaultSelected`; `index` with `onIndexChange` in a Carousel or a Lightbox, or `defaultIndex`; `value` with `onValueChange` in a ChatComposer, or `defaultValue`.

## Functions of a component

Most components only take props. The ones that also do something on request give their functions to `handleRef`, while `ref` gives their element: a VirtualList has `scrollToIndex` and `scrollToEnd`, a ChatThread has `scrollToMessage` and `scrollToEnd`, a QrCode has `download`, `copy`, `toBlob` and `toSvg`:

```tsx
import { useRef } from 'react';
import {
  OhmyuiButton,
  OhmyuiVirtualList,
  type OhmyuiVirtualListHandle,
} from '@ohmyopensource/ohmyui-react';

export function Messages({ messages }: { messages: Message[] }) {
  const handle = useRef<OhmyuiVirtualListHandle>(null);
  return (
    <>
      <OhmyuiVirtualList
        handleRef={handle}
        ariaLabel="Messages"
        items={messages}
        stickToEnd
        renderItem={(message) => <p>{message.text}</p>}
      />
      <OhmyuiButton
        label="Back to the end"
        onClicked={() => handle.current?.scrollToEnd('smooth')}
      />
    </>
  );
}
```

## Toasts

Place the container once, at the root of the application, and show the toasts with `ohmyuiToast`, from a component or from any other code that runs in the browser:

```tsx
import {
  OhmyuiToastContainer,
  ohmyuiToast,
} from '@ohmyopensource/ohmyui-react';

export function Root() {
  return (
    <>
      <App />
      <OhmyuiToastContainer position="bottom-right" />
    </>
  );
}

async function save(profile: Profile) {
  await saveProfile(profile);
  ohmyuiToast.success('Profile saved');
}
```

The props of the container set the default duration, the position and how many toasts each position shows.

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

A Button or a Card with `mode="link-internal"` and a Link with `mode="internal"` render a link to a path of the application. To open these links with the router of the application, without loading the page again, wrap the application in `OhmyuiRouterProvider` with the navigate function of the router:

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
