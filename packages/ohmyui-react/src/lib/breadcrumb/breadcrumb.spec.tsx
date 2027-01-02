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
 * @file breadcrumb.spec.tsx
 * @description Unit tests of Breadcrumb: the landmark and the list, the
 * current page, internal and external links, pages without a link, icons, the
 * classes, the collapsed pages, the click callback, the router, the texts and
 * the ref.
 */

import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { House } from 'lucide-react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiRouterProvider } from '../router/router.js';
import {
  OhmyuiBreadcrumb,
  type OhmyuiBreadcrumbItem,
  type OhmyuiBreadcrumbProps,
} from './breadcrumb.js';

const path: OhmyuiBreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'OhMyUI!', href: '/projects/ohmyui?tab=2#docs' },
  { label: 'Settings' },
];
const long: OhmyuiBreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'University', href: '/university' },
  { label: 'Courses', href: '/courses' },
  { label: 'Computer science', href: '/courses/cs' },
  { label: 'Algorithms', href: '/courses/cs/algorithms' },
  { label: 'Lesson 4' },
];

/** Renders a breadcrumb and returns functions that read its parts. */
function renderBreadcrumb(
  props: OhmyuiBreadcrumbProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiBreadcrumbProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiBreadcrumb items={path} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  return {
    query,
    queryAll,
    nav: query('ohmyui-breadcrumb > nav'),
    labels: () =>
      queryAll('.ohmyui-breadcrumb__item').map((item) => item.textContent),
    update: (next: OhmyuiBreadcrumbProps) => rerender(ui(next)),
  };
}

/** Stops the navigation of a clicked link, which jsdom does not implement. */
function stopNavigation(event: Event): void {
  event.preventDefault();
}

describe('Breadcrumb', () => {
  // The window hears a click after the component has handled it.
  beforeEach(() => window.addEventListener('click', stopNavigation));
  afterEach(() => {
    window.removeEventListener('click', stopNavigation);
    cleanup();
  });

  it('should render a landmark with an ordered list of the pages', () => {
    const { nav, query, queryAll, labels } = renderBreadcrumb();
    expect(nav.getAttribute('aria-label')).toBe('Breadcrumb');
    expect(query('nav > ol.ohmyui-breadcrumb__list')).not.toBeNull();
    expect(labels()).toEqual(['Home', 'Projects', 'OhMyUI!', 'Settings']);
    const separators = queryAll('.ohmyui-breadcrumb__separator');
    expect(separators).toHaveLength(4);
    expect(separators[0].getAttribute('aria-hidden')).toBe('true');
    expect(separators[0].querySelector('svg')).not.toBeNull();
  });

  it('should mark the last page as the current one, without a link', () => {
    const { query, queryAll } = renderBreadcrumb({ items: path.slice(0, 3) });
    const current = query('[aria-current="page"]');
    expect(current.tagName).toBe('SPAN');
    expect(current.textContent).toBe('OhMyUI!');
    expect(queryAll('a')).toHaveLength(2);
  });

  it('should link the other pages, inside and outside the application', () => {
    const { queryAll } = renderBreadcrumb({
      items: [
        { label: 'GitHub', href: 'https://github.com', external: true },
        { label: 'Reports', href: '/reports?month=11#summary' },
        { label: 'Archive' },
        { label: 'November' },
      ],
    });
    const pages = queryAll('.ohmyui-breadcrumb__page');
    expect(pages.map((page) => page.getAttribute('href'))).toEqual([
      'https://github.com',
      '/reports?month=11#summary',
      null,
      null,
    ]);
    expect(pages[2].tagName).toBe('SPAN');
    expect(pages[2].hasAttribute('aria-current')).toBe(false);
  });

  it('should keep the label of an icon-only page for screen readers', () => {
    const { queryAll } = renderBreadcrumb({
      items: [
        { label: 'Home', href: '/', icon: <House />, iconOnly: true },
        { label: 'Projects', href: '/projects', iconOnly: true },
        { label: 'ohmyui' },
      ],
    });
    const [home, projects] = queryAll('a');
    expect(home.querySelector('.ohmyui-breadcrumb__icon svg')).not.toBeNull();
    expect(home.querySelector('.ohmyui-breadcrumb__label')?.className).toBe(
      'ohmyui-breadcrumb__label ohmyui-breadcrumb__label--hidden',
    );
    expect(home.textContent).toBe('Home');
    // Without an icon the label is all there is to see.
    expect(projects.querySelector('.ohmyui-breadcrumb__label')?.className).toBe(
      'ohmyui-breadcrumb__label',
    );
  });

  it('should set the classes of the color, the size and the look', () => {
    const { nav, update } = renderBreadcrumb();
    expect(nav.className).toBe(
      'ohmyui-breadcrumb ohmyui-breadcrumb--primary ohmyui-breadcrumb--md ohmyui-breadcrumb--plain ohmyui-breadcrumb--directional',
    );
    update({
      variant: 'success',
      size: 'lg',
      appearance: 'pill',
      separator: 'slash',
    });
    expect(nav.className).toBe(
      'ohmyui-breadcrumb ohmyui-breadcrumb--success ohmyui-breadcrumb--lg ohmyui-breadcrumb--pill',
    );
  });

  it('should collapse the middle pages and show them with the button', () => {
    const { query, labels } = renderBreadcrumb({ items: long, maxItems: 4 });
    expect(labels()).toEqual(['Home', '', 'Algorithms', 'Lesson 4']);
    const more = query('.ohmyui-breadcrumb__more');
    expect(more.getAttribute('aria-label')).toBe('Show the full path');
    fireEvent.click(more);
    expect(labels()).toEqual(long.map(({ label }) => label));
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    expect(document.activeElement?.textContent).toBe('University');
  });

  it('should keep the path whole when it fits or nothing would collapse', () => {
    const { query, labels, update } = renderBreadcrumb({
      items: long,
      maxItems: 6,
    });
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    update({
      items: long,
      maxItems: 3,
      itemsBeforeCollapse: 3,
      itemsAfterCollapse: 3,
    });
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    update({
      items: long,
      maxItems: 3,
      itemsBeforeCollapse: 2,
      itemsAfterCollapse: 1,
    });
    expect(labels()).toEqual(['Home', 'University', '', 'Lesson 4']);
  });

  it('should stay expanded until the path changes', () => {
    const { query, update } = renderBreadcrumb({ items: long, maxItems: 4 });
    fireEvent.click(query('.ohmyui-breadcrumb__more'));
    update({ items: long.map((item) => ({ ...item })), maxItems: 4 });
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    update({ items: [...long, { label: 'Exercises' }], maxItems: 4 });
    expect(query('.ohmyui-breadcrumb__more')).not.toBeNull();
    update({ items: long, maxItems: 4 });
    expect(query('.ohmyui-breadcrumb__more')).not.toBeNull();
  });

  it('should call onClicked with the page and its index', () => {
    const onClicked = vi.fn();
    const { query, queryAll } = renderBreadcrumb({ onClicked });
    fireEvent.click(queryAll('a')[1]);
    expect(onClicked).toHaveBeenCalledTimes(1);
    expect(onClicked.mock.calls[0][0]).toMatchObject({
      item: path[1],
      index: 1,
      event: { type: 'click' },
    });
    fireEvent.click(query('[aria-current="page"]'));
    expect(onClicked).toHaveBeenCalledTimes(1);
  });

  it('should open the paths of the application with the router', () => {
    const navigate = vi.fn();
    const { container } = render(
      <OhmyuiRouterProvider navigate={navigate}>
        <OhmyuiBreadcrumb
          items={[
            { label: 'GitHub', href: 'https://github.com', external: true },
            ...path,
          ]}
        />
      </OhmyuiRouterProvider>,
    );
    const links = container.querySelectorAll('a');
    fireEvent.click(links[0]);
    fireEvent.click(links[3], { ctrlKey: true });
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(links[3]);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(
      '/projects/ohmyui?tab=2#docs',
    );
  });

  it('should use the texts of the language and the ariaLabel prop', () => {
    const { nav, query, update } = renderBreadcrumb(
      { items: long, maxItems: 4 },
      'it',
    );
    expect(nav.getAttribute('aria-label')).toBe('Percorso');
    expect(query('.ohmyui-breadcrumb__more').getAttribute('aria-label')).toBe(
      'Mostra il percorso completo',
    );
    update({ ariaLabel: 'Course path' });
    expect(nav.getAttribute('aria-label')).toBe('Course path');
  });

  it('should give its landmark through the ref', () => {
    const ref = createRef<HTMLElement>();
    const { nav } = renderBreadcrumb({ ref });
    expect(ref.current).toBe(nav);
  });
});
