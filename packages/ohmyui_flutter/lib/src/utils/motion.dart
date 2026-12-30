// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file motion.dart
// @description Whether the user reduces the motion of the interface.

import 'package:flutter/widgets.dart';

/// Whether the user asks the device to reduce the motion. Android and iOS tell
/// it with two different settings.
bool reducesMotionOf(BuildContext context) =>
    MediaQuery.disableAnimationsOf(context) ||
    MediaQuery.reduceMotionOf(context);
