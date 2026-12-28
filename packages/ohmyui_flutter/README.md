# OhMyUI! - Flutter

`ohmyui_flutter` holds the Flutter widgets of [OhMyUI!](https://github.com/ohmyopensource/ohmyui), the OhMyOpenSource! design system. They are the components of the Angular and React libraries written for Flutter, with the same look, on every platform. They are built on the widgets layer of Flutter, without Material or Cupertino, so they work in any application.

> **In development.** The package is not published yet, and the widgets below are the ones ready so far. The others follow, in the order of the Angular library.

## Requirements

- Flutter 3.50 or later

## Widgets

| Widget         | What it is                                                                      |
| -------------- | ------------------------------------------------------------------------------- |
| `OhmyuiBadge`  | Label, counter or status dot, with an icon and a remove button                  |
| `OhmyuiButton` | Button with a label, an icon or both, and a loading and a succeeded state       |
| `OhmyuiText`   | Typography scale, from display to caption, with colors, gradient and truncation |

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

## Theme

`OhmyuiTheme` goes around the application, and the widgets inside it follow the light or dark theme of the device. `brightness` sets one of the two, `light` and `dark` change the colors, `bodyFontFamily` and `headingFontFamily` the fonts. The plain texts and icons of the application take the color and the font of the theme too.

```dart
OhmyuiTheme(
  light: OhmyuiColors.light.copyWith(primary: brand),
  dark: OhmyuiColors.dark.copyWith(primary: darkBrand),
  child: const MyApp(),
);
```

A widget of the application reads the current colors with `OhmyuiTheme.of(context).colors`. In a `MaterialApp`, put `OhmyuiTheme` around it: the widgets of both work together.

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
