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
 * @file qr-image.ts
 * @description Image of a QR code: the modules and the paths of a text with
 * its options, the colors of the code on the page, the code as an SVG document
 * or as a PNG image, and the download of a file.
 */

import {
  encodeQr,
  type QrErrorCorrection,
  type QrMatrix,
} from './qr-encode.js';
import {
  qrLogoMinVersion,
  qrPaths,
  type QrEyeShape,
  type QrModuleShape,
  type QrPaths,
} from './qr-paths.js';

/** Format of the image of a QR code. */
export type QrImageFormat = 'png' | 'svg';

/** Text and look of a QR code. */
export interface QrCodeOptions {
  /** Text in the code. */
  value: string;
  /** Error correction level; `H` when there is a logo. */
  errorCorrection: QrErrorCorrection;
  /** Shape of the data modules. */
  moduleShape: QrModuleShape;
  /** Shape of the three finder patterns. */
  eyeShape: QrEyeShape;
  /** Address of the image in the center of the code; empty for none. */
  logo: string;
  /** Part of the side of the code taken by the logo, from 0.1 to 0.3. */
  logoSize: number;
}

/** Colors of a QR code, as CSS colors. */
export interface QrColors {
  /** Color of the square under the modules. */
  light: string;
  /** Color of the data modules. */
  modules: string;
  /** Color of the finder patterns. */
  eyes: string;
}

/** What an image of a QR code shows. */
export interface QrImage {
  /** Paths of the code. */
  paths: QrPaths;
  /** Colors of the code. */
  colors: QrColors;
  /** Address of the image in the center of the code; empty for none. */
  logo: string;
}

/** Side of a PNG image, in pixels, at least. */
const PNG_SIDE = 1024;

/** Time after which the address of a downloaded file is no longer needed. */
const DOWNLOAD_MS = 1000;

/** Entities of the XML special characters. */
const XML_ENTITIES: Record<string, string> = {
  '<': '&lt;',
  '>': '&gt;',
  '&': '&amp;',
  '"': '&quot;',
  "'": '&apos;',
};

/** Text with the XML special characters escaped. */
function escapeXml(text: string): string {
  return text.replace(/[<>&"']/g, (c) => XML_ENTITIES[c] ?? c);
}

/**
 * Modules and paths of a QR code, or null without a text or when the text is
 * too long. With a logo the error correction is `H` and the code is large
 * enough to stay readable under it.
 *
 * @param options Text and look of the code.
 */
export function drawQrCode({
  value,
  errorCorrection,
  moduleShape,
  eyeShape,
  logo,
  logoSize,
}: QrCodeOptions): { matrix: QrMatrix; paths: QrPaths } | null {
  if (!value) return null;
  const level = logo ? 'H' : errorCorrection;
  const ratio = logo ? Math.min(Math.max(logoSize, 0.1), 0.3) : 0;
  const matrix = encodeQr(value, level, undefined, qrLogoMinVersion(ratio));
  if (!matrix) return null;
  return { matrix, paths: qrPaths(matrix, moduleShape, eyeShape, ratio) };
}

/**
 * Colors of a QR code on the page, read from the elements of its SVG image;
 * black on white for the ones that cannot be read.
 *
 * @param svg SVG image drawn by a QRCode component.
 */
export function qrColors(svg: Element | null | undefined): QrColors {
  const view = svg?.ownerDocument.defaultView;
  const fill = (part: string, fallback: string) => {
    const element = svg?.querySelector(`.ohmyui-qr-code__${part}`);
    const value = element && view?.getComputedStyle(element).fill;
    return value && value !== 'none' ? value : fallback;
  };
  return {
    light: fill('background', '#ffffff'),
    modules: fill('modules', '#000000'),
    eyes: fill('eyes', '#000000'),
  };
}

/**
 * A QR code as a standalone SVG document, with its colors.
 *
 * @param image What the image shows.
 */
export function qrSvgText({ paths, colors, logo }: QrImage): string {
  const { extent } = paths;
  const image = paths.logo
    ? `<image href="${escapeXml(logo)}" x="${paths.logo.x}" ` +
      `y="${paths.logo.y}" width="${paths.logo.size}" ` +
      `height="${paths.logo.size}"/>`
    : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" ` +
    `viewBox="0 0 ${extent} ${extent}" ` +
    `width="${extent * 8}" height="${extent * 8}">` +
    `<rect width="${extent}" height="${extent}" fill="${colors.light}"/>` +
    `<path d="${paths.modules}" fill="${colors.modules}"/>` +
    `<path d="${paths.eyes}" fill="${colors.eyes}" fill-rule="evenodd"/>` +
    `<path d="${paths.pupils}" fill="${colors.eyes}"/>` +
    `${image}</svg>`
  );
}

/** Draws the logo of a QR code in its square, without stretching it. */
async function drawLogo(
  context: CanvasRenderingContext2D,
  source: string,
  { x, y, size }: { x: number; y: number; size: number },
): Promise<void> {
  const image = document.createElement('img');
  image.crossOrigin = 'anonymous';
  image.src = source;
  await image.decode();
  const { naturalWidth, naturalHeight } = image;
  const fit = Math.min(size / naturalWidth, size / naturalHeight);
  const width = naturalWidth * fit;
  const height = naturalHeight * fit;
  const left = x + (size - width) / 2;
  const top = y + (size - height) / 2;
  context.drawImage(image, left, top, width, height);
}

/**
 * A QR code as an image file: an SVG document, or a PNG of at least 1024
 * pixels. The logo of a PNG must come from the same site, a `data:` address or
 * a server that allows it (CORS).
 *
 * @param image What the image shows.
 * @param format Format of the file.
 */
export async function qrImageBlob(
  image: QrImage,
  format: QrImageFormat,
): Promise<Blob> {
  if (format === 'svg') {
    return new Blob([qrSvgText(image)], { type: 'image/svg+xml' });
  }
  const { paths, colors, logo } = image;
  // Whole pixels per module keep the edges of the modules sharp.
  const scale = Math.ceil(PNG_SIDE / paths.extent);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = paths.extent * scale;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available.');
  context.scale(scale, scale);
  context.fillStyle = colors.light;
  context.fillRect(0, 0, paths.extent, paths.extent);
  context.fillStyle = colors.modules;
  context.fill(new Path2D(paths.modules));
  context.fillStyle = colors.eyes;
  context.fill(new Path2D(paths.eyes), 'evenodd');
  context.fill(new Path2D(paths.pupils));
  if (paths.logo) await drawLogo(context, logo, paths.logo);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) =>
      blob ? resolve(blob) : reject(new Error('The PNG could not be made.')),
    ),
  );
}

/**
 * Downloads a file made by the page.
 *
 * @param blob Content of the file.
 * @param name Name of the file, with its extension.
 */
export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Revoke later: some browsers read the address after the click.
  setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_MS);
}
