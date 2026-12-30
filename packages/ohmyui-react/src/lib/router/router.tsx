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
 * @file router.tsx
 * @description Router of the application for the internal links of the
 * components: OhmyuiRouterProvider, which takes the navigate function of the
 * router (React Router, Next.js, TanStack Router or any other), and
 * useOhmyuiRouter, which the components use to open a path without loading
 * the page again. Without a provider, internal links load the page as plain
 * links do.
 */

'use client';

import {
  createContext,
  useContext,
  useMemo,
  type MouseEvent,
  type ReactNode,
} from 'react';

/** Router of the application, as the components use it. */
export interface OhmyuiRouter {
  /** Opens a path of the application. */
  navigate: (href: string) => void;
}

/** Props of OhmyuiRouterProvider. */
export interface OhmyuiRouterProviderProps {
  /**
   * Opens a path of the application, with an optional query string and
   * fragment: for example `useNavigate()` of React Router or `router.push`
   * of Next.js.
   */
  navigate: (href: string) => void;
  /** Part of the application whose internal links use this router. */
  children?: ReactNode;
}

const OhmyuiRouterContext = createContext<OhmyuiRouter | null>(null);

/**
 * Lets the internal links of the components inside it open their path with
 * the router of the application, without loading the page again.
 */
export function OhmyuiRouterProvider({
  navigate,
  children,
}: OhmyuiRouterProviderProps) {
  const value = useMemo(() => ({ navigate }), [navigate]);
  return <OhmyuiRouterContext value={value}>{children}</OhmyuiRouterContext>;
}

/** Router of the closest OhmyuiRouterProvider, or null without a provider. */
export function useOhmyuiRouter(): OhmyuiRouter | null {
  return useContext(OhmyuiRouterContext);
}

/**
 * Whether a click on an internal link should open it with the router: a
 * plain click with the main button, not prevented, without the keys that
 * open the link in a new tab or window, as RouterLink does in Angular.
 *
 * @param event Click on the link.
 */
export function isRouterClick(event: MouseEvent<HTMLElement>): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.shiftKey
  );
}
