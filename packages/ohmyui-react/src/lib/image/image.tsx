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
 * @file image.tsx
 * @description Image (`ohmyui-image`): an image in a frame with an aspect
 * ratio, a shape, a border and a shadow, a caption and a long description,
 * that shows a spinner while it loads and a placeholder when it cannot load.
 * It renders the same HTML as ImageComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useId,
  useMemo,
  useRef,
  useState,
  type Ref,
} from 'react';
import { ImageOff, LoaderCircle } from 'lucide-react';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useMissedImageEvents } from '../utils/image-events.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Shape of the frame. */
export type OhmyuiImageShape = 'square' | 'rounded' | 'circle';
/** Aspect ratio of the frame; `auto` follows the image. */
export type OhmyuiImageRatio = '1/1' | '4/3' | '3/2' | '16/9' | '3/4' | 'auto';
/** How the image fills the frame. */
export type OhmyuiImageFit = 'cover' | 'contain';
/** Shadow of the frame. */
export type OhmyuiImageShadow = 'none' | 'sm' | 'md' | 'lg';

/** Props of Image. */
export interface OhmyuiImageProps {
  /** URL of the image. */
  src?: string;
  /** Text alternative. Empty for a decorative image. */
  alt?: string;
  /** Longer description for screen readers. */
  description?: string;
  /** Caption below the image. */
  caption?: string;
  /** Shape of the frame. */
  shape?: OhmyuiImageShape;
  /** Aspect ratio of the frame. */
  ratio?: OhmyuiImageRatio;
  /** How the image fills the frame. */
  fit?: OhmyuiImageFit;
  /** Shadow of the frame. */
  shadow?: OhmyuiImageShadow;
  /** Whether the frame has a border. */
  bordered?: boolean;
  /** Whether the browser loads the image only when it nears the viewport. */
  lazy?: boolean;
  /** Intrinsic width for the browser, such as `800`. */
  width?: string;
  /** Intrinsic height for the browser, such as `600`. */
  height?: string;
  /** Called when the image has loaded. */
  onLoaded?: () => void;
  /** Called when the image cannot load. */
  onFailed?: () => void;
  /** Native image, while there is one. */
  ref?: Ref<HTMLImageElement>;
}

/** How the loading of an image ended. */
interface ImageResult {
  src: string;
  state: 'loaded' | 'error';
}

/**
 * Image in a frame that keeps its aspect ratio while the image loads, with a
 * spinner during loading and a placeholder when the image cannot load. The
 * image fades in once loaded and loads lazily by default. Without `alt` the
 * image is decorative and screen readers skip it. It fills the width of its
 * container.
 */
export function OhmyuiImage({
  src = '',
  alt = '',
  description = '',
  caption = '',
  shape = 'rounded',
  ratio = '16/9',
  fit = 'cover',
  shadow = 'none',
  bordered = false,
  lazy = true,
  width = '',
  height = '',
  onLoaded,
  onFailed,
  ref,
}: OhmyuiImageProps) {
  const texts = useOhmyuiI18n().messages.image;
  const descriptionId = `ohmyui-image-${useId()}-description`;
  const image = useRef<HTMLImageElement>(null);
  const imageRef = useMemo(() => mergeRefs(image, ref), [ref]);
  useMissedImageEvents(image);

  // The result belongs to its address: another image starts loading again.
  const [result, setResult] = useState<ImageResult | null>(null);
  let state: 'loading' | 'loaded' | 'error' = 'error';
  if (src) state = result?.src === src ? result.state : 'loading';

  /** Shows the image once it has loaded. */
  function handleLoad(): void {
    if (state === 'loaded') return;
    setResult({ src, state: 'loaded' });
    onLoaded?.();
  }

  /** Shows the placeholder when the image cannot load. */
  function handleError(): void {
    setResult({ src, state: 'error' });
    onFailed?.();
  }

  const classes = classNames({
    'ohmyui-image': true,
    [`ohmyui-image--${shape}`]: true,
    [`ohmyui-image--ratio-${ratio.replace('/', '-')}`]: true,
    [`ohmyui-image--shadow-${shadow}`]: true,
    [`ohmyui-image--${fit}`]: true,
    [`ohmyui-image--${state}`]: true,
    'ohmyui-image--bordered': bordered,
  });
  const placeholder = (
    <>
      <ImageOff />
      <span className="ohmyui-image__placeholder-text">
        {texts.unavailable}
      </span>
    </>
  );

  return createElement(
    'ohmyui-image',
    null,
    <figure className={classes} role={caption ? undefined : 'none'}>
      <div className="ohmyui-image__frame">
        {state !== 'error' ? (
          <img
            ref={imageRef}
            className="ohmyui-image__img"
            decoding="async"
            src={src}
            alt={alt}
            loading={lazy ? 'lazy' : 'eager'}
            width={width || undefined}
            height={height || undefined}
            aria-describedby={description ? descriptionId : undefined}
            onLoad={handleLoad}
            onError={handleError}
          />
        ) : null}
        {state === 'loading' ? (
          <div className="ohmyui-image__overlay" aria-hidden="true">
            <LoaderCircle className="ohmyui-image__spinner" />
          </div>
        ) : null}
        {state === 'error' && alt ? (
          <div
            className="ohmyui-image__overlay ohmyui-image__placeholder"
            role="img"
            aria-label={`${alt}, ${texts.unavailable}`}
          >
            {placeholder}
          </div>
        ) : null}
        {state === 'error' && !alt ? (
          <div
            className="ohmyui-image__overlay ohmyui-image__placeholder"
            aria-hidden="true"
          >
            {placeholder}
          </div>
        ) : null}
      </div>
      {description ? (
        <span className="ohmyui-image__description" id={descriptionId}>
          {description}
        </span>
      ) : null}
      {caption ? (
        <figcaption className="ohmyui-image__caption">{caption}</figcaption>
      ) : null}
    </figure>,
  );
}
