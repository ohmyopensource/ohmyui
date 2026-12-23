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
 * @file embed.tsx
 * @description Embed (`ohmyui-embed`): an external page in an iframe, such as
 * a map or a video, in a frame with an aspect ratio or a height, with a
 * sandbox level, the permissions of the page, a spinner while it loads and a
 * message with a link when it cannot load. It renders the same HTML as
 * EmbedComponent of the Angular library.
 */

'use client';

import { createElement, useState, useSyncExternalStore, type Ref } from 'react';
import { Frame, LoaderCircle } from 'lucide-react';
import {
  EMBED_SANDBOX,
  embedAllow,
  embedUrl,
  type EmbedSandbox,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

export type { EmbedSandbox } from '@ohmyopensource/ohmyui-core-js';

/** Shape of the frame. */
export type EmbedShape = 'square' | 'rounded';
/** Aspect ratio of the frame; `auto` has a minimum height of 320px. */
export type EmbedRatio = '1/1' | '4/3' | '3/2' | '16/9' | '3/4' | 'auto';
/** Shadow of the frame. */
export type EmbedShadow = 'none' | 'sm' | 'md' | 'lg';

/** Props of Embed. */
export interface EmbedProps {
  /** Address of the page: `http` or `https`. */
  src?: string;
  /** Name of the iframe for screen readers. "Embedded content" when empty. */
  title?: string;
  /** Shape of the frame. */
  shape?: EmbedShape;
  /** Aspect ratio of the frame, unless `height` is set. */
  ratio?: EmbedRatio;
  /** Shadow of the frame. */
  shadow?: EmbedShadow;
  /** Whether the frame has a border. */
  bordered?: boolean;
  /** What the embedded page may do. */
  sandbox?: EmbedSandbox;
  /** Whether the page may use the camera. */
  allowCamera?: boolean;
  /** Whether the page may use the microphone. */
  allowMicrophone?: boolean;
  /** Whether the page may go fullscreen. */
  allowFullscreen?: boolean;
  /** Whether the page may play media on its own. */
  allowAutoplay?: boolean;
  /** Height of the frame in pixels; it replaces the aspect ratio. */
  height?: number;
  /** Whether the browser loads the page only when it nears the viewport. */
  lazy?: boolean;
  /** Message when the page cannot load. A default message when empty. */
  errorMessage?: string;
  /** Called when the page has loaded. */
  onLoaded?: () => void;
  /** Called when the page cannot load. */
  onFailed?: () => void;
  /** Native iframe, while there is one. */
  ref?: Ref<HTMLIFrameElement>;
}

/** How the loading of an iframe ended. */
interface FrameResult {
  frame: string;
  state: 'loaded' | 'error';
}

/** The browser never becomes a server: there is no change to follow. */
const noChanges = () => () => undefined;

/**
 * External page in an iframe, in a frame that keeps its aspect ratio or a
 * fixed height, with a spinner while it loads. Only `http` and `https`
 * addresses are embedded: any other address, such as `javascript:`, shows
 * the message that the content could not be loaded. The page loads lazily
 * by default and runs in a sandbox (`safe`). It fills the width of its
 * container.
 */
export function Embed({
  src = '',
  title = '',
  shape = 'rounded',
  ratio = '16/9',
  shadow = 'none',
  bordered = true,
  sandbox = 'safe',
  allowCamera = false,
  allowMicrophone = false,
  allowFullscreen = true,
  allowAutoplay = false,
  height = 0,
  lazy = true,
  errorMessage = '',
  onLoaded,
  onFailed,
  ref,
}: EmbedProps) {
  const texts = useOhmyuiI18n().messages.embed;
  // The server leaves the iframe out: it would load before React listens.
  const inBrowser = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  const url = inBrowser ? embedUrl(src, document.baseURI) : null;
  const allow = embedAllow({
    camera: allowCamera,
    microphone: allowMicrophone,
    fullscreen: allowFullscreen,
    autoplay: allowAutoplay,
  });

  // The browser reads these attributes only when it loads the page, so a
  // change needs another iframe, which starts loading again.
  const frame = [url, sandbox, allow, lazy].join(' | ');
  const [result, setResult] = useState<FrameResult | null>(null);
  let state: 'loading' | 'loaded' | 'error' = 'loading';
  if (inBrowser ? !url : !src) state = 'error';
  else if (result?.frame === frame) state = result.state;

  /** Shows the page once it has loaded. */
  function handleLoad(): void {
    setResult({ frame, state: 'loaded' });
    onLoaded?.();
  }

  /** Removes the iframe and shows the message when the page cannot load. */
  function handleError(): void {
    setResult({ frame, state: 'error' });
    onFailed?.();
  }

  const classes = classNames({
    'ohmyui-embed': true,
    [`ohmyui-embed--${shape}`]: true,
    [`ohmyui-embed--ratio-${height ? 'auto' : ratio.replace('/', '-')}`]: true,
    [`ohmyui-embed--shadow-${shadow}`]: true,
    [`ohmyui-embed--${state}`]: true,
    'ohmyui-embed--bordered': bordered,
    'ohmyui-embed--fixed': height > 0,
  });

  return createElement(
    'ohmyui-embed',
    null,
    <div className={classes} style={height ? { height } : undefined}>
      {state === 'loading' ? (
        <div className="ohmyui-embed__overlay" aria-hidden="true">
          <LoaderCircle className="ohmyui-embed__spinner" />
          <span className="ohmyui-embed__text">{texts.loading}</span>
        </div>
      ) : null}
      {state === 'error' ? (
        <div className="ohmyui-embed__overlay ohmyui-embed__unavailable">
          <Frame className="ohmyui-embed__icon" />
          <p className="ohmyui-embed__text">
            {errorMessage || texts.unavailable}
          </p>
          {url ? (
            <a
              className="ohmyui-embed__link"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {texts.open}
            </a>
          ) : null}
        </div>
      ) : null}
      {url && state !== 'error' ? (
        <iframe
          key={frame}
          ref={ref}
          className="ohmyui-embed__frame"
          title={title || texts.title}
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox={EMBED_SANDBOX[sandbox] ?? undefined}
          allow={allow || undefined}
          allowFullScreen={allowFullscreen}
          loading={lazy ? 'lazy' : 'eager'}
          src={url}
          onLoad={handleLoad}
          // React hears the errors of an iframe only in the capture phase.
          onErrorCapture={handleError}
        />
      ) : null}
    </div>,
  );
}
