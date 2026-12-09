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
 * @file embed.ts
 * @description EmbedComponent (`ohmyui-embed`): an external page in an
 * iframe, such as a map or a video, in a frame with an aspect ratio or a
 * height, with a sandbox level, the permissions of the page, a spinner while
 * it loads and a message with a link when it cannot load. The iframe is
 * created in code, because Angular does not bind `sandbox` and `allow` in a
 * template.
 */

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  PLATFORM_ID,
  Renderer2,
  SimpleChanges,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  LucideDynamicIcon,
  LucideFrame,
  LucideIconData,
  LucideLoaderCircle,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';

/** Shape of the frame. */
export type EmbedShape = 'square' | 'rounded';

/** Aspect ratio of the frame; `auto` has a minimum height of 320px. */
export type EmbedRatio = '1/1' | '4/3' | '3/2' | '16/9' | '3/4' | 'auto';

/** Shadow of the frame. */
export type EmbedShadow = 'none' | 'sm' | 'md' | 'lg';

/** Loading state of the page. */
export type EmbedState = 'loading' | 'loaded' | 'error';

/**
 * What the embedded page may do: `strict` nothing, `safe` run scripts with
 * its own origin, `forms` and `popups` also send forms or open windows,
 * `full` everything a page may need, `none` no sandbox at all.
 */
export type EmbedSandbox =
  'strict' | 'safe' | 'forms' | 'popups' | 'full' | 'none';

const SAFE = ['allow-same-origin', 'allow-scripts'];

const SANDBOX: Record<EmbedSandbox, string | null> = {
  strict: '',
  safe: SAFE.join(' '),
  forms: [...SAFE, 'allow-forms'].join(' '),
  popups: [...SAFE, 'allow-popups'].join(' '),
  full: [
    ...SAFE,
    'allow-forms',
    'allow-popups',
    'allow-pointer-lock',
    'allow-top-navigation',
  ].join(' '),
  none: null,
};

/** Inputs that need a new iframe: the browser reads them only on loading. */
const FRAME_INPUTS = [
  'src',
  'sandbox',
  'allowCamera',
  'allowMicrophone',
  'allowFullscreen',
  'allowAutoplay',
  'lazy',
];

/**
 * External page in an iframe, in a frame that keeps its aspect ratio or a
 * fixed height, with a spinner while it loads. Only `http` and `https`
 * addresses are embedded: any other address, such as `javascript:`, shows
 * the message that the content could not be loaded. The page loads lazily
 * by default and runs in a sandbox (`safe`). It fills the width of its
 * container.
 */
@Component({
  selector: 'ohmyui-embed',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './embed.html',
  styleUrl: './embed.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class EmbedComponent implements OnChanges {
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);
  private readonly i18n = inject(OhmyuiI18n);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Frame that holds the iframe. */
  @ViewChild('root', { static: true })
  private readonly root?: ElementRef<HTMLElement>;
  /** Current iframe. */
  private frame: HTMLIFrameElement | null = null;
  /** Removes the listeners of the current iframe. */
  private unlisten: (() => void)[] = [];

  /** Icon of the loading state. */
  readonly loaderIcon: LucideIconData = LucideLoaderCircle.icon;
  /** Icon of the message when the page cannot load. */
  readonly unavailableIcon: LucideIconData = LucideFrame.icon;

  /** Address of the page: `http` or `https`. */
  @Input() src = '';
  /** Name of the iframe for screen readers. "Embedded content" when empty. */
  @Input() title = '';
  /** Shape of the frame. */
  @Input() shape: EmbedShape = 'rounded';
  /** Aspect ratio of the frame, unless `height` is set. */
  @Input() ratio: EmbedRatio = '16/9';
  /** Shadow of the frame. */
  @Input() shadow: EmbedShadow = 'none';
  /** Whether the frame has a border. */
  @Input() bordered = true;
  /** What the embedded page may do. */
  @Input() sandbox: EmbedSandbox = 'safe';
  /** Whether the page may use the camera. */
  @Input() allowCamera = false;
  /** Whether the page may use the microphone. */
  @Input() allowMicrophone = false;
  /** Whether the page may go fullscreen. */
  @Input() allowFullscreen = true;
  /** Whether the page may play media on its own. */
  @Input() allowAutoplay = false;
  /** Height of the frame in pixels; it replaces the aspect ratio. */
  @Input() height = 0;
  /** Whether the browser loads the page only when it nears the viewport. */
  @Input() lazy = true;
  /** Message when the page cannot load. A default message when empty. */
  @Input() errorMessage = '';

  /** Emits when the page has loaded. */
  @Output() loaded = new EventEmitter<void>();
  /** Emits when the page cannot load. */
  @Output() failed = new EventEmitter<void>();

  /** Loading state of the page. */
  readonly state = signal<EmbedState>('error');

  /** Address of the page once checked, or null when it cannot be embedded. */
  url: string | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.unmount());
  }

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['embed'] {
    return this.i18n.messages().embed;
  }

  /** Name of the iframe. */
  get frameTitle(): string {
    return this.title || this.texts.title;
  }

  /** Message when the page cannot load. */
  get unavailableText(): string {
    return this.errorMessage || this.texts.unavailable;
  }

  /** Value of the `sandbox` attribute, or null without a sandbox. */
  get sandboxAttr(): string | null {
    return SANDBOX[this.sandbox];
  }

  /** Value of the `allow` attribute. */
  get allowAttr(): string {
    return [
      this.allowCamera ? 'camera' : '',
      this.allowMicrophone ? 'microphone' : '',
      this.allowFullscreen ? 'fullscreen' : '',
      this.allowAutoplay ? 'autoplay' : '',
    ]
      .filter(Boolean)
      .join('; ');
  }

  /** Classes of the frame. */
  get classes(): Record<string, boolean> {
    const ratio = this.height ? 'auto' : this.ratio;
    return {
      [`ohmyui-embed--${this.shape}`]: true,
      [`ohmyui-embed--ratio-${ratio.replace('/', '-')}`]: true,
      [`ohmyui-embed--shadow-${this.shadow}`]: true,
      [`ohmyui-embed--${this.state()}`]: true,
      'ohmyui-embed--bordered': this.bordered,
      'ohmyui-embed--fixed': this.height > 0,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) this.url = this.checkUrl(this.src);
    if (FRAME_INPUTS.some((name) => changes[name])) {
      this.mount();
    } else if (changes['title'] && this.frame) {
      this.renderer.setAttribute(this.frame, 'title', this.frameTitle);
    }
  }

  /** Shows the page once it has loaded. */
  onLoad(): void {
    this.state.set('loaded');
    this.loaded.emit();
  }

  /** Removes the iframe and shows the message when the page cannot load. */
  onError(): void {
    this.unmount();
    this.state.set('error');
    this.failed.emit();
  }

  /**
   * Replaces the iframe. The sandbox and the permissions are set before the
   * address, so they apply from the first load. On the server only the state
   * is set.
   */
  private mount(): void {
    this.unmount();
    this.state.set(this.url ? 'loading' : 'error');
    const root = this.root?.nativeElement;
    if (!this.url || !root || !this.browser) return;
    const frame: HTMLIFrameElement = this.renderer.createElement('iframe');
    const attributes: Record<string, string | null> = {
      class: 'ohmyui-embed__frame',
      title: this.frameTitle,
      referrerpolicy: 'strict-origin-when-cross-origin',
      sandbox: this.sandboxAttr,
      allow: this.allowAttr || null,
      allowfullscreen: this.allowFullscreen ? '' : null,
      loading: this.lazy ? 'lazy' : 'eager',
      src: this.url,
    };
    for (const [name, value] of Object.entries(attributes)) {
      if (value !== null) this.renderer.setAttribute(frame, name, value);
    }
    this.unlisten = [
      this.renderer.listen(frame, 'load', () => this.onLoad()),
      this.renderer.listen(frame, 'error', () => this.onError()),
    ];
    this.renderer.appendChild(root, frame);
    this.frame = frame;
  }

  /** Removes the current iframe and its listeners. */
  private unmount(): void {
    this.unlisten.forEach((unlisten) => unlisten());
    this.unlisten = [];
    if (this.frame) {
      this.renderer.removeChild(this.frame.parentNode, this.frame);
      this.frame = null;
    }
  }

  /** The absolute address when it uses `http` or `https`, otherwise null. */
  private checkUrl(src: string): string | null {
    if (!src) return null;
    try {
      const url = new URL(src, this.document.baseURI);
      return url.protocol === 'https:' || url.protocol === 'http:'
        ? url.href
        : null;
    } catch {
      return null;
    }
  }
}
