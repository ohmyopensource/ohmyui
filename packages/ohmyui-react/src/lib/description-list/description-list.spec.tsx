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
 * @file description-list.spec.tsx
 * @description Unit tests of DescriptionList: the pairs, the values and the
 * pairs without one, the icons, the elements as values, the title and the
 * actions, the first row, the columns that fit, a narrow list, the classes
 * and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiDescriptionList,
  type OhmyuiDescriptionItem,
  type OhmyuiDescriptionListProps,
} from './description-list.js';

const items: OhmyuiDescriptionItem[] = [
  { term: 'Name', value: 'Ada Lovelace' },
  { term: 'Email', value: 'ada@example.org', icon: <svg className="mail" /> },
  { term: 'Courses', value: ['Analysis', 'Algebra'] },
  { term: 'Phone' },
  { term: 'Status', value: 'active', content: <b className="badge">Active</b> },
];

/** Renders a description list and returns functions that read its parts. */
function renderList(
  props: OhmyuiDescriptionListProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiDescriptionListProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiDescriptionList items={items} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const pairs = () =>
    Array.from(container.querySelectorAll<HTMLElement>('dl > div'));
  return {
    query,
    pairs,
    root: query('ohmyui-description-list > div'),
    /** Texts of the values of a pair. */
    values: (index: number) =>
      Array.from(
        pairs()[index].querySelectorAll('dd'),
        (value) => value.textContent,
      ),
    /** Terms of the pairs of the first row. */
    firstRow: () =>
      pairs()
        .filter((pair) =>
          pair.classList.contains('ohmyui-description-list__item--first'),
        )
        .map((pair) => pair.querySelector('dt')?.textContent),
    update: (next: OhmyuiDescriptionListProps) => rerender(ui(next)),
  };
}

/** Sets the width of the list, which jsdom does not lay out. */
function mockWidth(width: number): void {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);
}

describe('DescriptionList', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should render each pair as a term and its values', () => {
    const { pairs, values } = renderList();
    expect(pairs().map((pair) => pair.firstElementChild?.tagName)).toEqual(
      items.map(() => 'DT'),
    );
    expect(
      pairs().map((pair) => pair.querySelector('dt')?.textContent),
    ).toEqual(['Name', 'Email', 'Courses', 'Phone', 'Status']);
    expect(values(0)).toEqual(['Ada Lovelace']);
    expect(values(2)).toEqual(['Analysis', 'Algebra']);
  });

  it('should say when a pair has no value', () => {
    const { pairs, update } = renderList();
    const empty = pairs()[3].querySelector('dd') as HTMLElement;
    expect(empty.className).toBe(
      'ohmyui-description-list__value ohmyui-description-list__value--empty',
    );
    expect(empty.querySelector('[aria-hidden="true"]')?.textContent).toBe('—');
    expect(
      empty.querySelector('.ohmyui-description-list__hidden')?.textContent,
    ).toBe('Not provided');
    update({ emptyText: 'N/A' });
    expect(empty.textContent).toBe('N/A');
    cleanup();
    expect(renderList({}, 'it').values(3)[0]).toContain('Non indicato');
  });

  it('should put the icon in a tile hidden from screen readers', () => {
    const { pairs, query } = renderList();
    const tile = query('.ohmyui-description-list__tile');
    expect(tile.getAttribute('aria-hidden')).toBe('true');
    expect(tile.querySelector('.mail')).not.toBeNull();
    expect(pairs()[1].contains(tile)).toBe(true);
  });

  it('should show elements in place of a value', () => {
    const { pairs, values } = renderList();
    expect(values(4)).toEqual(['Active']);
    expect(pairs()[4].querySelector('dd > .badge')).not.toBeNull();
  });

  it('should show the title as a heading, the subtitle and the actions', () => {
    const { query, update } = renderList();
    expect(query('.ohmyui-description-list__header')).toBeNull();
    update({
      title: 'Student',
      subtitle: 'Personal details',
      headingLevel: 9,
      actions: <button type="button">Edit</button>,
    });
    const title = query('.ohmyui-description-list__title');
    expect(title.getAttribute('role')).toBe('heading');
    expect(title.getAttribute('aria-level')).toBe('6');
    expect(title.textContent).toBe('Student');
    expect(query('.ohmyui-description-list__subtitle').textContent).toBe(
      'Personal details',
    );
    expect(query('.ohmyui-description-list__actions').textContent).toBe('Edit');
  });

  it('should start a line only after the first row', () => {
    const { firstRow, pairs, update } = renderList();
    expect(firstRow()).toEqual(['Name']);
    update({ layout: 'grid', columns: 3 });
    expect(firstRow()).toEqual(['Name', 'Email', 'Courses']);
    update({
      layout: 'grid',
      columns: 2,
      items: [
        { term: 'Name', value: 'Ada' },
        { term: 'Address', value: 'London', span: 2 },
      ],
    });
    expect(firstRow()).toEqual(['Name']);
    expect(
      pairs()[1].style.getPropertyValue('--ohmyui-description-list-span'),
    ).toBe('2');
  });

  it('should keep the columns of a grid within 1 and 6', () => {
    const { root, update } = renderList({ layout: 'grid', columns: 0 });
    const columns = () =>
      root.style.getPropertyValue('--ohmyui-description-list-columns');
    expect(columns()).toBe('1');
    update({ layout: 'grid', columns: 12 });
    expect(columns()).toBe('6');
  });

  it('should show the columns that fit the width', () => {
    // Columns of at least 12em, with 16 pixels of text in jsdom.
    mockWidth(400);
    const { root, firstRow } = renderList({ layout: 'grid', columns: 4 });
    expect(
      root.style.getPropertyValue('--ohmyui-description-list-columns'),
    ).toBe('2');
    expect(firstRow()).toEqual(['Name', 'Email']);
  });

  it('should put the values under their term when narrow', () => {
    mockWidth(400);
    const { root, update } = renderList();
    const isNarrow = () =>
      root.classList.contains('ohmyui-description-list--narrow');
    expect(isNarrow()).toBe(true);
    update({ stackBelow: 0 });
    expect(isNarrow()).toBe(false);
    update({ layout: 'stacked' });
    expect(isNarrow()).toBe(false);
  });

  it('should set the classes of the layout, look, color and size', () => {
    const { root } = renderList({
      layout: 'grid',
      appearance: 'striped',
      variant: 'success',
      size: 'lg',
      framed: true,
    });
    expect(root.className).toBe(
      'ohmyui-description-list ohmyui-description-list--grid ohmyui-description-list--striped ohmyui-description-list--success ohmyui-description-list--lg ohmyui-description-list--framed',
    );
  });

  it('should give its element through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { root } = renderList({ ref });
    expect(ref.current).toBe(root);
  });
});
