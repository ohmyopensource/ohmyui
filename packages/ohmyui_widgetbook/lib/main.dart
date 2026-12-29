// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file main.dart
// @description Widgetbook of the Flutter widgets of OhMyUI!: the widgets in
// every variant and state, with the screen of a phone, the theme, the language
// and the size of the text chosen in the side panel.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import 'src/use_cases/accordion.dart';
import 'src/use_cases/alert.dart';
import 'src/use_cases/avatar.dart';
import 'src/use_cases/avatar_group.dart';
import 'src/use_cases/avatar_profile_panel.dart';
import 'src/use_cases/badge.dart';
import 'src/use_cases/breadcrumb.dart';
import 'src/use_cases/button.dart';
import 'src/use_cases/calendar.dart';
import 'src/use_cases/card.dart';
import 'src/use_cases/carousel.dart';
import 'src/use_cases/chat_composer.dart';
import 'src/use_cases/chat_message.dart';
import 'src/use_cases/chat_thread.dart';
import 'src/use_cases/checkbox.dart';
import 'src/use_cases/code_block.dart';
import 'src/use_cases/color_picker.dart';
import 'src/use_cases/combobox.dart';
import 'src/use_cases/command_palette.dart';
import 'src/use_cases/context_menu.dart';
import 'src/use_cases/conversation_item.dart';
import 'src/use_cases/copy_button.dart';
import 'src/use_cases/data_table.dart';
import 'src/use_cases/date_picker.dart';
import 'src/use_cases/date_time_picker.dart';
import 'src/use_cases/description_list.dart';
import 'src/use_cases/divider.dart';
import 'src/use_cases/dropdown_menu.dart';
import 'src/use_cases/email.dart';
import 'src/use_cases/embed.dart';
import 'src/use_cases/empty_state.dart';
import 'src/use_cases/fab.dart';
import 'src/use_cases/file_upload.dart';
import 'src/use_cases/filter.dart';
import 'src/use_cases/image.dart';
import 'src/use_cases/input.dart';
import 'src/use_cases/kbd.dart';
import 'src/use_cases/lightbox.dart';
import 'src/use_cases/link.dart';
import 'src/use_cases/list.dart';
import 'src/use_cases/modal.dart';
import 'src/use_cases/number_input.dart';
import 'src/use_cases/otp.dart';
import 'src/use_cases/pagination.dart';
import 'src/use_cases/popover.dart';
import 'src/use_cases/progress.dart';
import 'src/use_cases/qr_code.dart';
import 'src/use_cases/radio_group.dart';
import 'src/use_cases/rating.dart';
import 'src/use_cases/reactions.dart';
import 'src/use_cases/relative_time.dart';
import 'src/use_cases/select.dart';
import 'src/use_cases/skeleton.dart';
import 'src/use_cases/slider.dart';
import 'src/use_cases/speed_dial.dart';
import 'src/use_cases/spinner.dart';
import 'src/use_cases/stepper.dart';
import 'src/use_cases/switch.dart';
import 'src/use_cases/table.dart';
import 'src/use_cases/tabs.dart';
import 'src/use_cases/tag_input.dart';
import 'src/use_cases/text.dart';
import 'src/use_cases/time_picker.dart';
import 'src/use_cases/timeline.dart';
import 'src/use_cases/toast.dart';
import 'src/use_cases/toggle_group.dart';
import 'src/use_cases/tooltip.dart';
import 'src/use_cases/tree_view.dart';
import 'src/use_cases/typing_indicator.dart';
import 'src/use_cases/virtual_list.dart';

void main() => runApp(const OhmyuiWidgetbook());

/// Catalog of the widgets.
class OhmyuiWidgetbook extends StatelessWidget {
  /// Creates the catalog.
  const OhmyuiWidgetbook({super.key});

  @override
  Widget build(BuildContext context) {
    return Widgetbook(
      appBuilder: _buildApp,
      addons: <WidgetbookAddon<dynamic>>[
        ViewportAddon(<ViewportData>[
          Viewports.none,
          ...IosViewports.phones,
          ...AndroidViewports.phones,
        ]),
        ThemeAddon<Brightness>(
          themes: const <WidgetbookTheme<Brightness>>[
            WidgetbookTheme<Brightness>(name: 'Light', data: Brightness.light),
            WidgetbookTheme<Brightness>(name: 'Dark', data: Brightness.dark),
          ],
          themeBuilder: _buildTheme,
        ),
        LocalizationAddon(
          locales: const <Locale>[Locale('en'), Locale('it')],
          localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
            DefaultWidgetsLocalizations.delegate,
          ],
        ),
        TextScaleAddon(min: 1, max: 2, divisions: 4),
      ],
      directories: <WidgetbookNode>[
        WidgetbookFolder(
          name: 'Components',
          children: <WidgetbookNode>[
            accordionComponent,
            alertComponent,
            avatarComponent,
            avatarGroupComponent,
            avatarProfilePanelComponent,
            badgeComponent,
            breadcrumbComponent,
            buttonComponent,
            calendarComponent,
            cardComponent,
            cardMinimalComponent,
            cardNavComponent,
            cardReviewComponent,
            cardSimpleComponent,
            cardStatComponent,
            cardStatusComponent,
            cardTeamComponent,
            carouselComponent,
            chatComposerComponent,
            chatMessageComponent,
            chatThreadComponent,
            checkboxComponent,
            checkboxGroupComponent,
            codeBlockComponent,
            colorPickerComponent,
            comboboxComponent,
            commandPaletteComponent,
            contextMenuComponent,
            conversationItemComponent,
            copyButtonComponent,
            dataTableComponent,
            datePickerComponent,
            dateTimePickerComponent,
            descriptionListComponent,
            dividerComponent,
            dropdownMenuComponent,
            emailComponent,
            embedComponent,
            emptyStateComponent,
            fabComponent,
            fileUploadComponent,
            filterComponent,
            imageComponent,
            inputComponent,
            kbdComponent,
            lightboxComponent,
            linkComponent,
            listComponent,
            modalComponent,
            numberInputComponent,
            otpComponent,
            paginationComponent,
            popoverComponent,
            progressComponent,
            qrCodeComponent,
            radioGroupComponent,
            ratingComponent,
            reactionsComponent,
            relativeTimeComponent,
            selectComponent,
            skeletonComponent,
            skeletonPresetsComponent,
            sliderComponent,
            speedDialComponent,
            spinnerComponent,
            stepperComponent,
            switchComponent,
            tableComponent,
            tabsComponent,
            tagInputComponent,
            textComponent,
            timePickerComponent,
            timelineComponent,
            toastComponent,
            toggleGroupComponent,
            tooltipComponent,
            treeViewComponent,
            typingIndicatorComponent,
            virtualListComponent,
          ],
        ),
      ],
    );
  }
}

/// Application around a widget, without Material or Cupertino.
Widget _buildApp(BuildContext context, Widget child) {
  return WidgetsApp(
    color: OhmyuiColors.light.primary.strong,
    debugShowCheckedModeBanner: false,
    pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) {
      return PageRouteBuilder<T>(
        settings: settings,
        pageBuilder: (BuildContext context, _, _) => builder(context),
      );
    },
    home: child,
  );
}

/// Theme chosen in the side panel, on the background of a page, with the toasts
/// above it. The links do not open anything.
Widget _buildTheme(BuildContext context, Brightness brightness, Widget child) {
  return OhmyuiTheme(
    brightness: brightness,
    child: OhmyuiToastContainer(
      child: Builder(
        builder: (BuildContext context) {
          return SizedBox.expand(
            child: ColoredBox(
              color: OhmyuiTheme.of(context).colors.surfaceSubtle,
              child: SafeArea(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(OhmyuiTokens.spacing6),
                  child: Align(
                    alignment: AlignmentDirectional.topStart,
                    child: OhmyuiRouter(
                      navigate: (BuildContext context, String path) {},
                      launch: (Uri url) {},
                      child: child,
                    ),
                  ),
                ),
              ),
            ),
          );
        },
      ),
    ),
  );
}
