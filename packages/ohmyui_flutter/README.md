# OhMyUI! - Flutter

`ohmyui_flutter` holds the Flutter widgets of [OhMyUI!](https://github.com/ohmyopensource/ohmyui), the OhMyOpenSource! design system. They are the components of the Angular and React libraries written for Flutter, with the same look, on every platform. They are built on the widgets layer of Flutter, without Material or Cupertino, so they work in any application.

> **In development.** The package is not published yet. It has the design tokens, the colors of the themes, the icons, the fonts and the texts below; the widgets follow, in the order of the Angular library.

## Requirements

- Flutter 3.50 or later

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

`OhmyuiMessages` has the texts of the widgets, in English (`OhmyuiMessages.en`) and Italian (`OhmyuiMessages.it`). `copyWith` replaces some of them.

## License

The package is released under the [Mozilla Public License 2.0](LICENSE). Its fonts keep their licenses, which are in the `fonts` folder: Outfit and Quicksand the SIL Open Font License 1.1, Lucide the ISC License.
