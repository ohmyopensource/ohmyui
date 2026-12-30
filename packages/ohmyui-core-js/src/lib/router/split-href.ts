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
 * @file split-href.ts
 * @description Splitting of a router destination written as one text, such
 * as `/reports?month=11#summary`, into the path, the query params and the
 * fragment that a router link takes, such as `routerLink` in Angular. Shared
 * by Breadcrumb and DropdownMenu.
 */

/** Router destination split into the inputs of `routerLink`. */
export interface RouterTarget {
  /** Path, without the query string and the fragment. */
  path: string;
  /** Query string as params, or null. */
  queryParams: Record<string, string> | null;
  /** Fragment, without `#`. */
  fragment: string | undefined;
}

/**
 * Splits a router destination into path, query params and fragment.
 *
 * @param href Path with an optional query string and fragment.
 */
export function splitHref(href: string): RouterTarget {
  const hashIndex = href.indexOf('#');
  const fragment = hashIndex === -1 ? undefined : href.slice(hashIndex + 1);
  const rest = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const queryIndex = rest.indexOf('?');
  if (queryIndex === -1) return { path: rest, queryParams: null, fragment };
  const queryParams: Record<string, string> = {};
  new URLSearchParams(rest.slice(queryIndex + 1)).forEach((value, key) => {
    queryParams[key] = value;
  });
  return { path: rest.slice(0, queryIndex), queryParams, fragment };
}
