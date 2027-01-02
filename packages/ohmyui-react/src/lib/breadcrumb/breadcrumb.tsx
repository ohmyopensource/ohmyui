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
 * @file breadcrumb.tsx
 * @description Breadcrumb (`ohmyui-breadcrumb`): the path of pages that leads
 * to the current one, as links in a navigation landmark, with icons, four
 * separators, a collapsed middle part, three appearances, eight colors and
 * four sizes. It renders the same HTML as BreadcrumbComponent of the Angular
 * library.
 */

'use client';

import {
  createElement,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { ArrowRight, ChevronRight, Dot, Ellipsis, Slash } from 'lucide-react';
import { collapsedPages } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { isRouterClick, useOhmyuiRouter } from '../router/router.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/**
 * Color of the links on hover, the focus ring, the soft bar and the current
 * pill.
 */
export type OhmyuiBreadcrumbVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the text: 11, 13, 15 or 17 pixels. */
export type OhmyuiBreadcrumbSize = 'xs' | 'sm' | 'md' | 'lg';
/**
 * Look of the path: links on the page (`plain`), a tinted bar with an accent
 * bar (`soft`) or pages as chips, with the current one in the gradient of the
 * color (`pill`).
 */
export type OhmyuiBreadcrumbAppearance = 'plain' | 'soft' | 'pill';
/** Icon between two pages. */
export type OhmyuiBreadcrumbSeparator = 'chevron' | 'slash' | 'dot' | 'arrow';

/** A page of the path. */
export interface OhmyuiBreadcrumbItem {
  /** Name of the page. */
  label: string;
  /**
   * Destination: a path of the application, with an optional query string and
   * fragment, or a URL with `external`. A page without it is plain text.
   */
  href?: string;
  /** Whether `href` is a URL outside the application, opened by the browser. */
  external?: boolean;
  /** Icon before the label, such as `<House />` from lucide-react. */
  icon?: ReactNode;
  /** Whether only the icon shows. The label stays for screen readers. */
  iconOnly?: boolean;
}

/** Page clicked in the path. */
export interface OhmyuiBreadcrumbClickEvent {
  /** The clicked page. */
  item: OhmyuiBreadcrumbItem;
  /** Index of the page in `items`. */
  index: number;
  /** The click event. */
  event: MouseEvent<HTMLAnchorElement>;
}

/** Props of Breadcrumb. */
export interface OhmyuiBreadcrumbProps {
  /** Pages of the path, from the first to the current one. */
  items?: readonly OhmyuiBreadcrumbItem[];
  /**
   * Color of the links on hover, the focus ring, the soft bar and the current
   * pill.
   */
  variant?: OhmyuiBreadcrumbVariant;
  /** Size of the text. */
  size?: OhmyuiBreadcrumbSize;
  /** Look of the path. */
  appearance?: OhmyuiBreadcrumbAppearance;
  /** Icon between two pages. */
  separator?: OhmyuiBreadcrumbSeparator;
  /**
   * Number of pages above which the middle of the path collapses into a
   * button. 0 never collapses it.
   */
  maxItems?: number;
  /** Number of pages shown before the collapsed ones. */
  itemsBeforeCollapse?: number;
  /**
   * Number of pages shown after the collapsed ones, the current one
   * included.
   */
  itemsAfterCollapse?: number;
  /**
   * Accessible name of the landmark, in place of the text of the current
   * language. Set it when a page has more than one breadcrumb.
   */
  ariaLabel?: string;
  /** Called when a page of the path is clicked. */
  onClicked?: (click: OhmyuiBreadcrumbClickEvent) => void;
  /** Landmark inside the host element. */
  ref?: Ref<HTMLElement>;
}

/** Icon of each separator. */
const SEPARATORS: Record<OhmyuiBreadcrumbSeparator, ReactNode> = {
  chevron: <ChevronRight />,
  slash: <Slash />,
  dot: <Dot />,
  arrow: <ArrowRight />,
};

/** Icon and label of a page. */
function PageContent({ item }: { item: OhmyuiBreadcrumbItem }) {
  return (
    <>
      {item.icon ? (
        <span className="ohmyui-breadcrumb__icon" aria-hidden="true">
          {item.icon}
        </span>
      ) : null}
      <span
        className={classNames({
          'ohmyui-breadcrumb__label': true,
          'ohmyui-breadcrumb__label--hidden': !!item.iconOnly && !!item.icon,
        })}
      >
        {item.label}
      </span>
    </>
  );
}

/**
 * Path of pages that leads to the current one: an ordered list of links in a
 * `nav` landmark, with the last page marked as the current one
 * (`aria-current="page"`). With `maxItems` the middle of a long path collapses
 * into a button that shows it again. It fills the width of its container and
 * wraps on narrow screens.
 *
 * Links to the application open with the router of OhmyuiRouterProvider, or
 * load the page as plain links do when there is no provider; pages with
 * `external` are always plain links.
 */
export function OhmyuiBreadcrumb({
  items = [],
  variant = 'primary',
  size = 'md',
  appearance = 'plain',
  separator = 'chevron',
  maxItems = 0,
  itemsBeforeCollapse = 1,
  itemsAfterCollapse = 2,
  ariaLabel = '',
  onClicked,
  ref,
}: OhmyuiBreadcrumbProps) {
  const texts = useOhmyuiI18n().messages.breadcrumb;
  const router = useOhmyuiRouter();
  const nav = useRef<HTMLElement>(null);
  const navRef = useMemo(() => mergeRefs(nav, ref), [ref]);

  // The path is known by its pages, not by the array, which the application
  // can create again at every render. A new path starts collapsed again.
  const path = JSON.stringify(items.map(({ label, href }) => [label, href]));
  const [expandedPath, setExpandedPath] = useState<string | null>(null);
  const expanded = expandedPath === path;
  if (expandedPath !== null && !expanded) setExpandedPath(null);

  const hidden = expanded
    ? null
    : collapsedPages(
        items.length,
        maxItems,
        itemsBeforeCollapse,
        itemsAfterCollapse,
      );

  // Give the focus to the first page shown in place of the button.
  const firstShown = useRef(-1);
  useLayoutEffect(() => {
    if (!expanded || firstShown.current < 0) return;
    nav.current
      ?.querySelector<HTMLElement>(`[data-index="${firstShown.current}"]`)
      ?.focus();
    firstShown.current = -1;
  }, [expanded]);

  /** Shows the collapsed pages. */
  function expand(): void {
    firstShown.current = hidden?.start ?? -1;
    setExpandedPath(path);
  }

  /**
   * Calls `onClicked`, and opens a path of the application with the router on
   * a plain click, if there is one.
   */
  function handleClick(
    item: OhmyuiBreadcrumbItem,
    index: number,
    event: MouseEvent<HTMLAnchorElement>,
  ): void {
    onClicked?.({ item, index, event });
    if (!item.external && router && isRouterClick(event)) {
      event.preventDefault();
      router.navigate(item.href ?? '');
    }
  }

  /** A page of the path: the current one, a link or plain text. */
  function renderPage(item: OhmyuiBreadcrumbItem, index: number): ReactNode {
    if (index === items.length - 1) {
      return (
        <span
          className="ohmyui-breadcrumb__page ohmyui-breadcrumb__page--current"
          aria-current="page"
          tabIndex={-1}
          data-index={index}
        >
          <PageContent item={item} />
        </span>
      );
    }
    if (item.href) {
      return (
        <a
          className="ohmyui-breadcrumb__page ohmyui-breadcrumb__page--link"
          href={item.href}
          data-index={index}
          onClick={(event) => handleClick(item, index, event)}
        >
          <PageContent item={item} />
        </a>
      );
    }
    return (
      <span
        className="ohmyui-breadcrumb__page"
        tabIndex={-1}
        data-index={index}
      >
        <PageContent item={item} />
      </span>
    );
  }

  /** An entry of the list, followed by the separator. */
  function renderEntry(key: number, content: ReactNode): ReactNode {
    return (
      <li key={key} className="ohmyui-breadcrumb__item">
        {content}
        <span className="ohmyui-breadcrumb__separator" aria-hidden="true">
          {SEPARATORS[separator]}
        </span>
      </li>
    );
  }

  const entries = items.map((item, index) =>
    renderEntry(index, renderPage(item, index)),
  );
  if (hidden) {
    const more = (
      <button
        type="button"
        className="ohmyui-breadcrumb__more"
        aria-label={texts.expand}
        onClick={expand}
      >
        <Ellipsis />
      </button>
    );
    entries.splice(
      hidden.start,
      hidden.end - hidden.start,
      renderEntry(-1, more),
    );
  }

  const classes = classNames({
    'ohmyui-breadcrumb': true,
    [`ohmyui-breadcrumb--${variant}`]: true,
    [`ohmyui-breadcrumb--${size}`]: true,
    [`ohmyui-breadcrumb--${appearance}`]: true,
    'ohmyui-breadcrumb--directional':
      separator === 'chevron' || separator === 'arrow',
  });
  return createElement(
    'ohmyui-breadcrumb',
    null,
    <nav ref={navRef} className={classes} aria-label={ariaLabel || texts.label}>
      <ol className="ohmyui-breadcrumb__list">{entries}</ol>
    </nav>,
  );
}
