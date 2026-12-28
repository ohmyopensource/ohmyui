// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file i18n.dart
// @description OhmyuiI18n, which sets the language of the texts of the widgets
// inside it and replaces some of them. Without it, the texts are in the
// language of the application, or in English when the library does not have it.

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import 'messages.dart';

/// Language of the texts of the widgets inside it.
///
/// The widgets already follow the [Locale] of the application: this widget is
/// needed only to set another language, to replace some texts or to add a
/// language.
///
/// ```dart
/// OhmyuiI18n(
///   messages: <String, OhmyuiMessages>{
///     'it': OhmyuiMessages.it.copyWith(
///       badge: OhmyuiMessages.it.badge.copyWith(remove: 'Togli {label}'),
///     ),
///   },
///   child: const HomePage(),
/// )
/// ```
class OhmyuiI18n extends InheritedTheme {
  // An InheritedTheme reaches the menus and the dialogs too, which Flutter
  // builds in another place of the tree.

  /// Creates the language of a part of the application.
  const OhmyuiI18n({
    super.key,
    this.locale,
    this.messages = const <String, OhmyuiMessages>{},
    required super.child,
  });

  /// Language of the texts. When null, the one of the application.
  final Locale? locale;

  /// Texts that replace the ones of the library, by language code.
  final Map<String, OhmyuiMessages> messages;

  /// Texts in the language of [context], or in English when the language has no
  /// texts.
  static OhmyuiMessages of(BuildContext context) {
    final OhmyuiI18n? i18n = context
        .dependOnInheritedWidgetOfExactType<OhmyuiI18n>();
    final Locale? locale = i18n?.locale ?? Localizations.maybeLocaleOf(context);
    return _messagesOf(i18n, locale?.languageCode) ??
        _messagesOf(i18n, 'en') ??
        OhmyuiMessages.en;
  }

  static OhmyuiMessages? _messagesOf(OhmyuiI18n? i18n, String? language) =>
      i18n?.messages[language] ?? OhmyuiMessages.byLanguage[language];

  @override
  Widget wrap(BuildContext context, Widget child) =>
      OhmyuiI18n(locale: locale, messages: messages, child: child);

  @override
  bool updateShouldNotify(OhmyuiI18n oldWidget) =>
      locale != oldWidget.locale || !mapEquals(messages, oldWidget.messages);
}
