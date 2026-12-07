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
 * @file carousel-slide.ts
 * @description CarouselSlideComponent (`ohmyui-carousel-slide`): a slide of
 * CarouselComponent, a group named after its position, as "2 of 5", and its
 * optional label.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  inject,
  signal,
} from '@angular/core';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';

/**
 * A slide of a carousel, with any content. Screen readers hear it as a
 * slide named after its position, as "2 of 5", after `label` when given.
 */
@Component({
  selector: 'ohmyui-carousel-slide',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './carousel-slide.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ohmyui-carousel-slide',
    role: 'group',
    '[attr.aria-roledescription]': 'roleDescription',
    '[attr.aria-label]': 'name',
  },
})
export class CarouselSlideComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Element of the slide. */
  readonly element: HTMLElement = inject(ElementRef).nativeElement;
  /** Position of the slide, from 1; set by the carousel. */
  readonly position = signal(0);
  /** Number of slides; set by the carousel. */
  readonly count = signal(0);

  /** Name of the slide, said before its position. */
  @Input() label = '';

  /** Kind of the group for screen readers, "slide". */
  get roleDescription(): string {
    return this.i18n.messages().carousel.slide;
  }

  /** Name of the slide for screen readers. */
  get name(): string | null {
    const index = this.position();
    if (!index) return this.label || null;
    const texts = this.i18n.messages().carousel;
    return interpolate(this.label ? texts.slideNamed : texts.slideLabel, {
      name: this.label,
      index,
      count: this.count(),
    });
  }
}
