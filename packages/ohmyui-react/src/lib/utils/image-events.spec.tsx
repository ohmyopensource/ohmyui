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
 * @file image-events.spec.tsx
 * @description Unit tests of useMissedImageEvents on an image that the server
 * rendered: the result asked again when the image ended loading before React
 * was listening, and left to the browser while it still loads.
 */

import { useRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { useMissedImageEvents } from './image-events.js';

/** Image that the server renders. */
function Photo() {
  const image = useRef<HTMLImageElement>(null);
  useMissedImageEvents(image);
  return <img ref={image} src="photo.jpg" alt="A lake" />;
}

/**
 * Hydrates the image and returns the calls that set its address.
 *
 * @param complete Whether the image has already ended loading.
 */
function hydrate(complete: boolean) {
  const container = document.createElement('div');
  container.innerHTML = renderToString(<Photo />);
  document.body.appendChild(container);
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(
    complete,
  );
  const setSrc = vi.spyOn(HTMLImageElement.prototype, 'src', 'set');
  render(<Photo />, { container, hydrate: true });
  return setSrc;
}

describe('useMissedImageEvents', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should ask again the result of an image that ended loading', () => {
    expect(hydrate(true)).toHaveBeenCalledTimes(1);
  });

  it('should leave an image that still loads to the browser', () => {
    expect(hydrate(false)).not.toHaveBeenCalled();
  });
});
