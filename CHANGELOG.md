# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Versions 0.x are development releases: the public API can change from one minor
version to the next. `@ohmyopensource/ohmyui-angular`,
`@ohmyopensource/ohmyui-react`, `ohmyui_flutter`,
`@ohmyopensource/ohmyui-core-js` and `@ohmyopensource/ohmyui-tokens` are
released together and share one version number.

## [Unreleased]

### Changed

- Every name that `@ohmyopensource/ohmyui-react` exports now starts with
  `Ohmyui`, as the tags of the Angular library and the Flutter widgets do, so
  that it does not clash with the names of the application, of other libraries
  or of the browser, such as `Image` and `Text`. `Button` is now
  `OhmyuiButton`, and its types follow: `OhmyuiButtonProps`,
  `OhmyuiButtonVariant`. `toast` is now `ohmyuiToast`, `useHotkeyKeys` is
  `useOhmyuiHotkeyKeys`, `TOAST_POSITIONS` is `OHMYUI_TOAST_POSITIONS` and
  `REACTION_OPTIONS` is `OHMYUI_REACTION_OPTIONS`. `OhmyuiToast` is now the
  type of a toast; the type of `ohmyuiToast` is `OhmyuiToastController`. Props,
  HTML, classes and styles do not change.
- `@ohmyopensource/ohmyui-angular` is built with `@angular/build:library`, the
  builder that takes the place of ng-packagr in Angular. The format of the
  package does not change.

### Fixed

- The text on a filled color, as in Button, Badge and the active tab of the
  `pill` style, has a contrast of at least 4.5:1 on both ends of the gradient,
  in Angular, React and Flutter: before, one corner was below it. In the light
  theme the text on `error` and `info` is darker; in the dark theme the light
  end of `primary`, `tertiary`, `success` and `warning` is.
- Tabs in Angular and React: the line under the active tab of the `line` and
  `underline` styles shows, and the active tab of the `card` style has no line
  below it, as it opens on its content; the number in the badge of the active
  tab keeps its contrast in the dark theme; vertical tabs keep the bottom
  border in the `pill` and `card` styles.
- Avatar in Angular and React: the presence dot has the same size in every
  page, also with a style reset that changes `box-sizing`.
- DatePicker, TimePicker, DateTimePicker, ColorPicker, Combobox, TagInput,
  Popover and AvatarProfilePanel in Angular and React close when Tab moves the
  focus from their last control out of the page, to the browser, and a typed
  value is read. They still stay open when the window loses the focus.
- VirtualList in Angular and React: a list that seems to fit with `itemSize`,
  but whose rows are higher once measured, starts at the top instead of the
  end.

## [0.5.0] - 2026-12-30

Fifth development release. No package is published to a registry yet. React and
Flutter join the release: both libraries are written again from the Angular
components, and have all of them. The logic and the texts that the JavaScript
libraries share move to a package of their own. The Angular library has no new
components: porting each of them brought to light the errors fixed below.

### Added

- `@ohmyopensource/ohmyui-core-js`: a new package with the logic and the
  texts that the JavaScript libraries share, without a framework (dates,
  times, colors, QR codes, code tokens, lists of options, placement of
  overlays, scroll lock, relative times, keyboard shortcuts and the
  translations). The Angular library depends on it, so it is installed with
  the library; the public API of the Angular library does not change.
- `@ohmyopensource/ohmyui-react`, now in the release: the React library starts
  again from the Angular components. Its components, listed in its README,
  render the same HTML as in Angular and use its styles, converted into one
  stylesheet; the fields are controlled by the application or keep their own
  value, and send it with their form through `name`;
  `OhmyuiI18nProvider` sets the language of the texts and
  `OhmyuiRouterProvider` opens internal links with the router of the
  application.
- `ohmyui_flutter`, now in the release: the Flutter package starts again, for
  Flutter 3.50 and without Material or Cupertino. It has the design tokens, the
  colors of the light and of the dark theme, the icons of Lucide, the fonts and
  the texts in English and Italian, all generated from the sources of the web
  libraries. `OhmyuiTheme` follows the theme of the device and changes the
  colors and the fonts; `OhmyuiI18n` sets the language and replaces the texts.
  Its widgets, listed in its README, have the look of the Angular components,
  follow the habits of Android and iOS and take at least their touch area.

### Fixed

- NumberInput checks a typed number in linear time: a long run of digits
  followed by a character that is not part of a number no longer slows the
  page down.
- Button as a link (`mode` `link-internal` or `link-external`) emits
  `clicked` once when Enter activates it, instead of twice, and Space opens
  the link, as it activates a button, without scrolling the page; a held Space
  opens it once. Before, Space only emitted `clicked`.
- Email writes the spaces of the subject and the body as `%20` and their line
  breaks as `%0D%0A`, as RFC 6068 asks: some mail clients showed the `+` used
  before instead of the spaces.
- Link with `mode` `internal` keeps the query string and the fragment of
  `href`, as Button and Breadcrumb do: before, `?` and `#` became part of the
  path.
- `TextVariant` includes `blockquote`, which Text already styled: a template
  with `variant="blockquote"` no longer fails the strict type check.
- Checkbox and CheckboxGroup with both a description and an error message
  link both to the field through `aria-describedby`: before, screen readers
  read only the description and skipped the error.
- The clear button of Input emits `inputChange` with an empty value and moves
  the focus back to the field, as in Select and Combobox: before, a listener
  of `inputChange` missed the change and the focus went to the page.
- Pagination goes to whole pages only: a page with decimals typed in the
  jump-to-page field goes to the whole page below it, instead of being
  emitted with `pageChange` as it was.
- Pagination no longer sets `aria-disabled` on its `<nav>`, a role that does
  not support it: when `disabled`, every control inside is disabled.
- The range summary and the page indicator of a disabled Pagination keep their
  contrast: only the controls fade, not the whole bar as before.
- Button and Card with `mode` `link-internal` keep the fragment of `href`:
  before, `#` became part of the path.
- Avatar no longer breaks the initials of a name that starts with an emoji or
  another character of two code units.
- Slider reaches a `max` on a decimal step, such as 0.3 with `step` 0.1, and
  keeps the decimals of `min`: before, it stopped one step earlier, or rounded
  its values to whole numbers.
- TagInput keeps its list closed when Escape clears a text without matching
  suggestions: before, the list opened again with all the suggestions.
- TimePicker, DateTimePicker and ColorPicker drop the typed text when Escape
  closes their dialog from the field, and leave the focus there: before, the
  text became the value when the focus went back to the button.
- List goes on to the next row that starts with a letter when the same letter
  is typed again, as the menus and Select do: before, only the first press
  moved the focus.
- The text and the time of a chosen or current row of List, and the labels of a
  selected row of Table shown as a card, keep their contrast on the tint of the
  row: before, many colors were below 4.5:1, above all in the dark theme.
- TreeView goes on to the next node that starts with a letter when the same
  letter is typed again, as List does.
- VirtualList keeps drawn the row with the focus also when the row holds rows
  of its own, such as the ones of a TreeView: before, the row left the page
  with the focus when it went out of view.
- The comments on the highlighted lines of CodeBlock keep their contrast on the
  tint of the line: before, it was below 4.5:1 in both themes.
- Carousel emits `indexChange` also when fewer positions remain, as when a wider
  page shows more slides: before, the position changed without the event.
- Alt with Left or Right goes back and forward in the history of the browser
  also from the row of a Carousel and from the emoji of Reactions, instead of
  moving the slides or the focus.
- Escape closes a Lightbox inside a Modal without closing the Modal, and Tab
  stays inside the Lightbox.
- Lightbox zooms with the keys and with two fingers only once the image has
  loaded, as with its buttons, and stays at the same image when the browser
  cancels a swipe.
- Tab goes back to the last item of Reactions that had the focus also when
  another reaction comes or goes before it, and a reaction that goes away
  moves the focus only when the focus was on it.
- RelativeTime and the chat components write no time for a number outside the
  range of dates, instead of failing.
- ChatThread keeps its place when older messages of the day in view load above:
  before, it went to the first of them. It also keeps it when an image above the
  view loads, and in a hidden tab.
- ChatThread opens at the new messages or at the end when its messages become
  the ones of another conversation, and a scroll to the end reaches it also when
  messages arrive on the way. A new message no longer emits `startReached` again
  near the start.
- The send button of ChatComposer gives the focus back to the field: before, the
  focus was lost, as the button turns off.
- The field of ChatComposer fits its text again when its width changes: before,
  the last lines were hidden until the next key.
- The cells of a spreadsheet pasted in ChatComposer are pasted as text, and not
  as the picture that comes with them.
- ChatComposer says "1 character left", and no longer "1 characters left".
- CommandPalette with a `hotkey` such as `/` leaves the character to the fields
  where the user writes, its own field included, and opens also with the
  keyboards that need Shift for it. A `hotkey` with a letter no longer answers
  to the letter that another keyboard has in its place.
- CommandPalette keeps the same command highlighted when its list changes, as
  when `recent` changes while it is open, and an open page follows the changes
  of its commands.
- CommandPalette emits `searchChange` also when it empties the field itself, on
  another page and when it closes: before, commands filtered elsewhere stayed
  filtered.
- Escape and Tab in a CommandPalette inside a Modal stay in the palette, the
  keys that compose a character no longer move or choose, and the back gesture
  of a phone goes back a page.
- CommandPalette says how many commands there are once they have loaded, and the
  description and the shortcut of the highlighted command keep their contrast on
  its tint.
- Badge, and Button as a link, have the size of their `size` also in a page
  without a CSS reset: before, their padding was added to it, and a link was
  taller than a button and wider than its container.
- The icons and the buttons of Input sit next to `prefix` and `suffix`, and on
  the side where the text of the page starts or ends: before, they covered
  them.

### Known issues

- Tabs in Angular and React: the line under the active tab of the `line` and
  `underline` variants does not show, and in the dark theme the number in the
  badge of the active tab has a low contrast in the `line` and `card` variants.
- When the dialog of DatePicker, TimePicker, DateTimePicker or ColorPicker is
  open in Angular and React and Tab moves the focus from its last control out of
  the page, the dialog stays open.

## [0.4.0] - 2026-12-08

Fourth development release. No package is published to a registry yet. The
Angular library adds thirty components: navigation (Breadcrumb, DropdownMenu,
ContextMenu, Stepper, FloatingActionButton, SpeedDial, CommandPalette), data
display (EmptyState, Timeline, QRCode, Table, DataTable, DescriptionList,
List, VirtualList, CopyButton, CodeBlock, TreeView, Carousel, Lightbox), chat
(RelativeTime, TypingIndicator, Reactions, ChatMessage, ChatThread,
ChatComposer, ConversationItem) and form fields (TimePicker, DateTimePicker,
ColorPicker). The packages are ready for npm: the Angular library requires the
token package of the same version, which exports one stylesheet with the
tokens, the dark theme and the fonts.

### Added

- Breadcrumb (`ohmyui-breadcrumb`): the path of pages that leads to the
  current one, in a navigation landmark with an ordered list. A page is a
  router link, with an optional query string and fragment, an external link
  or text, with an optional icon or only an icon, whose label stays for
  screen readers; the last page is the current one (`aria-current="page"`).
  Four separators (chevron, slash, dot, arrow), which point the other way in
  right-to-left pages; with `maxItems` the middle of a long path collapses
  into a button that shows it again. Three appearances (plain, soft with a
  tinted bar and an accent bar, pill with the current page in the gradient of
  the color), eight colors and four sizes; `clicked` emits the clicked page.
- DropdownMenu (`ohmyui-dropdown-menu`) and its trigger directive
  (`[ohmyuiMenuTrigger]`): a menu of actions that opens from a button, in the
  top layer of the page on the chosen side and alignment, moving to the other
  side when there is no room. Items with an icon and a shortcut, router or
  external links, checkbox and radio items whose state the menu keeps,
  groups with labels and separators, destructive and disabled items, and
  submenus that open beside their item, with the keyboard or after a pause
  under the pointer. It follows the WAI-ARIA menu button pattern: arrow keys,
  Home, End and typed letters move through the items, Escape gives the focus
  back to the button. Eight colors and four sizes; `selected` emits the
  chosen item and its new state.
- ContextMenu: the `[ohmyuiContextMenu]` directive opens a DropdownMenu as
  the context menu of an area, at the pointer with a right click, below the
  focused element with Shift+F10 or the Menu key, and at the finger with a
  long press on touch screens. A right click with Shift keeps the menu of the
  browser; Escape gives the focus back to the element that had it. Near the
  edges of the viewport the menu opens to the left of the pointer or above
  it. `[ohmyuiContextMenuData]` and `[ohmyuiMenuTriggerData]` give the menu a
  value, such as the row of a list, that `selected` returns in `context`;
  `openAt()` opens a DropdownMenu at a point of the viewport.
- Stepper (`ohmyui-stepper`) and its steps (`ohmyui-step`): a process split
  into steps, such as a wizard. The steps are an ordered list, each with a
  circle that shows its number or an icon, a check when it is completed and
  a cross when it has an error, its label, an optional description, the
  "Optional" text and an error message. The active step is marked as the
  current one (`aria-current="step"`); the others open from their header.
  The content of the active step shows below the list, or under the step in
  a vertical stepper, and ends with the buttons to go back, forward and
  finish; after a move made by the user, the focus goes to the new content.
  The content of a step stays, with the values of its forms, when the user
  moves to another one. A linear stepper opens a step only when the steps
  before it are completed, and emits `blocked` with the step that stops it.
  Labels beside or below the circles; a horizontal stepper without room for
  its labels shows only the circles, with the active step under them. Eight
  colors and four sizes; `previous()`, `next()`, `goTo()`, `finish()` and
  `reset()` serve buttons placed by the page.
- FloatingActionButton (`ohmyui-fab`): the main action of a page, as a
  round button with an icon or, with `extended`, a pill with the icon and the
  label, in the gradient of its color with a colored shadow, lifting on
  hover. The label is always the accessible name, hidden on screen when the
  button is round. In the flow of the page or, with `placement`, fixed to a
  corner of the viewport, away from the safe areas of the screen;
  `ariaExpanded`, `ariaControls` and `ariaHaspopup` describe a menu or a
  dialog that it opens. Eight colors and three sizes.
- SpeedDial (`ohmyui-speed-dial`): a floating action button that opens a
  few related actions, each with a round icon and a label, up, down or
  toward the start or the end of the line, one after the other. It follows
  the WAI-ARIA menu button pattern: Enter, Space or the arrow key that points
  away from the button open it on the first action, the arrow keys move
  along the actions and skip the disabled ones, Escape gives the focus back
  to the button; a click outside, Tab and the chosen action close it. The
  labels show beside the actions, toward the middle of the viewport, or on
  hover and focus. `[(expanded)]` and `selected`; eight colors and three
  sizes, in the flow of the page or fixed to a corner.
- EmptyState (`ohmyui-empty-state`): the message shown in place of an empty
  list, a table without rows or a search without results, with an icon in a
  colored tile, a title as a heading of `headingLevel`, a description,
  projected content and actions (`ohmyuiEmptyStateActions`), plain or inside
  a dashed border. Eight colors and three sizes.
- Timeline (`ohmyui-timeline`): events in order along a line, as an ordered
  list, each with a dot or an icon, a title, a date in a `time` element
  written in the language of the page, and a text or the content of
  `itemTemplate`. Events with a `status` show a process: done events fill
  their marker and the line after them, the event in progress is the current
  one (`aria-current="step"`) and pulses, the upcoming ones are outlined,
  and screen readers read the state. Vertical, with the events after the
  line or on both sides of it in turn (one side when narrow), or horizontal,
  scrolling with the keyboard when the events do not fit. Eight colors, also
  for a single event, and three sizes.
- QRCode (`ohmyui-qr-code`): a QR code generated by the component in SVG,
  without dependencies or network requests: the text as UTF-8 bytes,
  versions 1 to 40, error correction `L`, `M`, `Q` or `H`. The modules are
  dark on a light square in both themes; square, rounded or dotted modules,
  square, rounded or round finder patterns, and the dark tone of the color
  on the finder patterns or on the whole code (`colored`). A logo in the
  center (`logo`, `logoSize`) raises the error correction to `H` and the
  version until the logo fits. A frame like a card, a caption, and buttons
  to download the code as a PNG or an SVG and to copy it as an image
  (`downloadable`, `copyable`, `toSvg()`, `toBlob()`). Eight colors and
  three sizes.
- Table (`ohmyui-table`): a native table in a frame like a card. Sortable
  headers (`aria-sort`, `sortChange`, or `manualSort` to sort the rows
  elsewhere), rows selected with checkboxes (`selectable`, `selection`),
  cell templates (`ohmyuiTableCell`), rows that shimmer while `loading`, an
  empty state with projected actions (`ohmyuiTableEmptyActions`), stripes,
  headers that stay on top while the rows scroll (`maxHeight`) and rows as
  cards below `stackBelow` pixels of width. Eight colors and three
  densities.
- Pagination: `ariaLabel`, the name of the navigation, so that more
  paginations in a page have different names.
- DataTable (`ohmyui-data-table`): a table with a search over the columns,
  select and chip filters on the properties of the rows, and pages. It
  filters, sorts and splits the rows itself, emits each change
  (`filterChange`, `sortChange`, `pageChange`, `selectionChange`), says how
  many rows are left and shows "No results" when the filters leave none.
- DescriptionList (`ohmyui-description-list`) and its value template
  (`ohmyuiDescriptionValue`): pairs of a term and its value in a native
  description list, with the value beside its term, under it, or under it in
  up to six columns, where a pair can take more than one column. Beside
  their term, values go under it in a narrow space; a grid loses columns as
  its width shrinks. A value can be several values, the text of the pair or
  a template; a pair without a value shows a dash, read as "Not provided".
  Optional icon tiles, a title with a subtitle and actions, lines or stripes
  between the pairs, a frame like a card, eight colors and three sizes.
- List (`ohmyui-list`): rows with an avatar with its presence or an icon
  tile, a title, a text, a short text at the end and a badge, or a template.
  Rows are router or external links, buttons that emit `clicked`, or options
  of a listbox to choose one or more rows with the keyboard, as in the
  WAI-ARIA pattern; `current` marks the row of the page. Rows that shimmer
  while loading, an empty state with actions, lines between the rows or rows
  as cards, a frame like a card, eight colors and three sizes.
- VirtualList (`ohmyui-virtual-list`) and its row template
  (`ohmyuiVirtualItem`): a long list that draws only the rows in view, each
  measured as it is drawn, so rows can have different heights. The rows in
  view stay in place when rows above change height or are added, as older
  messages in a chat; with `stickToEnd` the list starts at the end and stays
  there as rows come. `startReached` and `endReached` say when to load more
  rows, `rangeChange` gives the rows in view, and `scrollToIndex()` and
  `scrollToEnd()` scroll to a row. Screen readers know the position of each
  row and the size of the list; the row with the focus stays drawn.
- CopyButton (`ohmyui-copy-button`): a button that copies a text to the
  clipboard and shows a check, and "Copied" when its text is visible, for a
  moment; a live region says that the text was copied, or that the copy
  failed. An icon button named "Copy" by default, or with its text; ghost,
  outline and filled looks, eight colors and four sizes. `copied` and
  `failed` say how it went; `copy()` copies from code.
- CodeBlock (`ohmyui-code-block`): a block of code with colors for
  TypeScript, JavaScript, JSON, HTML, CSS, Bash, Python, Java, Dart, SQL and
  YAML, with no dependencies. A header with the file name or the language
  and a CopyButton that copies the code without its last line break.
  Optional line numbers, not copied nor read by screen readers, highlighted
  lines, wrapping and a maximum height; when the code scrolls the block can
  be reached with Tab and is a named region.
- TreeView (`ohmyui-tree-view`): a tree of nodes with icons, an icon for
  open folders and a short text, guides between the levels and the
  keyboard of the WAI-ARIA tree pattern: arrows, Home, End, `*` and the
  first letters. Nodes open with their arrow, a click or the keys
  (`expanded`, `expandedChange`); one node can be chosen, or more with
  checkboxes that check the children and show a mixed state on their
  parents (`selected`, `selectedChange`). A click and Enter emit
  `activated`; a node with `hasChildren` emits `loadChildren` when opened
  and shows a spinner until its children arrive. Disabled nodes, an empty
  text, eight colors and three sizes.
- Carousel (`ohmyui-carousel`) and its slides (`ohmyui-carousel-slide`):
  slides in a row that scrolls and snaps, so it can be swiped, with arrows
  over the slides or under them, dots and the arrow keys on the row. One or
  more slides in view (`perView`), a peek of the next one, a start position
  (`index`, `indexChange`) and looping. With `autoplay` the slides change
  by themselves; the rotation pauses under the mouse, stops when the focus
  enters the carousel or with less motion, and a button starts and stops
  it. Named carousel and slides ("2 of 5") as in the WAI-ARIA carousel
  pattern, a live region after each move and eight colors.
- Lightbox (`ohmyui-lightbox`): images over the whole page in a native
  modal dialog, opened with `open(index)` or `visible`, that keeps the
  focus, closes with Escape, its button or a click beside the image, and
  gives the focus back. Arrows, Left and Right, swipes and thumbnails
  change image, with captions, looping and the next images loaded ahead.
  Zoom with buttons, `+` and `-`, a double click or tap, Ctrl and the wheel
  or two fingers, then drag the image. A spinner while an image loads, a
  message when it is missing, and a live region that says each image.
- RelativeTime (`ohmyui-relative-time`): the time passed since an instant,
  or left until it, written by `Intl.RelativeTimeFormat` in the language of
  the page ("now", "5 minutes ago", "in 2 days") in three lengths. It
  updates itself with one clock shared by the page, which ticks only while
  a time is shown; after a number of days (`threshold`, 30 by default) it
  writes the date instead. A `time` element with the instant in ISO 8601
  and the full date and time as its title.
- TypingIndicator (`ohmyui-typing-indicator`): three dots that rise in turn
  while someone writes, in a bubble shaped like an incoming message or
  alone, with a text that names who is writing ("Luca and Anna are
  typing", "3 people are typing"). A live region that stays in the page
  when nobody writes, so screen readers say the text each time someone
  starts; the text can be visible or only read. With less motion the dots
  fade without moving. Eight colors and three sizes.
- Reactions (`ohmyui-reactions`): the emoji reactions to a message or a
  post, each a toggle button with its count, written short when large,
  and a tooltip that says who reacted; the reactions of the current user
  are tinted with the color. The last button opens a popover with the emoji
  of `options`. A toolbar with one Tab stop, moved by the arrows, Home and
  End, that keeps the focus when a reaction goes away. The component does
  not change the reactions: `toggled` says which emoji the user added or
  removed. Read-only reactions, eight colors and three sizes.
- ChatMessage (`ohmyui-chat-message`): a message of a conversation in a
  bubble, incoming on the start side with the avatar and the name of the
  author, or outgoing on the end side in the gradient of the color.
  Messages of the same author in a row share the name and the avatar and
  their bubbles join. The bubble holds a quoted reply, which can emit
  `replyClicked`, previews of the images and the other files with their
  icon and size, as links or buttons (`attachmentClicked`), the text with
  its line breaks and any projected content, and the time with "edited"
  and the state of delivery (sending, sent, delivered, read), read by
  screen readers as words. A failed message says so with a button that
  emits `retried`; a deleted one keeps only a note. Reactions go under the
  bubble and actions beside it, shown on hover and focus. Highlighted
  messages, eight colors and three sizes.
- ChatThread (`ohmyui-chat-thread`): the messages of a conversation as
  ChatMessages in a log (`role="log"`), from data. It groups the messages
  of the same author close in time, separates the days ("Today",
  "Yesterday", the weekday or the date) and the first message not read
  (`unreadFrom`), where it opens. At the end it follows the new messages,
  and always goes to the end after a message of the user; higher up it
  keeps its place, also when older messages are added above, and a round
  button goes back to the end with the number of messages arrived since.
  Near the start it emits `startReached` and shows a spinner while
  `loading`. A click on a quote goes to the quoted message and highlights
  it; reactions, attachments and retries are emitted with their message.
  Templates for the actions beside the bubbles and for the whole message,
  a place for a TypingIndicator, an empty thread and eight colors.
- ChatComposer (`ohmyui-chat-composer`): the field where a message is
  written, a `textarea` that grows with the text up to `maxRows` lines.
  Enter sends and Shift+Enter adds a line, or with `sendOnEnter` set to
  false Ctrl+Enter or Cmd+Enter sends, without breaking the input methods
  of other alphabets; the keys are described to screen readers. A button,
  a paste or a drop of files emit `filesAdded`, and `attachments` shows
  them with the progress or the error of their upload, with a button to
  remove each. A bar shows the message the user replies to or the edit in
  progress, closed by Escape or its button (`cancelled`). Near
  `maxLength` a count shows the characters left, and past it the message
  cannot be sent. `sent` gives the text and the attachments and empties
  the field; `typingChange` says when the user starts and stops writing.
  Projected actions, `[(value)]` and Angular forms, eight colors and three
  sizes.
- ConversationItem (`ohmyui-conversation-item`): a conversation in a list
  of chats, as a button, a router link or a plain link, with the avatar and
  its presence, the name and the time of the last message, shorter as it
  gets older (the hour today, "Yesterday", the weekday, then the date).
  Under them the last message, introduced by its author or "You", or who
  is writing, the muted icon and the count of the unread messages, which
  makes the name bold. The open conversation is tinted and marked with
  `aria-current`; screen readers read the row as one text. Eight colors
  and three sizes.
- TimePicker (`ohmyui-time-picker`): a text field for a time of the day
  with a button that opens a dialog with a column for the hours, the
  minutes, the seconds (`showSeconds`) and AM or PM, each a listbox whose
  chosen option scrolls to the top. The arrows choose at once, Left and
  Right move between the columns, typed digits find an option, Enter or
  Done closes the dialog and Escape closes it and gives back the time it
  had. The time can be typed (`2:30 pm`, `14:30`, `1430`) and is rounded to
  `minuteStep` and `secondStep`; `min` and `max` disable the times outside
  them. The hour cycle follows the language, 12 hours in English and 24 in
  Italian, or `hourCycle`; the value is `HH:mm` or `HH:mm:ss`. A Now button,
  `defaultTime`, a label, messages and a clear button, seven colors, three
  appearances and five sizes; it works with Angular forms.
- DateTimePicker (`ohmyui-date-time-picker`): a text field for a day and a
  time with a button that opens a dialog with a Calendar and, beside it,
  the columns of TimePicker, one above the other on narrow screens.
  Choosing a day or a time changes the value and keeps the dialog open;
  Enter in the columns or Done closes it and Escape gives back the value it
  had. A day chosen first takes `defaultTime` or the current time. The day
  and the time can be typed in the format of the language
  (`12/07/2026, 2:30 PM`, `07/12/2026, 14:30`), and a day alone keeps the
  chosen time. `min` and `max` limit the days and, on their days, the
  times; `isDateDisabled`, the steps and the hour cycle work as in
  DatePicker and TimePicker. The value is a day and a time without a time
  zone, as `YYYY-MM-DDTHH:mm` or `YYYY-MM-DDTHH:mm:ss`. A Now button, a
  label, messages and a clear button, seven colors, three appearances and
  five sizes; it works with Angular forms.
- ColorPicker (`ohmyui-color-picker`): a text field for a color, with a
  swatch of it, and a button that opens a dialog with the color area, a
  slider described as a 2D slider where the pointer or the arrows change
  the saturation and the brightness, the hue slider and, with `alpha`, the
  opacity slider over a checkerboard. Where the browser has an eye dropper
  a button picks a color from the screen, and `swatches` adds suggested
  colors, with names, in a listbox. Every change sets the value at once;
  Enter closes the dialog and Escape gives back the color it had. The
  field reads hex, `rgb()` and `hsl()` colors, and `format` writes the
  value as `#3b82f6`, `rgb(59, 130, 246)` or `hsl(217, 91%, 60%)`, with the
  opacity when it is below 100%. A label, messages and a clear button,
  seven colors, three appearances and five sizes; it works with Angular
  forms.
- CommandPalette (`ohmyui-command-palette`): a search dialog for the
  commands of an application, opened with Ctrl+K, or Cmd+K on Apple
  devices (`hotkey`), or by a button with `[ohmyuiCommandPaletteTrigger]`,
  which gets `aria-haspopup`, `aria-expanded` and `aria-keyshortcuts`. The
  field filters the commands as the user types, ignoring case and accents,
  orders them by how well they match and shows the match in bold; the
  commands keep their groups and show their icon, description and
  shortcut, and `keywords` find them by other words. Without text the
  `recent` commands come first. The arrows move through the commands,
  skipping the disabled ones, Enter chooses one and Escape closes the
  palette. A command with `children` opens a page of more commands, also
  found from the first page with the page before their name; Escape,
  Backspace in the empty field or the button of the page go back. The
  palette emits the chosen command and its path with `selected` and the
  application runs it; `filter="none"`, `searchChange` and `loading` let
  the application filter the commands itself. It is a native modal dialog
  with a combobox field, a live region with the number of results and the
  keys shown at the bottom; eight colors and three sizes.
- `@ohmyopensource/ohmyui-tokens/styles.css`: one stylesheet that loads the
  custom properties of the light theme, their dark values under the
  `.dark-theme` class and the fonts. The three stylesheets that it loads are
  also available on their own, for an application that leaves out some of
  them, such as the fonts: `css/variables.css`, `css/theme-dark.css` and
  `css/fonts.css`.

### Changed

- `@ohmyopensource/ohmyui-angular` declares `@ohmyopensource/ohmyui-tokens`
  as a peer dependency with the same version: the application installs both
  and includes the stylesheet of the tokens, whose custom properties the
  components read.
- The token package exports only its stylesheets: a path inside the package,
  such as `@ohmyopensource/ohmyui-tokens/build/css/variables.css`, can no
  longer be imported; use `@ohmyopensource/ohmyui-tokens/styles.css` or
  `@ohmyopensource/ohmyui-tokens/css/variables.css`. The package contains only
  the stylesheets and the fonts, without the token sources, the build
  configuration and the Dart output.
- The fonts load only in WOFF2, which every browser supported by Angular
  reads: the TrueType files are no longer in the package, and the build of an
  application no longer copies them.
- Breadcrumb splits the `href` of its pages with a router helper shared with
  DropdownMenu. Nothing changes in its behavior.
- Modal stops the scroll of the page with a lock shared with Lightbox, so
  the page scrolls again only when the last of them closes.
- FileUpload picks the icon of a file type with a helper shared with
  ChatMessage. Nothing changes in its behavior.

### Fixed

- An application no longer bundles the default icons of Alert, CardStatus,
  ChatMessage, FileUpload and Toast when it does not use these components.
- Popover is placed by its layout size. It was measured while its enter
  animation scaled it down, so it opened a few pixels off: off center, closer
  to its trigger above it and over the edge of the trigger on its left.
- Popover and DatePicker follow the reading direction of the page: above or
  below their trigger, `start` aligns them with its right edge in a
  right-to-left page. Near the edge of the viewport they align with the other
  end of their trigger when only that end keeps them inside, instead of
  sliding along it.

### Known issues

- The Dart output of the tokens, `build/dart/tokens.dart`, is not usable yet:
  the dimensions in pixels are multiplied by 16, the values in `em` are
  converted as if they were in `rem`, and the font families and shadows are not
  valid Dart. It is not part of the npm package of the tokens.
- The React and Flutter packages have only Button and Badge, and are not part
  of the release. The Flutter tokens are written by hand with an earlier
  palette, not generated from the token sources.
- When the dialog of DatePicker, TimePicker, DateTimePicker or ColorPicker is
  open and Tab moves the focus from its last control out of the page, the
  dialog stays open.

## [0.3.0] - 2026-12-04

Third development release. No package is published to a registry yet. The
Angular library adds eighteen components: basic elements (Divider, Spinner,
Progress, Alert, Kbd, AvatarGroup), panels in the top layer of the page
(Popover, Tooltip) and form fields (Slider, NumberInput, Combobox, TagInput,
Calendar, DatePicker, Otp, FileUpload, Rating, ToggleGroup). It requires
`@lucide/angular` 1.68 or later.

### Added

- Divider (`ohmyui-divider`): a horizontal or vertical line that separates
  content, in the eight colors, solid, dashed or dotted, from 1 to 8 pixels
  thick, with the space around it and an optional label at the start, in the
  middle or at the end. Screen readers announce it as a separator named by its
  label; a `decorative` divider is hidden from them.
- Spinner (`ohmyui-spinner`): a spinning ring that shows that something is
  loading, in the eight colors or in the color of the text around it
  (`current`), in five sizes from 12 to 48 pixels, with an optional label at
  the end or at the bottom. It is a status for screen readers, which read the
  label or a loading message in English or Italian; a `decorative` spinner is
  hidden from them. With reduced motion the ring turns more slowly.
- Progress (`ohmyui-progress`): a bar or a circle that shows how much of a
  task is done, in the eight colors and four sizes, with an optional label and
  percentage. A null value shows a task of unknown length with a moving
  indicator. Screen readers read it as a progress bar named by its label, with
  its value or a custom `valueText`.
- Alert (`ohmyui-alert`): a message inside the page, in the eight colors and
  three appearances (soft, outline, filled), with an accent bar, an icon tile,
  an optional title, content, actions and a dismiss button with
  `[(visible)]`. Screen readers announce errors and warnings at once and the
  other variants when they are idle, after the kind of message in English or
  Italian.
- Kbd (`ohmyui-kbd`): keyboard keys drawn as key caps, one key from the
  content or a combination from `keys` with a separator, in the eight colors
  and four sizes. The keys are `kbd` elements, as HTML defines keyboard input.
- AvatarGroup (`ohmyui-avatar-group`): overlapping avatars with a ring of the
  surface color, up to `max`, and a "+N" counter for the others, in the six
  sizes and three shapes of Avatar. Screen readers read it as a list, with the
  counter as "N more" in English or Italian.
- Popover (`ohmyui-popover` with the `ohmyuiPopoverTrigger` directive): a
  panel that opens next to its trigger in the top layer of the page, on any
  side and alignment, in three sizes, with an optional title, projected
  content and a close button. It moves to the opposite side when there is no
  room. It is a non-modal dialog for screen readers: the focus moves into it
  when it opens, and Escape, the close button, a click outside or the focus
  leaving it close it.
- Tooltip (`ohmyuiTooltip` directive): a short text next to an element on
  mouse hover and keyboard focus, on any side, in the eight colors, with
  show and hide delays. Screen readers read it as the description of the
  element; Escape hides it.
- Slider (`ohmyui-slider`): a value picked along a track, or a range with two
  thumbs, in the eight colors and four sizes, with a label, the current value,
  marks with optional texts, a hint and error or success messages. Each thumb
  is a native range input, so the keyboard and screen readers work natively;
  the thumbs of a range are named "Minimum" and "Maximum" in English or
  Italian, and `formatValue` gives the text they read. It works with Angular
  forms and `[(value)]`.
- NumberInput (`ohmyui-number-input`): a number field with buttons that
  decrease and increase the value, on the sides or at the end, with limits, a
  step, a precision, a prefix and a suffix, in seven colors, three appearances
  and five sizes. It follows the spin button pattern (arrows, Page Up, Page
  Down, Home, End), repeats while a button is held, reads `.` or `,` as the
  decimal separator and shows the separator of the current language. It works
  with Angular forms and `[(value)]`.
- Combobox (`ohmyui-combobox`): a text field that filters a list of options
  while the user types, with groups, a second line on the options, the typed
  text in bold, free text with `allowCustom`, a clear button and a loading
  state, in seven colors, three appearances and five sizes. It follows the
  editable combobox pattern with list autocomplete: the first match is
  highlighted, Enter chooses it, Escape closes the list and gives back the
  chosen option, and a typed label chooses its option when the field loses
  the focus. `searchChange` emits the typed text after a pause, for options
  that come from a server, and `minLength` keeps the list closed until enough
  letters are typed. The list opens in the top layer of the page, above the
  field when it does not fit below. It works with Angular forms and
  `[(value)]`.
- TagInput (`ohmyui-tag-input`): a field that turns the typed text into tags
  on Enter, a separator or a paste of a list, with a limit and its counter,
  suggestions in a list, only suggestions with `allowCustom` set to false and
  a clear button, in seven colors, three appearances and five sizes.
  Backspace in the empty field removes the last tag; Arrow Left moves to the
  remove buttons of the tags, where the arrows, Home, End, Backspace and
  Delete work. Screen readers hear the tags that are added and removed, a
  repeated tag and the limit, in English or Italian. It works with Angular
  forms and `[(value)]`.
- Calendar (`ohmyui-calendar`): the grid of a month to choose a day, or a
  range of days with `range`, with views of the months and the years, `min`
  and `max`, an `isDateDisabled` function, ISO week numbers and the first day
  of the week of the current language, in seven colors and three sizes, with
  an optional border. It follows the grid of the WAI-ARIA date picker: one
  day is in the Tab order, the arrows move by day and by week, Home and End
  to the ends of the week, Page Up and Page Down by month and with Shift by
  year. Names of months and days and the labels are in English or Italian.
  The value is a `YYYY-MM-DD` text, or `{ start, end }` with `range`; it
  works with Angular forms and `[(value)]`, and `monthChange` emits the month
  shown.
- DatePicker (`ohmyui-date-picker`): a text field for a date, or a range of
  dates with `range`, with a button that opens a Calendar in a dialog below
  the field, in the top layer of the page, with a label, messages and a clear
  button, in seven colors, three appearances and five sizes. The date can be
  typed in the format of the current language, `mm/dd/yyyy` in English and
  `dd/mm/yyyy` in Italian; a text that is not a date that can be chosen gives
  way to the chosen date. It follows the date picker dialog pattern: the
  button, or Alt + Arrow Down in the field, opens the dialog with the focus
  on the chosen day, choosing a day or Escape closes it and gives the focus
  back, and the button names the chosen date. `min`, `max` and
  `isDateDisabled` apply to the calendar and to the typed dates. It works
  with Angular forms and `[(value)]`.
- Otp (`ohmyui-otp`): a field for a one-time code, one box per character,
  6 characters long by default (`length`), digits only or letters and digits,
  with groups divided by a dash (`groupSize`), hidden characters (`masked`),
  a label, messages, seven colors, three appearances and five sizes. The
  code lives in one native input over the boxes: screen readers read one
  text field described by the length of the code, phones suggest the code
  of a text message (`autocomplete="one-time-code"`), and pasting a code
  fills every box. The arrows, Home and End move between the boxes, a typed
  character replaces the one in the box with the focus, and Backspace
  clears the box and goes back. `completed` emits the full code. It works
  with Angular forms and `[(value)]`.
- FileUpload (`ohmyui-file-upload`): an area to drop files with a button
  that opens the file picker, and the list of the chosen files with an icon
  of their type, their size, a remove button and the state of their upload:
  chosen, uploading with a progress bar, uploaded, or failed with a message.
  It checks the type (`accept`), the size (`maxSize`) and the number
  (`maxFiles`) of the files, says why a file was not added and emits it with
  `rejected`. Without `multiple` a new file replaces the chosen one. The
  component does not upload: the page uploads the files that `added` emits
  and sets `status`, `progress` and `error` on the items of `value`. Screen
  readers hear the files added and removed, and the focus moves to the next
  remove button after a removal. Seven colors and three sizes, with a label
  and messages; it works with Angular forms and `[(value)]`.
- Rating (`ohmyui-rating`): a rating with stars, or another Lucide icon
  (`icon`), 5 by default (`max`), with half values (`allowHalf`), the value
  as a number (`showValue`) and a text for each value (`labels`, such as
  "Poor" to "Excellent"). The icons fill under the pointer before the click,
  and a click on the chosen value, or Space, clears it (`clearable`). Each
  value is a native radio button: Tab and the arrow keys work as in a radio
  group, screen readers read "3 stars" with the text of the value, and the
  form submits it. With `readonly` the rating is an image with any fraction
  of an icon, for an average ("Rated 4.3 out of 5"). Eight colors and five
  sizes, with a label and messages; it works with Angular forms and
  `[(value)]`.
- ToggleGroup (`ohmyui-toggle-group`): a row of toggle buttons joined
  together, as a segmented control, with text, icons or icons only
  (`iconOnly`, the text stays for screen readers). Without `multiple` one
  option is chosen, as in a radio group; with `multiple` each option is on
  or off and the value is the list of the chosen values. Each option is a
  native radio button or checkbox, so Tab, the arrow keys and Space work
  natively. The options sit on a track (`filled`), inside a border
  (`outline`) or apart (`ghost`), and the chosen ones take the gradient of
  the color, as the pill tabs. Eight colors and four sizes, the full width
  of the container (`fullWidth`), disabled options, a label and messages; it
  works with Angular forms and `[(value)]`.

### Changed

- The Angular library requires `@lucide/angular` 1.68 or later (its peer
  dependency is `^1.68.0`, was `^1.16.0`): the components use the current
  names of the Lucide icons, such as `LucideCircleExclamationPoint` and
  `LucideTriangleExclamationPoint`, in place of the deprecated
  `LucideCircleAlert` and `LucideTriangleAlert`. The icons look the same.
- Select opens its list in the top layer of the page, like Combobox and
  TagInput: as wide as the field, above it when it does not fit below, and no
  longer cut by a dialog or a scrolling container. The search shows the typed
  text in bold, and options take a `description`, shown as a second line. The
  list takes its colors from the shared list of options, so the
  `--ohmyui-select-panel-*` and `--ohmyui-select-option-*` custom properties
  and the `placement` signal are removed.

### Fixed

- Text fields keep the caret where the user types: a character typed in the
  middle of the text no longer sends the next one to the end of the field.
  This applies to Input, NumberInput, Combobox, TagInput, DatePicker and the
  search fields of Select and Filter.
- The textarea of Input shows a value set after the user typed in it, such
  as the empty value of a form reset.

### Known issues

- `@ohmyopensource/ohmyui-angular` does not declare its dependency on
  `@ohmyopensource/ohmyui-tokens`, whose stylesheets define the custom
  properties that the components read.
- The Dart output of the tokens, `build/dart/tokens.dart`, is not usable yet:
  the dimensions in pixels are multiplied by 16, the values in `em` are
  converted as if they were in `rem`, and the font families and shadows are not
  valid Dart.
- The React and Flutter packages have only Button and Badge, and are not part
  of the release. The Flutter tokens are written by hand with an earlier
  palette, not generated from the token sources.

## [0.2.1] - 2026-12-01

Second development release, in place of 0.2.0. No package is published to a
registry yet. Every component of the Angular library is in the public API, the
components write their texts in English or Italian, every CSS custom property
has the `--ohmyui-` prefix, and the colors meet the contrast levels of
WCAG 2.2 AA. The Angular library requires Angular 22.

### Added

- Card (`ohmyui-card`): a surface for grouped content in nine color variants
  (`default`, the seven color roles and `neutral`), with `padding`, `shadow`
  and `radius` sizes, an optional border and accent bar, and `stretchHeight`.
  It renders a container, which acts as a button with `clickable` and emits
  `clicked` on click, Enter and Space, an internal router link or an external
  link. It rises on hover when it is interactive or `hoverable`, follows the
  dark theme and `prefers-reduced-motion`, and exposes its colors, shadows and
  measures as `--ohmyui-card-*` custom properties.
- CardSimple (`ohmyui-card-simple`): a card with an icon tile, a title, a body
  text and projected content, stacked vertically. Like the other card variants,
  it takes the color, padding, shadow, border and height inputs of Card, and
  its `title` shows no browser tooltip.
- CardMinimal (`ohmyui-card-minimal`): a compact card with an icon tile next to
  a title, a subtitle and projected content, for dense layouts.
- CardStat (`ohmyui-card-stat`): a card for a single figure, with an icon
  tile, a prefix and a suffix, a label and a trend (`CardStatTrend`). Screen
  readers announce the direction of the trend in English or Italian.
- CardStatus (`ohmyui-card-status`): a card for a state (`success`,
  `warning`, `error`, `info` or `neutral`) with an accent bar, the icon of the
  state or a custom one, a title, a description and projected content.
- CardNav (`ohmyui-card-nav`): a navigation card with an icon tile, a title,
  a subtitle and an arrow that moves on hover and on keyboard focus. It is a
  button that emits `clicked`, a router link or an external link.
- Avatar (`ohmyui-avatar`): an image of a person or an entity, with the
  initials of the name or a user icon when there is no image or it fails to
  load, in six sizes, three shapes and eight colors. It has an optional ring
  that follows the shape, a presence dot (`online`, `away`, `busy`,
  `offline`) that screen readers hear with the label, and a button mode that
  emits `clicked`.
- CardReview (`ohmyui-card-review`): a card for a review, with a star rating
  that screen readers read as text, the quoted text and the reviewer
  (`CardReviewer`) with avatar, name, detail and an optional verified mark.
- CardTeam (`ohmyui-card-team`): a card for a member of a team
  (`CardTeamMember`), with avatar, name, role, an optional description and
  projected content.
- Modal (`ohmyui-modal`): a dialog over a backdrop, centered in five widths,
  as a drawer on one side or fullscreen, opened with `[(visible)]` or with
  `open()`, `close()` and `toggle()`. It closes with the close button, the
  backdrop and Escape and emits `closed` with the reason (`ModalCloseReason`);
  a `persistent` modal stays open and shakes instead. While it is open the
  focus stays inside and the page does not scroll; on close the focus goes
  back where it was. The footer takes projected content or confirm and cancel
  buttons that emit `confirmed`. Below 480px the centered modal becomes a
  bottom sheet.
- Skeleton (`ohmyui-skeleton`): placeholders in the shape of the content that
  is loading (lines of text with a shorter last line, circles, rectangles,
  buttons and badges) in four sizes and five radii, in a column or a row. They
  animate with a shimmer, a pulse or a wave, or give way to a spinner, and
  screen readers hear one loading message in the current language. With
  reduced motion the shimmer and the wave become a slow pulse.
- SkeletonIfDirective (`*ohmyuiSkeleton`): shows a skeleton template, or three
  lines of text, while a condition is true, and the element once it turns
  false.
- SkeletonCard (`ohmyui-skeleton-card`), SkeletonListItem
  (`ohmyui-skeleton-list-item`) and SkeletonStat (`ohmyui-skeleton-stat`):
  loading placeholders in the shape of a simple card, of a row of a list with
  an avatar and of a statistic card. Each is one status for screen readers.
- Accordion (`ohmyui-accordion`): a list of collapsible items, each a button
  inside a heading with a region for its panel, in eight accent colors, three
  sizes and three radii. One or several items stay open (`multiple`),
  `defaultOpenIndex` opens items at start, items can be disabled or carry a
  badge, and a template can render the panels. The arrow keys, Home and End
  move between the headers, and a closed panel is out of the tab order.
- Toast (`ToastService`, `ohmyui-toast-container`, `ohmyui-toast-item`):
  notifications in five variants (`success`, `error`, `warning`, `info`,
  `neutral`) shown with `ToastService.show()` or its shortcuts in one of six
  screen positions, with an optional title, an action and a close button. A
  bar shows the time left; the time stops while the mouse is over the toast,
  while it has the focus and while it is dragged, and starts again from where
  it stopped. A swipe sideways or Escape closes a toast, which slides out
  while its stack closes up, and each position keeps the five newest toasts.
  Screen readers hear each new toast, errors and warnings at once.
  `provideOhmyuiToast()` sets the default duration, position and limit.
- AvatarProfilePanel (`ohmyui-avatar-profile-panel`): the avatar of the
  current account (`ProfileAccount`), which opens a panel with that account,
  the other accounts to switch to and the actions: custom actions
  (`ProfilePanelAction`), add account, settings and sign out. The panel opens
  on any side of the avatar (`side`) with three alignments (`align`), moves to
  the opposite side or alignment when it does not fit (`flip`), and keeps the
  current account next to the avatar, with its rows aligned toward it
  (`contentAlign`). It appears in four ways (`animation`) and closes with
  Escape, a click outside or when the focus leaves it; the arrow keys, Home
  and End move between its rows.
- Filter (`ohmyui-filter`): a search form with a search field, select filters
  (`FilterSelectConfig`) and chip groups with single or multiple choice
  (`FilterChipConfig`), the search and reset actions and the number of active
  filters, in seven colors and three sizes. It emits the whole state
  (`FilterState`) on search, or at every change with `live`, the search text
  after a pause; select and chip values keep their type and an empty select is
  `null`. `initialState` sets the filters, also after the first render.
- Select (`ohmyui-select`): a field that opens a list of options, with the
  same field as Input, a label, a hint, error and success messages, a search
  that ignores case and accents, option groups (`SelectOption`), single or
  multiple choice, a clear button and a loading state, in seven colors, three
  appearances (`outline`, `filled`, `ghost`) and five sizes. It follows the
  WAI-ARIA select-only combobox pattern, with the arrow keys, Home, End and
  typed letters, and the list opens above the field when it does not fit
  below. It works with Angular forms and `[(value)]`, and values keep their
  type.
- RadioGroup (`ohmyui-radio-group`): a group of native radio buttons in a
  `fieldset` with a legend, a description for each option (`RadioOption`), a
  hint and error or success messages, in eight colors and four sizes, vertical
  or horizontal, as plain options or as cards (`appearance`), with the label
  on either side. It works with Angular forms and `[(value)]`, and values keep
  their type.
- Switch (`ohmyui-switch`): an on/off switch built on a native checkbox with
  `role="switch"`, with a label, an optional text for each state (`labelOn`,
  `labelOff`), a hint and error or success messages, in eight colors and four
  sizes, with the label on either side. It works with Angular forms and
  `[(checked)]`.
- Image (`ohmyui-image`): an image in a frame that keeps its aspect ratio
  while it loads, with a shape, a border and a shadow, a caption and a long
  description, a spinner during loading and a placeholder when the image
  cannot load, which keeps the text alternative. It loads lazily by default,
  fades in once loaded and emits `loaded` and `failed`.
- Embed (`ohmyui-embed`): an external page, such as a map or a video, in an
  iframe with a title for screen readers, in a frame with an aspect ratio or
  a fixed height, a shape, a border and a shadow. It embeds only `http` and
  `https` addresses, runs the page in a sandbox with six levels and asks for
  the camera, the microphone, fullscreen and autoplay separately. It shows a
  spinner while the page loads and a message with a link that opens the page
  in a new tab when it cannot load, and emits `loaded` and `failed`.
- Badge, Input, Pagination and Text expose the colors that change in the dark
  theme as custom properties of the component, like the other components
  already do (for example `--ohmyui-badge-ghost-text`,
  `--ohmyui-input-select-arrow`, `--ohmyui-text-code-bg`), so they can be
  customized for each theme.
- `--ohmyui-font-weight-extrabold` (800) completes the font weight scale.
- Translations of the texts that the Angular components write themselves, such
  as the labels for screen readers and the texts of Pagination, in English and
  Italian. The texts are in English by default;
  `provideOhmyuiI18n({ locale: 'it' })` in the providers of the application
  switches them to Italian, its `messages` option replaces single texts for
  each language, and `OhmyuiI18n.setLocale()` changes the language while the
  application runs.
- `--ohmyui-font-size-2xs` (`0.625rem`, that is 10px) extends the font size
  scale below `xs`.
- Badge exposes its own measures as custom properties:
  `--ohmyui-badge-height-xs` to `--ohmyui-badge-height-lg`,
  `--ohmyui-badge-dot-size-xs` to `--ohmyui-badge-dot-size-lg`,
  `--ohmyui-badge-border-width`, `--ohmyui-badge-shadow-geometry`,
  `--ohmyui-badge-neutral-shadow`, `--ohmyui-badge-icon-size` and
  `--ohmyui-badge-remove-icon-size`.
- `--ohmyui-control-height-xs` to `--ohmyui-control-height-lg` (28, 34, 42 and
  52px) give the heights of the controls, and `--ohmyui-icon-size-2xs` to
  `--ohmyui-icon-size-xl` (from 10 to 20px, in steps of 2px) the sizes of the
  icons inside the components.
- Button exposes its own measures as custom properties:
  `--ohmyui-button-border-width`, `--ohmyui-button-shadow-geometry`,
  `--ohmyui-button-shadow-geometry-hover`,
  `--ohmyui-button-shadow-geometry-subtle`,
  `--ohmyui-button-focus-ring-width`, `--ohmyui-button-focus-ring-offset`,
  `--ohmyui-button-ripple-color`, `--ohmyui-button-ripple-color-subtle` and
  `--ohmyui-button-spinner-duration`.
- `--ohmyui-typescale-*` give each style of Text, from `display` to
  `blockquote`, its size range (`size-min` and `size-max`, or `size` for
  `code`, relative to the surrounding text), weight, line height and letter
  spacing, so that every platform can share the same type scale.
- Text exposes `--ohmyui-text-gradient-start`, `--ohmyui-text-gradient-end`,
  `--ohmyui-text-underline-offset` and `--ohmyui-text-blockquote-border-width`.
- Tabs has an `ariaLabel` input for the label of the tab list, which
  otherwise is the generic label of the current language, and exposes
  `--ohmyui-tabs-border-width`, `--ohmyui-tabs-line-border-width`,
  `--ohmyui-tabs-underline-border-width`, `--ohmyui-tabs-indicator-height`,
  `--ohmyui-tabs-indicator-radius`, `--ohmyui-tabs-shadow-geometry` and
  `--ohmyui-tabs-pill-badge-active-bg`.
- Pagination exposes `--ohmyui-pagination-border-width`,
  `--ohmyui-pagination-shadow-geometry` and
  `--ohmyui-pagination-focus-ring-width`.
- Link exposes `--ohmyui-link-icon-size`.
- Email exposes `--ohmyui-email-icon-size`.
- Checkbox exposes `--ohmyui-checkbox-border-width`,
  `--ohmyui-checkbox-box-size-xs` to `--ohmyui-checkbox-box-size-lg` and the
  colors of the empty box: `--ohmyui-checkbox-box-border`,
  `--ohmyui-checkbox-box-border-hover` and `--ohmyui-checkbox-box-bg`.
- Input exposes `--ohmyui-input-border-width`,
  `--ohmyui-input-focus-ring-width` and `--ohmyui-input-textarea-min-height`.
- Button, Pagination and Tabs follow `prefers-reduced-motion: reduce`: Button
  and Pagination do not move on hover and press, Button has no ripple and no
  entrance animation for the succeeded state, and the indicator of the
  `underline` tabs changes without growing. Color, shadow and opacity
  transitions and the loading spinner stay.
- Button exposes `--ohmyui-button-hover-transform`,
  `--ohmyui-button-hover-transform-subtle` and
  `--ohmyui-button-active-transform`, and Pagination exposes
  `--ohmyui-pagination-hover-transform` and
  `--ohmyui-pagination-active-transform`.
- Semantic color tokens that meet the contrast levels of WCAG 2.2 AA in the
  light and in the dark theme: `--ohmyui-color-<role>-strong`, for colored
  text, icons and small controls on neutral surfaces (at least 4.5:1), and
  `--ohmyui-color-<role>-on-strong`, for content on a `strong` fill, for the
  seven color roles; `--ohmyui-color-border-control` (at least 3:1) and
  `--ohmyui-color-border-control-hover`, for the borders of form controls.
- `--ohmyui-control-target-min` (24px): the minimum size of a pointer target
  in WCAG 2.2 AA.
- Card: a link that opens a new tab (`target="_blank"`) ends with a note for
  screen readers, hidden on screen: "(opens in a new tab)" in the current
  language. CardMinimal, CardSimple and CardNav have it too.
- Modal: when the content is taller than the body, the body takes the focus
  with Tab, so the keyboard can scroll it. The projected content is inside
  `.ohmyui-modal__content`.
- Storybook of the Angular library: a theme selector in the toolbar shows
  every story in the light or in the dark theme, and the Accessibility panel
  checks the open story with axe.
- CI: every story of the Angular Storybook is checked with axe against WCAG
  2.2 AA and the axe best practices, in the light and in the dark theme. The
  check runs locally with `pnpm nx run ohmyui-angular:a11y` and needs Google
  Chrome.

### Changed

- The Angular library requires Angular 22: its peer dependencies on
  `@angular/common`, `@angular/core`, `@angular/forms` and `@angular/router`
  are `^22.0.0` (were `^21.0.0 || ^22.0.0`), and it is built with Angular 22
  and TypeScript 6.0.
- The tokens package is renamed from `@ohmyopensource/tokens` to
  `@ohmyopensource/ohmyui-tokens`, following the package names of the other
  OhMyOpenSource! libraries, and moves to `packages/ohmyui-tokens`.
- Every CSS custom property has the `--ohmyui-` prefix, so it cannot collide
  with the variables of other libraries in the same page: the design tokens
  (`--color-primary-300` becomes `--ohmyui-color-primary-300`) and the custom
  properties declared by the components, which take the name of the component
  (`--btn-*` becomes `--ohmyui-button-*`, `--pagination-btn-*` becomes
  `--ohmyui-pagination-button-*`).
- The two radius scales are merged into one, `--ohmyui-radius-*`: `none` (0),
  `xs` (4px), `sm` (6px), `md` (10px), `lg` (16px), `xl` (24px) and `full`.
  `--border-radius-*` and `--radius-*` no longer exist.
- The font size tokens, from `--ohmyui-font-size-xs` to
  `--ohmyui-font-size-6xl`, are in `rem` instead of `px`, so text follows the
  font size set in the browser. With the default root font size of 16px the
  sizes do not change (`xs` is `0.6875rem`, that is 11px).
- Badge, Email, Input, Link, Pagination and Tabs write their own texts in
  English by default instead of Italian: the labels for screen readers, the
  placeholder of the select of Input and the texts of Pagination. The
  `selectPlaceholder` input of Input is empty by default, so the text of the
  current language is used.
- `--ohmyui-font-family-mono` is the monospace font of the operating system
  (`ui-monospace`, SF Mono, Menlo, Consolas or Liberation Mono, with
  `monospace` as the last fallback) instead of JetBrains Mono, which the
  package does not bundle.
- Badge takes its font sizes from the type scale: 10px (`2xs`), 11px (`xs`),
  13px (`sm`) and 15px (`md`) for the sizes `xs`, `sm`, `md` and `lg`, instead
  of 9.6, 11.2, 12 and 13.6px. Padding and spacing follow, as they are
  proportional to the text. The shadow of the `neutral` variant uses
  `--ohmyui-color-ghost-shadow`, so it is slightly lighter in the light theme
  and follows the dark theme.
- Badge sizes its icons in proportion to the text: `1em` for the icon and
  `0.85em` for the remove icon. The icons of the sizes `md` and `lg` are 13
  and 15px instead of 12 and 14px, and the remove icons stay within a pixel of
  their previous size.
- Button takes its font sizes from the type scale: 11px (`xs`), 13px (`sm`),
  15px (`md`) and 17px (`lg`) for the sizes of the same name, instead of 11.2,
  12.8, 14.4 and 16px. On screens up to 480px wide the text no longer shrinks
  (`md` and `lg` were 13.6 and 15.2px there), and only the padding does.
  Padding and spacing follow the text; the heights do not change. The ripple
  lasts 500ms instead of 550ms, and the press feedback 50ms instead of 80ms.
- Tabs takes its font sizes from the type scale: 13, 15 and 17px for `sm`,
  `md` and `lg`, instead of 12.48, 14 and 16px. The padding follows the text,
  so the tabs are 1 to 2.5px taller.
- Pagination takes its font sizes from the type scale: 11, 13, 15 and 17px
  for `xs` to `lg`, instead of 11.2, 12.8, 14 and 16px, and 13px for its labels
  and texts, instead of 12.8 or 13.6px (13.12px on screens up to 768px wide).
  The gaps take the nearest step of the spacing scale, for example 6px instead
  of 6.4px.
- Link takes its font sizes from the type scale: 13, 15 and 17px for `sm`,
  `md` and `lg`, instead of 12, 14 and 16px, and sizes its icon in proportion
  to the text (`0.875em`).
- Email takes its font sizes from the type scale: 13, 15 and 17px for `sm`,
  `md` and `lg`, instead of 12, 14 and 16px, and sizes its icon as the text
  (`1em`), so the icon grows with it by 1px.
- Checkbox takes its font sizes from the type scale: 11, 13, 15 and 17px for
  the label of the sizes `xs` to `lg`, instead of 12, 12.8, 14 and 16px, and
  13px for the description and the error, instead of 12.8px. CheckboxGroup has
  a 15px legend and a 13px description and error, instead of 14 and 12.8px.
  The error state of Checkbox has the class `ohmyui-checkbox--invalid`:
  `ohmyui-checkbox--error` is now only the class of the `error` variant.
- Input takes its heights from `--ohmyui-control-height-*` and its font sizes
  from the type scale: 13, 15 and 17px for `sm`, `md` and `lg`, instead of
  12.8, 14 and 16px, and 13px for the label, the prefix, the suffix and the
  hint, instead of 13.12 or 12px. The validation state has the classes
  `ohmyui-input-wrapper__field--invalid` and
  `ohmyui-input-wrapper__field--valid`: `--error` and `--success` are now only
  the classes of the variants.
- Colors follow the contrast levels of WCAG 2.2 AA in the light and in the
  dark theme, so automated audits such as Lighthouse and axe report no
  contrast issue:
  - colored text uses the `strong` tokens: links, email links, Text colors and
    gradients, messages and required marks of the form controls, outline and
    flat Button and Badge, active Tabs, Accordion titles, minimal Pagination,
    the trend of CardStat, the stars and the verified mark of CardReview, the
    arrow of CardNav, the accents of Toast and the presence dots of Avatar;
  - `--ohmyui-color-text-subtle` is `#686f80` in the light theme and `#9097a5`
    in the dark theme instead of `--ohmyui-color-neutral-400`; hints,
    placeholders, captions, overlines and the icons of Input, Select, Filter,
    Image and Embed use it;
  - Checkbox, RadioGroup, Switch, Input, Select, Filter and the page size
    select of Pagination have borders of `--ohmyui-color-border-control`, and
    a checked Checkbox, RadioGroup or Switch is filled with the `strong` color
    of its variant, with the check mark, the dot or the thumb in the
    `on-strong` color;
  - the focus colors `--ohmyui-color-<role>-focus` and
    `--ohmyui-color-ghost-focus` are stronger, so focus rings reach 3:1 against
    the background, and `--ohmyui-color-outline-*` and `--ohmyui-color-flat-*`
    use the primary `strong` and focus colors;
  - in the dark theme the `code` variant of Text has a dark background.
- Components pass the axe checks of WCAG 2.2 AA and of the axe best practices:
  - Pagination: each page button is inside an item of the page list
    (`.ohmyui-pagination__item`), instead of being the item itself;
  - Avatar draws its initials with the style, from the `data-initials`
    attribute of `.ohmyui-avatar__initials`, so they are part of the picture
    and not of the accessible name, and AvatarProfilePanel hides the avatar
    inside its button, which has its own label;
  - Tabs: a tab is named by its text, badge included, instead of an
    `aria-label` with the label only;
  - Badge: with `ariaLabel` the badge is an image (`role="img"`) named by it;
    without `ariaLabel` and not removable, it has no `aria-label` and screen
    readers read its text;
  - Email: with a `label`, the accessible label starts with it, as in "Contact
    support, send an email to support@example.com", instead of "Send an email
    to support@example.com";
  - Toast: the stacks of the positions in use are inside one region named
    "Notifications" (`.ohmyui-toast-container__region`), instead of one
    region each;
  - the clear buttons of Filter, Select and Input and the password button of
    Input are at least 24px wide and high, with the icon in the same place.

### Removed

- The `iconSize` getters of Button, Checkbox, Email, Input, Link, Pagination
  and Tabs and the `iconSize` and `closeSize` getters of Badge: the icons take
  their size from the styles of the components.

### Fixed

- Text: in the dark theme, the `code` variant with the `gradient` option shows
  the gradient, as in the light theme. Before, the dark background of the
  variant covered it.
- The focus shadows `--ohmyui-shadow-focus-primary`,
  `--ohmyui-shadow-focus-error` and `--ohmyui-shadow-focus-success` use the
  focus colors of the semantic tokens (`--ohmyui-color-primary-focus`,
  `--ohmyui-color-error-focus` and `--ohmyui-color-success-focus`), also in the
  dark theme. Before, they kept the colors of an earlier palette.
- Dark theme: the semantic tokens that point to the palette, such as
  `--ohmyui-color-text-default` and `--ohmyui-color-border-default`, take the
  dark value also when the `dark-theme` class is on an element other than the
  root, such as `<body>`. Before, they kept the light value there: for example,
  the labels of Checkbox stayed dark on the dark background.
- Button turns off the hover lift on devices that cannot hover, such as phones
  and tablets, instead of on screens up to 480px wide. Before, a tap on a
  wider touch screen left the button lifted, and a narrow desktop window lost
  the effect.
- Text with `gradient` and the color `warning`, `error` or `info` fills the
  text with the gradient of that color instead of the primary one.
- Badge shows the status dot next to the text (`dot`) at the size of the
  badge: 5, 6, 7 and 8px for the sizes `xs` to `lg`. Before, the dot had no
  size and did not show.
- Tabs colors the active tab with every variant in every style. Before, the
  indicator of `line` and `underline` was always primary, the text of
  `underline` ignored `tertiary`, the badge of `line` ignored `tertiary` and
  `warning`, and the badge of `card` was always primary. The hover colors of
  the inactive tabs, which never applied, now apply.
- Pagination: the page size select of the sizes `md` and `lg` takes the font
  size of its label instead of the default size of the browser.
- Checkbox: the `error` variant colors the checked box. Before, the class of
  the error state replaced the class of the variant, and the box stayed gray.
  The description and the error line up with the box of every size, instead
  of the box of `md`, and the box keeps its color on hover when it is checked
  or in the error state.
- Input: the `success` and `error` variants color the field only when it has
  the focus, like the other variants. Before, the field looked validated. A
  field with an error or a success message keeps its border color on hover.
- Pagination: on touch devices the buttons do not stay raised after a tap,
  like Button.

### Known issues

- `@ohmyopensource/ohmyui-angular` does not declare its dependency on
  `@ohmyopensource/ohmyui-tokens`, whose stylesheets define the custom
  properties that the components read.
- The Dart output of the tokens, `build/dart/tokens.dart`, is not usable yet:
  the dimensions in pixels are multiplied by 16, the values in `em` are
  converted as if they were in `rem`, and the font families and shadows are not
  valid Dart.
- The React and Flutter packages have only Button and Badge, and are not part
  of the release. The Flutter tokens are written by hand with an earlier
  palette, not generated from the token sources.

## [0.2.0] - 2026-12-01 [YANKED]

Tagged on the commit of 0.1.0 by mistake, so it contains the same code as
0.1.0. The changes planned for 0.2.0 are released in 0.2.1.

## [0.1.0] - 2026-11-24

First release. No package is published to a registry yet. The project is
licensed under the Mozilla Public License 2.0; the earlier commits of the
repository, never released, were under the GNU Affero General Public License
3.0.

### Added

- Design tokens in three tiers: primitive palettes (`primary`, `secondary`,
  `tertiary`, `success`, `warning`, `error`, `info`, `neutral`, `teal`),
  semantic roles for the light and the dark theme, and custom properties that
  the components declare on their host element.
- The token build (`nx build tokens`) writes `build/css/variables.css`, with the
  light theme on `:root`; `build/css/theme-dark.css`, with the dark overrides,
  which apply when an ancestor element has the `dark-theme` class; and
  `build/dart/tokens.dart`. It copies the Outfit (headings) and Quicksand (body
  text) fonts to `build/css/fonts/`, with their licences.
- Angular components, standalone, each with Storybook stories and unit tests:
  Badge, Button, Checkbox, CheckboxGroup, Email, Input, Link, Pagination, Tabs
  and Text.
  - Checkbox supports the indeterminate state. Checkbox and Input work with
    Angular forms through `ControlValueAccessor`.
  - When disabled, CheckboxGroup disables all its checkboxes through a native
    `<fieldset>`.
  - Link marks external links with an icon, and labels the links that open in
    a new tab for screen readers.
  - Tabs follows the WAI-ARIA tabs pattern: arrow keys, Home and End move
    between the tabs, with a roving tab index.
  - Text applies the type styles to native elements as an attribute, as in
    `<h1 ohmyuiText>`.
- `@ohmyopensource/ohmyui-angular` builds with ng-packagr, in partial
  compilation mode, for Angular 21 and 22. `@lucide/angular` is a peer
  dependency.
- CI on GitHub Actions for pushes and pull requests to `dev` and `main`: lint,
  unit tests, the builds of the tokens, of the Angular library and of both
  Storybooks, and `flutter analyze` and `flutter test` on the Flutter package.
- Dependabot opens grouped weekly updates against `dev`.

### Known issues

- Some labels of the Angular components are fixed in Italian: the select
  placeholder and the password toggle of Input, the new-tab label of Link and
  the page labels of Pagination.
- The CSS variables of the tokens have no prefix, so they can collide with
  variables of the same name defined by other libraries, such as the theme
  variables of Tailwind CSS v4 (`--color-*`, `--spacing-*`, `--radius-*`,
  `--shadow-*`).
- Two radius scales coexist with different values: `--radius-*` and
  `--border-radius-*`.
- The components set spacing and font sizes with fixed values instead of the
  spacing and typography tokens.
- The focus shadows (`--shadow-focus-*`) use the colours of an earlier palette.
- `--font-family-mono` names JetBrains Mono, which is not bundled.
- Accordion, Avatar, Embed, Image, Modal, RadioGroup, Select, Switch and Toast
  are drafts: they are in the repository and in Storybook, not in the public
  API.
- The React and Flutter packages have only Button and Badge, and are not part
  of the release. The Flutter tokens are written by hand with an earlier
  palette, not generated from the token sources.

[Unreleased]: https://github.com/ohmyopensource/ohmyui/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/ohmyopensource/ohmyui/releases/tag/v0.5.0
[0.4.0]: https://github.com/ohmyopensource/ohmyui/releases/tag/v0.4.0
[0.3.0]: https://github.com/ohmyopensource/ohmyui/releases/tag/v0.3.0
[0.2.1]: https://github.com/ohmyopensource/ohmyui/releases/tag/v0.2.1
[0.2.0]: https://github.com/ohmyopensource/ohmyui/releases/tag/v0.2.0
[0.1.0]: https://github.com/ohmyopensource/ohmyui/releases/tag/v0.1.0
