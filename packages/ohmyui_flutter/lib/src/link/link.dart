// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file link.dart
// @description OhmyuiLink: a link to a path of the application or to a site, in
// four color variants and three sizes, with an icon on the external links.

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../icons/icons.dart';
import '../router/router.dart';
import 'inline_link.dart';

/// Kind of an [OhmyuiLink].
enum OhmyuiLinkMode {
  /// Path of the application.
  internal,

  /// Address of another site.
  external,
}

/// Color variant of an [OhmyuiLink].
enum OhmyuiLinkVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Gray of the text.
  neutral,

  /// Lighter gray.
  ghost,
}

/// Size of an [OhmyuiLink].
enum OhmyuiLinkSize {
  /// Small text.
  sm,

  /// Medium text.
  md,

  /// Large text.
  lg,
}

/// Link on its own or, in a [WidgetSpan], inside a text.
///
/// [OhmyuiRouter] opens [href], unless [onPressed] is set.
///
/// ```dart
/// const OhmyuiLink(label: 'Exams', href: '/exams')
/// ```
class OhmyuiLink extends StatelessWidget {
  /// Creates a link.
  const OhmyuiLink({
    super.key,
    required this.label,
    this.href = '',
    this.mode = OhmyuiLinkMode.internal,
    this.variant = OhmyuiLinkVariant.primary,
    this.size = OhmyuiLinkSize.md,
    this.showExternalIcon = true,
    this.onPressed,
  }) : assert(
         href != '' || onPressed != null,
         'A link needs an href or an onPressed.',
       );

  /// Text of the link.
  final String label;

  /// Destination: a path of the application, or an address when [mode] is
  /// [OhmyuiLinkMode.external].
  final String href;

  /// Kind of link.
  final OhmyuiLinkMode mode;

  /// Color variant.
  final OhmyuiLinkVariant variant;

  /// Size of the text and of the icon.
  final OhmyuiLinkSize size;

  /// Whether an external link shows an icon after the text.
  final bool showExternalIcon;

  /// Called when the link is pressed, in place of opening [href].
  final VoidCallback? onPressed;

  bool get _isExternal => mode == OhmyuiLinkMode.external;

  @override
  Widget build(BuildContext context) {
    return InlineLink(
      label: label,
      // An external link opens a new tab of the browser, or another
      // application on a phone, which tells it by itself.
      semanticLabel: _isExternal && kIsWeb
          ? interpolate(
              OhmyuiI18n.of(context).link.opensInNewTab,
              <String, Object>{'label': label},
            )
          : label,
      url: href == '' ? null : Uri.parse(href),
      variant: variant,
      size: size,
      endIcon: _isExternal && showExternalIcon ? OhmyuiIcons.link : null,
      iconScale: 0.875,
      gap: 0.3,
      onPressed: onPressed ?? () => _open(context),
    );
  }

  void _open(BuildContext context) {
    if (_isExternal) {
      openUrl(context, Uri.parse(href));
    } else {
      openPath(context, href);
    }
  }
}
