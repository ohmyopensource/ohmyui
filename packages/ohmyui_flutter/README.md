# OhMyUI! - Flutter

`ohmyui_flutter` holds the Flutter widgets of [OhMyUI!](https://github.com/ohmyopensource/ohmyui), the OhMyOpenSource! design system. They are the components of the Angular and React libraries written for Flutter, with the same look, on every platform. They are built on the widgets layer of Flutter, without Material or Cupertino, so they work in any application.

Versions 0.x are development releases: the public API can change from one minor version to the next. The changes of every version are listed in the [changelog](https://github.com/ohmyopensource/ohmyui/blob/main/CHANGELOG.md).

## Requirements

- Flutter 3.50 or later

## Installation

```bash
flutter pub add ohmyui_flutter
```

## Widgets

| Widget                     | What it is                                                                              |
| -------------------------- | --------------------------------------------------------------------------------------- |
| `OhmyuiAccordion`          | List of items that open and close                                                       |
| `OhmyuiAlert`              | Message inside the page, with an icon, a title, actions and a dismiss button            |
| `OhmyuiAvatar`             | Image of a person or of an entity, or its initials, with a ring and a presence dot      |
| `OhmyuiAvatarGroup`        | Row of avatars, with the number of the ones that are not shown                          |
| `OhmyuiAvatarProfilePanel` | Avatar that opens a panel with the accounts of the user and the actions                 |
| `OhmyuiBadge`              | Label, counter or status dot, with an icon and a remove button                          |
| `OhmyuiBreadcrumb`         | Path of pages that leads to the current one, with the middle of a long one hidden       |
| `OhmyuiButton`             | Button with a label, an icon or both, and a loading and a succeeded state               |
| `OhmyuiCalendar`           | Days of a month to choose one of them, or a range, with limits                          |
| `OhmyuiCard`               | Surface for grouped content, also as a button or a link                                 |
| `OhmyuiCardMinimal`        | Compact card with an icon next to a title and a subtitle                                |
| `OhmyuiCardNav`            | Card that leads to another place, with an arrow                                         |
| `OhmyuiCardReview`         | Card for a review, with its stars and its author                                        |
| `OhmyuiCardSimple`         | Card with an icon, a title and a text, one below the other                              |
| `OhmyuiCardStat`           | Card for one figure, with a label and a trend                                           |
| `OhmyuiCardStatus`         | Card for a state or an outcome                                                          |
| `OhmyuiCardTeam`           | Card for a member of a team                                                             |
| `OhmyuiCarousel`           | Slides in a row, changed with a swipe, arrows, dots or the keyboard, or by themselves   |
| `OhmyuiChatComposer`       | Field where a message is written, with its files, the reply and the limit of characters |
| `OhmyuiChatMessage`        | Message of a conversation, with a quote, attachments, its delivery and reactions        |
| `OhmyuiChatThread`         | Messages of a conversation, which stay at the end as others arrive                      |
| `OhmyuiCheckbox`           | Checkbox with a label, a description and an error message, also indeterminate           |
| `OhmyuiCheckboxGroup`      | Related checkboxes under a common label                                                 |
| `OhmyuiCodeBlock`          | Code with the colors of its language, a copy button, line numbers and highlighted lines |
| `OhmyuiColorPicker`        | Text field for a color, with a button that opens an area, sliders and suggested colors  |
| `OhmyuiCombobox`           | Text field that filters a list of options, also with free text or from a server         |
| `OhmyuiCommandPalette`     | Search of the commands of the application, opened with Ctrl+K, Cmd+K or a button        |
| `OhmyuiContextMenu`        | Area with a menu that opens with a right click, a long press or the keyboard            |
| `OhmyuiConversationItem`   | Conversation in a list of chats, with its last message and the unread ones              |
| `OhmyuiCopyButton`         | Button that copies a text and shows for a moment that it did                            |
| `OhmyuiDataTable`          | Table with a search, filters and pages, which filters and sorts the rows by itself      |
| `OhmyuiDatePicker`         | Text field for a date, or for a range, with a button that opens a calendar              |
| `OhmyuiDateTimePicker`     | Text field for a date with a time, with a button that opens a calendar and the hours    |
| `OhmyuiDescriptionList`    | Pairs of a term and its value, side by side, stacked or in columns                      |
| `OhmyuiDivider`            | Horizontal or vertical line between two contents, with an optional label                |
| `OhmyuiDropdownMenu`       | Menu that opens from a control, with actions, links, checks, choices and submenus       |
| `OhmyuiEmail`              | Link that starts an email, with a prefilled subject and body                            |
| `OhmyuiEmbed`              | External page in a frame, such as a map, with the web view of the application           |
| `OhmyuiEmptyState`         | Message in place of a content that is not there, with an icon, a text and actions       |
| `OhmyuiFab`                | Button of the main action of a page, round or with its label, also in a corner          |
| `OhmyuiFileUpload`         | Area to choose files, with their list, the state of the upload and limits               |
| `OhmyuiFilter`             | Search field, selects and chips that filter a list                                      |
| `OhmyuiImage`              | Image in a frame, with a loader, a caption and a message when it cannot load            |
| `OhmyuiInput`              | Text field of one or more lines, with icons, a prefix, a suffix and validation messages |
| `OhmyuiKbd`                | Key of the keyboard, or a combination of keys                                           |
| `OhmyuiLink`               | Link to a path of the application or to a site, on its own or inside a text             |
| `OhmyuiList`               | Rows with an avatar or an icon, as links, buttons or items to choose one or more of     |
| `OhmyuiNumberInput`        | Field for a number, with buttons, limits, a step, a prefix and a suffix                 |
| `OhmyuiOtp`                | Field for a one-time code, with a box for each character                                |
| `OhmyuiPagination`         | Navigation between the pages of a list, reduced to the arrows on a phone                |
| `OhmyuiPopover`            | Panel that opens next to its trigger, with a title and any content                      |
| `OhmyuiProgress`           | Bar or circle that shows how much of a task is done, or that it is running              |
| `OhmyuiQrCode`             | QR code of a text, with a logo, a frame, a caption and buttons for its image            |
| `OhmyuiRadioGroup`         | Choice of one option, plain or as cards, with descriptions                              |
| `OhmyuiRating`             | Rating with stars or another icon, also with half values or read only                   |
| `OhmyuiReactions`          | Reactions with an emoji and their count, with a button that adds one                    |
| `OhmyuiRelativeTime`       | Time passed since an instant, or left until it, which updates itself                    |
| `OhmyuiSelect`             | Field that opens a list of options, with a search, groups and one or more choices       |
| `OhmyuiSkeleton`           | Placeholders in the shape of the content that is loading, or a spinner                  |
| `OhmyuiSkeletonCard`       | Placeholder in the shape of a simple card                                               |
| `OhmyuiSkeletonListItem`   | Placeholder in the shape of a row of a list                                             |
| `OhmyuiSkeletonStat`       | Placeholder in the shape of a card for a figure                                         |
| `OhmyuiSlider`             | Value or range picked along a track, with marks                                         |
| `OhmyuiSpeedDial`          | Floating button that opens a few related actions, in four directions                    |
| `OhmyuiSpinner`            | Ring that turns while something loads, with an optional label                           |
| `OhmyuiStepper`            | Process split into steps, with their state, their content and the buttons to move       |
| `OhmyuiSwitch`             | On/off switch with a label, a text for each state and a message                         |
| `OhmyuiTable`              | Rows of data in columns, to sort and to select, as cards on a phone                     |
| `OhmyuiTabs`               | List of tabs to switch between views, in a row or in a column                           |
| `OhmyuiTagInput`           | Field that turns the typed text into tags, with suggestions and a limit                 |
| `OhmyuiText`               | Typography scale, from display to caption, with colors, gradient and truncation         |
| `OhmyuiTimePicker`         | Text field for a time, with a button that opens a column for each part of it            |
| `OhmyuiTimeline`           | Events in order along a line, done, in progress or to come                              |
| `OhmyuiToastContainer`     | Notifications above the application, which `ohmyuiToast` shows and closes               |
| `OhmyuiToggleGroup`        | Buttons joined together that choose one option, or turn more on and off                 |
| `OhmyuiTooltip`            | Short text that describes a control, with the mouse, the keyboard or a long press       |
| `OhmyuiTreeView`           | Nodes inside other nodes that open and close, to choose one or to check more            |
| `OhmyuiTypingIndicator`    | Dots that move while someone is writing, with a text that says who                      |
| `OhmyuiVirtualList`        | Long list that draws only the rows in view, loads more of them and scrolls to a row     |

```dart
import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

class SaveBar extends StatelessWidget {
  const SaveBar({super.key, required this.saving, required this.onSave});

  final bool saving;
  final VoidCallback onSave;

  @override
  Widget build(BuildContext context) {
    return Row(
      spacing: OhmyuiTokens.spacing4,
      children: <Widget>[
        const Expanded(child: OhmyuiText('Exam plan', variant: .h4)),
        const OhmyuiBadge(label: 'Draft', variant: .warning),
        OhmyuiButton(
          label: 'Save',
          icon: const Icon(OhmyuiIcons.save),
          loading: saving,
          onPressed: onSave,
        ),
      ],
    );
  }
}
```

The widgets fill the width of their container, except the ones that have a size of their own, such as the badge. The parameters have the names of the Angular inputs, or the ones that Flutter uses: a button without `onPressed` is disabled.

The look is the same on every platform, while the behavior is the one of the platform: on Android a control plays the click sound, and on Android and iOS it takes at least 48 or 44 pixels, also when it looks smaller. The widgets work with the keyboard and with screen readers, follow the text size of the device and move less when the user reduces the motion.

## Links

`OhmyuiRouter` goes around the application and opens the links of the widgets. `navigate` opens the paths of the application with its router, such as `go_router`; without it they open as named routes. `launch` opens the sites and the emails: the package has no plugin of its own, so the application passes a function, such as `launchUrl` of [url_launcher](https://pub.dev/packages/url_launcher), which works on Android, iOS, the web and the computers.

```dart
OhmyuiRouter(
  navigate: (BuildContext context, String path) => context.push(path),
  launch: launchUrl,
  child: const MyApp(),
);
```

`OhmyuiLink` also takes an `onPressed`, called in place of opening the address. Inside an `OhmyuiText.rich` a link goes in a `WidgetSpan`, aligned to the baseline, and takes only the space of its text.

## Modals

`showOhmyuiModal` opens a dialog in the center of the screen, on one side or on the full screen. It completes when the dialog closes, with the value passed to `Navigator.pop` or returned by `onConfirmed`:

```dart
final bool? confirmed = await showOhmyuiModal<bool>(
  context: context,
  title: 'Withdraw from the exam?',
  confirmLabel: 'Withdraw',
  confirmVariant: .error,
  onConfirmed: () => true,
  builder: (context) => const OhmyuiText('You can enroll again.'),
);
```

The backdrop, the Escape key and the back gesture of Android close it, unless it is `persistent`.

`showOhmyuiLightbox` opens images over the whole screen, with swipes, thumbnails and a zoom:

```dart
showOhmyuiLightbox(
  context: context,
  images: <OhmyuiLightboxImage>[
    for (final Photo photo in photos)
      OhmyuiLightboxImage(
        image: NetworkImage(photo.url),
        semanticLabel: photo.description,
      ),
  ],
  initialIndex: 2,
);
```

## Notifications

`OhmyuiToastContainer` goes in the `builder` of the application, inside the theme, and draws the toasts above the pages and the dialogs:

```dart
OhmyuiTheme(
  child: MaterialApp(
    builder: (BuildContext context, Widget? child) =>
        OhmyuiToastContainer(position: .bottomEnd, child: child!),
    home: const HomePage(),
  ),
);
```

`ohmyuiToast` shows them from any code, without a context:

```dart
ohmyuiToast.success('Your exam plan is saved.');
ohmyuiToast.error(
  'The file is too large.',
  title: 'Upload failed',
  action: OhmyuiToastAction(label: 'Try again', onPressed: upload),
);
```

A toast closes when its time ends, with its button, with a swipe or with `ohmyuiToast.dismiss`. Its time stops under the mouse and, when it has an action, while a screen reader is on.

## Embedded pages

`OhmyuiEmbed` draws the frame, the loader and the message of a page that does not load. The package has no plugin of its own, so the application passes the web view. This one uses [webview_flutter](https://pub.dev/packages/webview_flutter), which works on Android and iOS:

```dart
class WebPage extends StatefulWidget {
  const WebPage(this.page, {super.key});

  final OhmyuiEmbedPage page;

  @override
  State<WebPage> createState() => _WebPageState();
}

class _WebPageState extends State<WebPage> {
  late final WebViewController _controller = WebViewController()
    ..setJavaScriptMode(JavaScriptMode.unrestricted)
    ..setNavigationDelegate(
      NavigationDelegate(
        onPageFinished: (String url) => widget.page.onLoaded(),
        onWebResourceError: (WebResourceError error) {
          if (error.isForMainFrame ?? true) widget.page.onFailed();
        },
      ),
    )
    ..loadRequest(widget.page.url);

  @override
  Widget build(BuildContext context) => WebViewWidget(controller: _controller);
}
```

```dart
OhmyuiEmbed(
  src: 'https://www.openstreetmap.org/export/embed.html',
  semanticLabel: 'Map of the campus',
  builder: (BuildContext context, OhmyuiEmbedPage page) => WebPage(page),
);
```

- On Android the `AndroidManifest.xml` needs the permission `android.permission.INTERNET`, and `android:usesCleartextTraffic` for an `http` address.
- On iOS an `http` address needs an exception in `NSAppTransportSecurity` of the `Info.plist`. An `https` one needs nothing.

## Files

`OhmyuiFileUpload` draws the area, checks the files and shows how the upload goes. The package has no plugin of its own, so the application opens the picker. This one uses [file_selector](https://pub.dev/packages/file_selector), which works on Android, iOS, the web and the computers:

```dart
Future<List<OhmyuiFile>> pickDocuments() async {
  const XTypeGroup documents = XTypeGroup(
    label: 'Documents',
    // Windows reads the extensions, Android the MIME types too, iOS only the
    // uniform type identifiers.
    extensions: <String>['pdf', 'jpg', 'png'],
    mimeTypes: <String>['application/pdf', 'image/*'],
    uniformTypeIdentifiers: <String>['com.adobe.pdf', 'public.image'],
  );
  final List<XFile> files = await openFiles(
    acceptedTypeGroups: const <XTypeGroup>[documents],
  );
  return <OhmyuiFile>[
    for (final XFile file in files)
      OhmyuiFile(
        name: file.name,
        size: await file.length(),
        type: file.mimeType ?? '',
        source: file,
      ),
  ];
}
```

```dart
OhmyuiFileUpload(
  label: 'Documents',
  accept: const <String>['.pdf', 'image/*'],
  maxSize: 5000000,
  multiple: true,
  items: items,
  pickFiles: pickDocuments,
  onChanged: (List<OhmyuiFileUploadItem> value) =>
      setState(() => items = value),
  onAdded: upload,
);
```

`onAdded` gets the new files: the application uploads them and changes the `status` and the `progress` of their items. `dropBuilder` connects the area to a plugin that takes the files dropped on it, such as [desktop_drop](https://pub.dev/packages/desktop_drop).

## Forms

The fields do not need a form: they have a value, `onChanged` and an error message. In a `Form` of Flutter, a `FormField` connects them:

```dart
FormField<String>(
  initialValue: '',
  validator: (String? email) =>
      email!.contains('@') ? null : 'Write your email address',
  builder: (FormFieldState<String> field) => OhmyuiInput(
    label: 'Email',
    type: .email,
    value: field.value,
    errorMessage: field.errorText ?? '',
    onChanged: field.didChange,
  ),
);
```

The text fields select, copy and paste as the platform does: handles, a magnifier and a menu on the phones, where iOS shows its own menu, and the right button of the mouse on a computer. The names of the actions come from the localizations of Flutter, which are in English without the `flutter_localizations` package.

## Theme

`OhmyuiTheme` goes around the application, and the widgets inside it follow the light or dark theme of the device. `brightness` sets one of the two, `light` and `dark` change the colors, `bodyFontFamily`, `headingFontFamily` and `monoFontFamily` the fonts. The plain texts and icons of the application take the color and the font of the theme too.

```dart
OhmyuiTheme(
  light: OhmyuiColors.light.copyWith(primary: brand),
  dark: OhmyuiColors.dark.copyWith(primary: darkBrand),
  child: const MyApp(),
);
```

A widget of the application reads the current colors with `OhmyuiTheme.of(context).colors`. In a `MaterialApp`, put `OhmyuiTheme` around it: the widgets of both work together.

The code uses the monospace font of the device. On the web Flutter does not see it, so an application that shows code there adds its own font and sets `monoFontFamily`.

## Tokens and colors

`OhmyuiTokens` has the design tokens that do not change with the theme, with the names of the custom properties of the web libraries: `--ohmyui-spacing-4` is `OhmyuiTokens.spacing4`. `OhmyuiColors.light` and `OhmyuiColors.dark` have the colors of the two themes: `--ohmyui-color-text-muted` is `textMuted`.

```dart
import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

const OhmyuiColors colors = OhmyuiColors.light;

final Widget panel = Container(
  padding: const EdgeInsets.all(OhmyuiTokens.spacing4),
  decoration: BoxDecoration(
    color: colors.surfaceDefault,
    borderRadius: BorderRadius.circular(OhmyuiTokens.radiusMd),
    boxShadow: OhmyuiTokens.shadowSm,
  ),
  child: Text(
    'Enrolled',
    style: TextStyle(
      color: colors.textDefault,
      fontFamily: OhmyuiTokens.fontFamilyBody,
      fontSize: OhmyuiTokens.fontSizeMd,
    ),
  ),
);
```

An application changes the colors with `copyWith`. A color that follows another one keeps following it: with a new `primary`, the text and the border of the outlined controls change too.

## Icons

`OhmyuiIcons` has the icons of [Lucide](https://lucide.dev/icons), with the names of the Angular and React packages of Lucide: `circle-check` is `OhmyuiIcons.circleCheck`. A release build keeps only the icons that the application uses.

```dart
const Icon(OhmyuiIcons.circleCheck, size: OhmyuiTokens.iconSizeLg);
```

## Texts

The widgets have their texts in English and Italian and follow the language of the application, the one of its `supportedLocales` that the device asks for. In any other language they are in English. `OhmyuiI18n` sets another language, replaces some texts or adds a language:

```dart
OhmyuiI18n(
  messages: <String, OhmyuiMessages>{
    'it': OhmyuiMessages.it.copyWith(
      badge: OhmyuiMessages.it.badge.copyWith(remove: 'Togli {label}'),
    ),
  },
  child: const HomePage(),
);
```

## License

The package is released under the [Mozilla Public License 2.0](LICENSE). Its fonts keep their licenses, which are in the `fonts` folder: Outfit and Quicksand the SIL Open Font License 1.1, Lucide the ISC License.
