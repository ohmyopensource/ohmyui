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
 * @file stepper-host.ts
 * @description Injection token through which StepComponent tells the
 * StepperComponent that contains it that its inputs changed.
 */

import { InjectionToken } from '@angular/core';

/** Stepper that shows the steps projected into it. */
export interface StepperHost {
  /**
   * Shows a step again after a change of its inputs. `layout` is true when
   * the change can alter the width of the step.
   */
  stepChanged(layout: boolean): void;
}

/** Stepper that contains a step. */
export const STEPPER_HOST = new InjectionToken<StepperHost>('STEPPER_HOST');
