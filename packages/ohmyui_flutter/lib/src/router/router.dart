// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file router.dart
// @description OhmyuiRouter, which tells the links of the widgets inside it how
// to open a path of the application and an address outside it.

import 'package:flutter/widgets.dart';

/// Opens the links of the widgets inside it.
///
/// Put it once around the application. [navigate] opens the paths of the
/// application with its router; without it, they open as the named routes of
/// the closest [Navigator]. [launch] opens what is outside the application, such
/// as a site or an email: the package has no plugin of its own, so the
/// application passes the function, usually `launchUrl` of `url_launcher`.
///
/// ```dart
/// OhmyuiRouter(
///   navigate: (BuildContext context, String path) => context.push(path),
///   launch: launchUrl,
///   child: const MyApp(),
/// )
/// ```
class OhmyuiRouter extends InheritedTheme {
  // An InheritedTheme reaches the dialogs and the menus too, which Flutter
  // builds in another place of the tree.

  /// Creates the router of a part of the application.
  const OhmyuiRouter({
    super.key,
    this.navigate,
    this.launch,
    required super.child,
  });

  /// Opens a path of the application. It gets the context of the link.
  final void Function(BuildContext context, String path)? navigate;

  /// Opens an address outside the application.
  final ValueChanged<Uri>? launch;

  @override
  Widget wrap(BuildContext context, Widget child) =>
      OhmyuiRouter(navigate: navigate, launch: launch, child: child);

  // The links read it when they are pressed.
  @override
  bool updateShouldNotify(OhmyuiRouter oldWidget) => false;
}

/// Opens [path] in the application.
void openPath(BuildContext context, String path) {
  final OhmyuiRouter? router = context
      .getInheritedWidgetOfExactType<OhmyuiRouter>();
  if (router?.navigate
      case final void Function(BuildContext, String) navigate) {
    navigate(context, path);
  } else {
    Navigator.of(context).pushNamed(path);
  }
}

/// Opens [url] outside the application.
void openUrl(BuildContext context, Uri url) {
  final OhmyuiRouter? router = context
      .getInheritedWidgetOfExactType<OhmyuiRouter>();
  if (router?.launch case final ValueChanged<Uri> launch) {
    launch(url);
  } else {
    throw FlutterError.fromParts(<DiagnosticsNode>[
      ErrorSummary('No function to open $url.'),
      ErrorHint(
        'Put an OhmyuiRouter around the application and set its launch, for '
        'example to launchUrl of the url_launcher package.',
      ),
    ]);
  }
}
