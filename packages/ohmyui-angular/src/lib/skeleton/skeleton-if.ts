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
 * @file skeleton-if.ts
 * @description SkeletonIfDirective (`*ohmyuiSkeleton`): a structural directive
 * that shows a skeleton while a condition is true and the content of its
 * element once the condition turns false.
 */

import {
  Directive,
  Input,
  OnChanges,
  TemplateRef,
  ViewContainerRef,
  inject,
} from '@angular/core';
import { SkeletonComponent } from './skeleton';

/**
 * Shows a skeleton while the condition is true and the element once it is
 * false. The skeleton is the given template, or three lines of text without
 * one:
 *
 * ```html
 * <article *ohmyuiSkeleton="loading(); skeleton: articleSkeleton">
 *   {{ article().title }}
 * </article>
 * <ng-template #articleSkeleton>
 *   <ohmyui-skeleton variant="text" [count]="4" />
 * </ng-template>
 * ```
 */
@Directive({
  selector: '[ohmyuiSkeleton]',
  standalone: true,
})
export class SkeletonIfDirective implements OnChanges {
  private readonly content = inject(TemplateRef<unknown>);
  private readonly container = inject(ViewContainerRef);
  private shown: TemplateRef<unknown> | 'default' | null = null;

  /** Whether the content is loading: true shows the skeleton. */
  @Input() ohmyuiSkeleton = true;
  /** Template shown while loading, in place of three lines of text. */
  @Input() ohmyuiSkeletonSkeleton: TemplateRef<unknown> | null = null;

  ngOnChanges(): void {
    const next = this.ohmyuiSkeleton
      ? (this.ohmyuiSkeletonSkeleton ?? 'default')
      : this.content;
    if (next === this.shown) return;
    this.container.clear();
    if (next === 'default') {
      const skeleton = this.container.createComponent(SkeletonComponent);
      skeleton.setInput('count', 3);
    } else {
      this.container.createEmbeddedView(next);
    }
    this.shown = next;
  }
}
