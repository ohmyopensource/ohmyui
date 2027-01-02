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
 * @file qr-code.tsx
 * @description QrCode (`ohmyui-qr-code`): a QR code generated in SVG from a
 * text, dark on light in both themes, with square, rounded or dotted modules,
 * three shapes of finder patterns, colored finder patterns or modules, a logo
 * in the center, a frame, a caption and buttons to download it and to copy it,
 * in eight colors and three sizes. It renders the same HTML as QrCodeComponent
 * of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  copyImage,
  downloadBlob,
  drawQrCode,
  interpolate,
  qrColors,
  qrImageBlob,
  qrSvgText,
  type QrErrorCorrection,
  type QrEyeShape,
  type QrImage,
  type QrImageFormat,
  type QrModuleShape,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiButton } from '../button/button.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';

/** Color of the frame and of the colored parts of the code. */
export type OhmyuiQrCodeVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Width of the code. */
export type OhmyuiQrCodeSize = 'sm' | 'md' | 'lg';
/**
 * Error correction level: the code can still be read with about 7% (`L`), 15%
 * (`M`), 25% (`Q`) or 30% (`H`) of it damaged or covered.
 */
export type OhmyuiQrCodeErrorCorrection = QrErrorCorrection;
/** Shape of the data modules: squares, rounded shapes or dots. */
export type OhmyuiQrCodeModuleShape = QrModuleShape;
/** Shape of the three finder patterns in the corners. */
export type OhmyuiQrCodeEyeShape = QrEyeShape;
/**
 * Parts of the code in the dark tone of `variant`: none, the finder patterns,
 * or the whole code.
 */
export type OhmyuiQrCodeColored = 'none' | 'eyes' | 'all';
/** Format of the downloaded file. */
export type OhmyuiQrCodeFormat = QrImageFormat;

/** Functions that export a code, given by `handleRef`. */
export interface OhmyuiQrCodeHandle {
  /** The code as a standalone SVG document, empty when there is no code. */
  toSvg: () => string;
  /** The code as an image file, a PNG of at least 1024 pixels by default. */
  toBlob: (format?: OhmyuiQrCodeFormat) => Promise<Blob>;
  /** Downloads the code as a file, in `downloadFormat` by default. */
  download: (format?: OhmyuiQrCodeFormat) => Promise<void>;
  /** Copies the code to the clipboard as a PNG image, during a click. */
  copy: () => Promise<void>;
}

/** Props of QrCode. */
export interface OhmyuiQrCodeProps {
  /** Text in the code. */
  value?: string;
  /** Error correction level; `H` when there is a logo. */
  errorCorrection?: OhmyuiQrCodeErrorCorrection;
  /** Color of the frame and of the colored parts of the code. */
  variant?: OhmyuiQrCodeVariant;
  /** Parts of the code in the dark tone of `variant`. */
  colored?: OhmyuiQrCodeColored;
  /** Shape of the data modules. */
  moduleShape?: OhmyuiQrCodeModuleShape;
  /** Shape of the three finder patterns. */
  eyeShape?: OhmyuiQrCodeEyeShape;
  /** Width of the code. */
  size?: OhmyuiQrCodeSize;
  /** Whether the code sits in a frame, with the caption and the buttons. */
  framed?: boolean;
  /** Text under the code. */
  caption?: string;
  /**
   * Address of an image shown in the center of the code. For the downloaded and
   * copied PNG the image must come from the same site, a `data:` address or a
   * server that allows it (CORS).
   */
  logo?: string;
  /** Part of the side of the code taken by the logo, from 0.1 to 0.3. */
  logoSize?: number;
  /** Whether a button downloads the code. */
  downloadable?: boolean;
  /** Whether a button copies the code as an image. */
  copyable?: boolean;
  /** Name of the downloaded file, without the extension. */
  downloadName?: string;
  /** Format of the downloaded file. */
  downloadFormat?: OhmyuiQrCodeFormat;
  /** Name of the code for screen readers; by default, the text in it. */
  ariaLabel?: string;
  /** Called with the format after the code has been downloaded. */
  onDownloaded?: (format: OhmyuiQrCodeFormat) => void;
  /** Called after the code has been copied as an image. */
  onCopied?: () => void;
  /** Receives the functions that export the code. */
  handleRef?: Ref<OhmyuiQrCodeHandle>;
  /** Figure with the code, inside the host element. */
  ref?: Ref<HTMLElement>;
}

/** Result of an action that screen readers hear. */
type QrCodeResult = 'copied' | 'copyFailed' | 'downloadFailed';

/** Time during which the copy button shows that the code was copied. */
const COPIED_DURATION = 2000;

/**
 * QR code of a text (a link, a contact, a Wi-Fi network), generated by the
 * component without network requests and drawn in SVG. The modules are dark on a
 * light square in both themes, because many readers cannot read inverted codes;
 * the dark tone of `variant` can color the finder patterns or the whole code.
 * With `logo` the error correction becomes `H`, so that the code stays readable
 * under the image. The code is an image named "QR code: " and the text, or
 * `ariaLabel`. `handleRef` gives the functions that export the code, for
 * buttons of the page.
 */
export function OhmyuiQrCode({
  value = '',
  errorCorrection = 'M',
  variant = 'primary',
  colored = 'eyes',
  moduleShape = 'square',
  eyeShape = 'rounded',
  size = 'md',
  framed = true,
  caption = '',
  logo = '',
  logoSize = 0.2,
  downloadable = false,
  copyable = false,
  downloadName = 'qr-code',
  downloadFormat = 'png',
  ariaLabel = '',
  onDownloaded,
  onCopied,
  handleRef,
  ref,
}: OhmyuiQrCodeProps) {
  const texts = useOhmyuiI18n().messages.qrCode;
  const svg = useRef<SVGSVGElement>(null);
  const [justCopied, setJustCopied] = useState(false);
  const [result, setResult] = useState<QrCodeResult | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const code = useMemo(
    () =>
      drawQrCode({
        value,
        errorCorrection,
        moduleShape,
        eyeShape,
        logo,
        logoSize,
      }),
    [value, errorCorrection, moduleShape, eyeShape, logo, logoSize],
  );
  const paths = code?.paths;

  /** What the exported image shows, with the colors of the page. */
  function getImage(): QrImage | null {
    return paths ? { paths, colors: qrColors(svg.current), logo } : null;
  }

  /** The code as a standalone SVG document, with its colors. */
  function toSvg(): string {
    const image = getImage();
    return image ? qrSvgText(image) : '';
  }

  /** The code as an image file. */
  async function toBlob(format: OhmyuiQrCodeFormat = 'png'): Promise<Blob> {
    const image = getImage();
    if (!image) throw new Error('No QR code to export.');
    return qrImageBlob(image, format);
  }

  /** Downloads the code as a file. */
  async function download(
    format: OhmyuiQrCodeFormat = downloadFormat,
  ): Promise<void> {
    try {
      const blob = await toBlob(format);
      downloadBlob(blob, `${downloadName || 'qr-code'}.${format}`);
    } catch {
      setResult('downloadFailed');
      return;
    }
    setResult(null);
    onDownloaded?.(format);
  }

  /** Copies the code to the clipboard as a PNG image. */
  async function copy(): Promise<void> {
    try {
      await copyImage(() => toBlob('png'), window);
    } catch {
      setResult('copyFailed');
      return;
    }
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(
      () => setJustCopied(false),
      COPIED_DURATION,
    );
    setJustCopied(true);
    setResult('copied');
    onCopied?.();
  }

  const latest = useLatest({ toSvg, toBlob, download, copy });
  useImperativeHandle(
    handleRef,
    () => ({
      toSvg: () => latest.current.toSvg(),
      toBlob: (format) => latest.current.toBlob(format),
      download: (format) => latest.current.download(format),
      copy: () => latest.current.copy(),
    }),
    [latest],
  );

  /** The code as an image, or the message for a text that is too long. */
  function renderCode(): ReactNode {
    if (!paths) {
      return value ? (
        <p className="ohmyui-qr-code__error">{texts.tooLong}</p>
      ) : null;
    }
    const { extent, logo: place } = paths;
    return (
      <svg
        ref={svg}
        className="ohmyui-qr-code__svg"
        role="img"
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${extent} ${extent}`}
        aria-label={ariaLabel || interpolate(texts.label, { value })}
      >
        <rect
          className="ohmyui-qr-code__background"
          rx="2"
          width={extent}
          height={extent}
        />
        <path className="ohmyui-qr-code__modules" d={paths.modules} />
        <path
          className="ohmyui-qr-code__eyes"
          fillRule="evenodd"
          d={paths.eyes}
        />
        <path className="ohmyui-qr-code__pupils" d={paths.pupils} />
        {place ? (
          <image
            className="ohmyui-qr-code__logo"
            preserveAspectRatio="xMidYMid meet"
            href={logo}
            x={place.x}
            y={place.y}
            width={place.size}
            height={place.size}
          />
        ) : null}
      </svg>
    );
  }

  /** The buttons that download and copy the code. */
  function renderActions(): ReactNode {
    return (
      <div className="ohmyui-qr-code__actions">
        {downloadable ? (
          <span>
            <OhmyuiButton
              variant="outline"
              size="sm"
              label={texts.download}
              icon={<Download />}
              onClicked={() => void download()}
            />
          </span>
        ) : null}
        {copyable ? (
          <span>
            <OhmyuiButton
              variant="outline"
              size="sm"
              label={justCopied ? texts.copiedShort : texts.copy}
              icon={justCopied ? <Check /> : <Copy />}
              onClicked={() => void copy()}
            />
          </span>
        ) : null}
      </div>
    );
  }

  const classes = classNames({
    'ohmyui-qr-code': true,
    [`ohmyui-qr-code--${variant}`]: true,
    [`ohmyui-qr-code--${size}`]: true,
    [`ohmyui-qr-code--colored-${colored}`]: true,
    'ohmyui-qr-code--framed': framed,
  });
  return createElement(
    'ohmyui-qr-code',
    null,
    <figure ref={ref} className={classes}>
      <div className="ohmyui-qr-code__code">{renderCode()}</div>
      {caption ? (
        <figcaption className="ohmyui-qr-code__caption">{caption}</figcaption>
      ) : null}
      {(downloadable || copyable) && paths ? renderActions() : null}
      <span className="ohmyui-qr-code__status" role="status">
        {result ? texts[result] : ''}
      </span>
    </figure>,
  );
}
