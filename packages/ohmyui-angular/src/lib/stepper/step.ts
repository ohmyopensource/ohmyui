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
 * @file step.ts
 * @description StepComponent (`ohmyui-step`): a step of StepperComponent,
 * with its label, an optional description and icon, its state and the
 * content shown while it is the active step.
 */

import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  inject,
} from '@angular/core';
import type { LucideIconData } from '@lucide/angular';
import { STEPPER_HOST } from './stepper-host';

/**
 * Step of a `ohmyui-stepper`, with its content. The stepper shows the content
 * while the step is active. The content is created once, with the stepper:
 * the values of a form inside it stay when the user moves to another step.
 */
@Component({
  selector: 'ohmyui-step',
  standalone: true,
  imports: [],
  template: '<ng-template><ng-content /></ng-template>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepComponent implements OnChanges {
  private readonly stepper = inject(STEPPER_HOST, { optional: true });

  /** Content of the step, shown by the stepper. */
  @ViewChild(TemplateRef, { static: true }) content!: TemplateRef<unknown>;

  /** Name of the step. */
  @Input() label = '';
  /** Second line under the label. */
  @Input() description = '';
  /** Icon in place of the number of the step. */
  @Input() icon: LucideIconData | null = null;
  /**
   * Whether the step is completed. `null` marks it completed once the user
   * moves past it; `false` keeps a linear stepper from moving past it.
   */
  @Input() completed: boolean | null = null;
  /** Whether the step shows that it is optional. */
  @Input() optional = false;
  /**
   * Error of the step, shown under the label in place of the description.
   * It marks the step with the error icon.
   */
  @Input() errorMessage = '';

  ngOnChanges(changes: SimpleChanges): void {
    const layout = Object.keys(changes).some((name) => name !== 'completed');
    this.stepper?.stepChanged(layout);
  }
}
