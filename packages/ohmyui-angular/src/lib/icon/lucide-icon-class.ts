/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file lucide-icon-class.ts
 * @description Type of the Lucide icon classes held by the module-level maps
 * of icons. Shared by Alert, CardStatus, ChatMessage, FileUpload and Toast.
 */

import type { LucideIconData } from '@lucide/angular';

/**
 * A Lucide icon class, such as `LucideInfo`, with its data in the static
 * `icon`. A map of icons at module level holds the classes and reads `icon`
 * where it is used: a property read at module level is code that bundlers
 * must keep, so the icons would end up in the bundle of an application that
 * does not use the component.
 */
export interface LucideIconClass {
  readonly icon: LucideIconData;
}
