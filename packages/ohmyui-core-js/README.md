# OhMyUI! - JavaScript core

`@ohmyopensource/ohmyui-core-js` holds the logic and the texts that the JavaScript component libraries of [OhMyUI!](https://github.com/ohmyopensource/ohmyui), the OhMyOpenSource! design system, share. It does not depend on a framework: the Angular library and the React library use it.

> **You do not need to install it.** `@ohmyopensource/ohmyui-angular` and `@ohmyopensource/ohmyui-react` depend on it, so your package manager installs it with the library. Applications use it through the components, and the component libraries export the types that applications need. Its functions are internal to OhMyUI!: they can change in any release, so do not import them in your code.

Every OhMyUI! release publishes the core, the tokens and the component libraries together, with one version number, and each library requires the core of its own version.

## What it contains

| Area               | Contents                                                                                        | Used by                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Translations       | The texts in English and Italian (`OhmyuiMessages`), the replaced texts and the placeholders    | Every component with a text                               |
| Dates              | Dates as `YYYY-MM-DD` without time zone: arithmetic, month grid, week numbers, names and format | Calendar, DatePicker, DateTimePicker                      |
| Calendars          | Pages of the days, the months and the years, ranges, limits and keys, and the typed dates       | Calendar, DatePicker                                      |
| Times              | Times of the day as `HH:mm` or `HH:mm:ss`: steps, limits, 12-hour and 24-hour text, the columns | TimePicker, DateTimePicker                                |
| Dates with a time  | A day and a time as `YYYY-MM-DDTHH:mm`: limits of the days and of their times, typed text       | DateTimePicker                                            |
| Colors             | Typed CSS colors, conversions between RGB, HSV and HSL, moves in the color area, eye dropper    | ColorPicker                                               |
| QR codes           | Encoder (ISO/IEC 18004, versions 1 to 40), the SVG paths, and the code as an SVG or PNG file    | QRCode                                                    |
| Code               | Tokenizer of eleven languages for the syntax colors, the lines and their numbers                | CodeBlock                                                 |
| Clipboard          | Copy of a text or of an image, which fails where the browser does not allow it                  | CopyButton, QRCode                                        |
| Lists of options   | Comparison without case and accents, filters, groups and moves between enabled options          | Select, Combobox, TagInput, the menus, CommandPalette     |
| Menus              | Groups of items, the state of the checkbox and radio items, typed letters and the placement     | DropdownMenu, the context menus                           |
| Overlays           | Placement next to an anchor, scroll lock of the page, focus kept inside an overlay              | Popover, Tooltip, the menus, the pickers, Modal, Lightbox |
| Relative time      | Reading of an instant, the time passed in the largest unit that fits, and one clock for a page  | RelativeTime, the chat components                         |
| Messages           | Place of a message in its group, its images and other files, and who is writing                 | ChatMessage, ChatThread, TypingIndicator                  |
| Conversations      | Rows and separators of a conversation, its scroll, and the texts of a list of chats             | ChatThread, ConversationItem                              |
| New messages       | Limit of characters, keys, files and height of the field where a message is written             | ChatComposer                                              |
| Reactions          | Emoji shown with their counts, the moves with the keys and the emoji reached with Tab           | Reactions                                                 |
| Commands           | Search of the commands at every level, their groups, the highlighted one and its moves          | CommandPalette                                            |
| Keyboard shortcuts | Shortcuts such as `mod+k`, with Cmd on Apple devices and Ctrl elsewhere                         | CommandPalette                                            |
| Router links       | Splitting of `/path?query#fragment` into the parts that a router link takes                     | Every component with an internal link                     |
| Email links        | `mailto:` URLs with the subject and the body, encoded as mail clients read them                 | Email                                                     |
| Pages              | Number of pages, a page kept within them, and the page list with ellipses                       | Pagination                                                |
| Paths              | Pages hidden in the middle of a long path                                                       | Breadcrumb                                                |
| Steps              | Active step, completed steps and the step that stops a linear process                           | Stepper                                                   |
| Speed dials        | Keys that move between the button and its actions in four directions                            | SpeedDial                                                 |
| Tables             | Text of the cells, the rows that pass the filters and the search, and the order of a sort       | Table, DataTable                                          |
| Lists              | Choice of one or more rows, and the moves with the arrows, Home, End and typed letters          | List                                                      |
| Chosen rows        | Keys of the chosen rows after one row, or all of them, change                                   | Table, List                                               |
| Long lists         | Rows in view and drawn, their measured heights, the rows kept in place and the scroll to a row  | VirtualList                                               |
| Slides             | Positions of a row of slides that scrolls and snaps, the scroll to a slide, the rotation        | Carousel                                                  |
| Images             | Zoom, moves and swipes of an image under the pointer, its keys, and the loading of the others   | Lightbox                                                  |
| Trees              | Rows of the open nodes, checkboxes that follow their children and the moves with the keys       | TreeView                                                  |
| Pairs              | Values of the pairs, and the columns of a grid that fit its width                               | DescriptionList                                           |
| Events             | Dates of the events, written in each language                                                   | Timeline                                                  |
| Headings           | Level of a heading kept from 1 to 6                                                             | EmptyState, DescriptionList                               |
| Names              | Initials of a name, for an avatar without an image                                              | Avatar                                                    |
| Reviews            | Rating of a review kept between 0 and 5, and the fill of its five stars                         | CardReview                                                |
| Numbers            | Typed numbers with a point or a comma, their text in each language, limits and steps            | NumberInput                                               |
| Sliders            | Values on a step and inside the limits, and the two thumbs of a range                           | Slider                                                    |
| Ratings            | Icons of a rating with their fill and values, and the names that screen readers read            | Rating                                                    |
| One-time codes     | Accepted characters, boxes and groups, and the code after Backspace, Delete or a paste          | Otp                                                       |
| Tags               | Check of a new tag, split of a pasted list and the suggestions that are not tags yet            | TagInput                                                  |
| Files              | Check of the type, the size and the number of files, their kind, size and state as text         | FileUpload, the chat components                           |
| Toasts             | The toasts on the page, with their time, pauses and limit, and what screen readers hear         | Toast                                                     |
| Embedded pages     | Check of the address, sandbox levels and permissions of an iframe                               | Embed                                                     |

## Requirements

The package is an ES module for ES2022, with its TypeScript types. The overlay, scroll and keyboard helpers use the DOM; the others run in any JavaScript environment.

## Contributing

Code of a component that does not depend on a framework (calculations, parsing, formatting) belongs here, in `src/lib/<component>/`, exported from `src/index.ts`. Relative imports end with `.js`, because the package is compiled for the ES modules of Node.js. Read [CONTRIBUTING.md](https://github.com/ohmyopensource/ohmyui/blob/main/CONTRIBUTING.md) before opening a pull request.

## License

[Mozilla Public License 2.0](https://github.com/ohmyopensource/ohmyui/blob/main/LICENSE).
