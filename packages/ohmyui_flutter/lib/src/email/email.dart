// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file email.dart
// @description OhmyuiEmail: a link that starts an email, with an envelope icon
// and a prefilled subject and body, in four color variants and three sizes.

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../link/inline_link.dart';
import '../link/link.dart';
import '../router/router.dart';
import 'mailto.dart';

/// Link that starts an email to an address.
///
/// The `launch` of [OhmyuiRouter] opens it. Screen readers always read the full
/// address, after the label when there is one.
///
/// ```dart
/// const OhmyuiEmail(email: 'info@example.com', subject: 'Exam dates')
/// ```
class OhmyuiEmail extends StatelessWidget {
  /// Creates an email link.
  const OhmyuiEmail({
    super.key,
    required this.email,
    this.label = '',
    this.subject = '',
    this.body = '',
    this.variant = OhmyuiLinkVariant.primary,
    this.size = OhmyuiLinkSize.md,
    this.showIcon = true,
    this.underline = true,
  });

  /// Address, also shown when [label] is empty.
  final String email;

  /// Text shown instead of the address.
  final String label;

  /// Subject of the email.
  final String subject;

  /// Body of the email.
  final String body;

  /// Color variant.
  final OhmyuiLinkVariant variant;

  /// Size of the text and of the icon.
  final OhmyuiLinkSize size;

  /// Whether the envelope icon is shown.
  final bool showIcon;

  /// Whether the text is underlined under the mouse.
  final bool underline;

  @override
  Widget build(BuildContext context) {
    final OhmyuiEmailMessages texts = OhmyuiI18n.of(context).email;
    final Uri url = mailtoUri(email, subject: subject, body: body);
    return InlineLink(
      label: label == '' ? email : label,
      semanticLabel: interpolate(
        label == '' ? texts.send : texts.sendLabeled,
        <String, Object>{'label': label, 'email': email},
      ),
      url: url,
      variant: variant,
      size: size,
      startIcon: showIcon ? OhmyuiIcons.mail : null,
      iconScale: 1,
      gap: 0.35,
      underline: underline,
      onPressed: () => openUrl(context, url),
    );
  }
}
