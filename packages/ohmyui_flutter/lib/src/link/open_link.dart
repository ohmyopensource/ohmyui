// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file open_link.dart
// @description Opens the destination of the items that can be links, such as
// the pages of a breadcrumb and the items of a menu.

import 'package:flutter/widgets.dart';

import '../router/router.dart';
import 'link.dart';

/// Opens [href] as an [OhmyuiLink] of the same [mode] does.
void openLink(BuildContext context, String href, OhmyuiLinkMode mode) =>
    switch (mode) {
      OhmyuiLinkMode.internal => openPath(context, href),
      OhmyuiLinkMode.external => openUrl(context, Uri.parse(href)),
    };
