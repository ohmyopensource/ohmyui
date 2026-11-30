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
 * @file image.ts
 * @description ImageComponent (`ohmyui-image`): an image in a frame with an
 * aspect ratio, a shape, a border and a shadow, a caption and a long
 * description, that shows a spinner while it loads and a placeholder when it
 * cannot load.
 */

import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';
import {
  LucideDynamicIcon,
  LucideIconData,
  LucideImageOff,
  LucideLoaderCircle,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';

/** Shape of the frame. */
export type ImageShape = 'square' | 'rounded' | 'circle';

/** Aspect ratio of the frame; `auto` follows the image. */
export type ImageRatio = '1/1' | '4/3' | '3/2' | '16/9' | '3/4' | 'auto';

/** How the image fills the frame. */
export type ImageFit = 'cover' | 'contain';

/** Shadow of the frame. */
export type ImageShadow = 'none' | 'sm' | 'md' | 'lg';

/** Loading state of the image. */
export type ImageState = 'loading' | 'loaded' | 'error';

let nextImageId = 0;

/**
 * Image in a frame that keeps its aspect ratio while the image loads, with a
 * spinner during loading and a placeholder when the image cannot load. The
 * image fades in once loaded and loads lazily by default. Without `alt` the
 * image is decorative and screen readers skip it. It fills the width of its
 * container.
 */
@Component({
  selector: 'ohmyui-image',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './image.html',
  styleUrl: './image.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);

  /** Icon of the loading state. */
  readonly loaderIcon: LucideIconData = LucideLoaderCircle.icon;
  /** Icon of the placeholder. */
  readonly placeholderIcon: LucideIconData = LucideImageOff.icon;
  /** Id of the long description. */
  readonly descriptionId = `ohmyui-image-${++nextImageId}-description`;

  /** URL of the image. */
  @Input() src = '';
  /** Text alternative. Empty for a decorative image. */
  @Input() alt = '';
  /** Longer description for screen readers. */
  @Input() description = '';
  /** Caption below the image. */
  @Input() caption = '';
  /** Shape of the frame. */
  @Input() shape: ImageShape = 'rounded';
  /** Aspect ratio of the frame. */
  @Input() ratio: ImageRatio = '16/9';
  /** How the image fills the frame. */
  @Input() fit: ImageFit = 'cover';
  /** Shadow of the frame. */
  @Input() shadow: ImageShadow = 'none';
  /** Whether the frame has a border. */
  @Input() bordered = false;
  /** Whether the browser loads the image only when it nears the viewport. */
  @Input() lazy = true;
  /** Intrinsic width for the browser, such as `800`. */
  @Input() width = '';
  /** Intrinsic height for the browser, such as `600`. */
  @Input() height = '';

  /** Emits when the image has loaded. */
  @Output() loaded = new EventEmitter<void>();
  /** Emits when the image cannot load. */
  @Output() failed = new EventEmitter<void>();

  /** Loading state of the image. */
  readonly state = signal<ImageState>('error');

  /** Text of the placeholder. */
  get unavailableText(): string {
    return this.i18n.messages().image.unavailable;
  }

  /** Classes of the frame. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-image--${this.shape}`]: true,
      [`ohmyui-image--ratio-${this.ratio.replace('/', '-')}`]: true,
      [`ohmyui-image--shadow-${this.shadow}`]: true,
      [`ohmyui-image--${this.fit}`]: true,
      [`ohmyui-image--${this.state()}`]: true,
      'ohmyui-image--bordered': this.bordered,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) this.state.set(this.src ? 'loading' : 'error');
  }

  /** Shows the image once it has loaded. */
  onLoad(): void {
    this.state.set('loaded');
    this.loaded.emit();
  }

  /** Shows the placeholder when the image cannot load. */
  onError(): void {
    this.state.set('error');
    this.failed.emit();
  }
}
