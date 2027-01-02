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
 * @file pagination.spec.tsx
 * @description Unit tests of Pagination: the navigation in the host element
 * and the defaults, the page list and its ellipses, the navigation buttons,
 * the controlled and uncontrolled page, the page size selector, the page past
 * the end, the jump-to-page field, the range summary and the labels.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiPagination, type OhmyuiPaginationProps } from './pagination.js';

/** Renders a pagination and returns its navigation element. */
function renderPagination(props: OhmyuiPaginationProps = {}) {
  const { container, rerender } = render(<OhmyuiPagination {...props} />);
  const nav = container.querySelector('ohmyui-pagination > nav') as HTMLElement;
  return {
    nav,
    rerender,
    /** Pages and ellipses of the page list, in order. */
    pages: () =>
      Array.from(
        nav.querySelectorAll('.ohmyui-pagination__pages > [role="listitem"]'),
      ).map((item) => item.textContent?.trim()),
    /** Button with the accessible label. */
    button: (label: string) =>
      nav.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement,
  };
}

describe('Pagination', () => {
  afterEach(() => cleanup());

  it('should default to primary variant, md size, filled emphasis', () => {
    const { nav } = renderPagination();
    expect(nav.className).toBe(
      'ohmyui-pagination ohmyui-pagination--md ohmyui-pagination--primary ohmyui-pagination--filled ohmyui-pagination--hide-first-last-mobile',
    );
  });

  it('should name the navigation', () => {
    expect(renderPagination().nav.getAttribute('aria-label')).toBe(
      'Pagination',
    );
    cleanup();
    expect(
      renderPagination({ ariaLabel: 'Pages of the exams' }).nav.getAttribute(
        'aria-label',
      ),
    ).toBe('Pages of the exams');
  });

  it('should use the texts of the language of the provider', () => {
    const { container } = render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiPagination totalItems={50} />
      </OhmyuiI18nProvider>,
    );
    expect(container.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Navigazione pagine',
    );
    expect(
      container
        .querySelector('.ohmyui-pagination__btn--page')
        ?.getAttribute('aria-label'),
    ).toBe('Pagina 1');
  });

  it('should put each page button in an item of the page list', () => {
    const { nav } = renderPagination({ totalItems: 50, pageSize: 10 });
    const list = nav.querySelector('.ohmyui-pagination__pages') as HTMLElement;
    const buttons = Array.from(
      list.querySelectorAll<HTMLElement>('.ohmyui-pagination__btn--page'),
    );
    expect(list.getAttribute('role')).toBe('list');
    expect(buttons).toHaveLength(5);
    for (const button of buttons) {
      expect(button.getAttribute('role')).toBeNull();
      expect(button.parentElement?.getAttribute('role')).toBe('listitem');
    }
  });

  describe('page list', () => {
    it('should list every page when they fit', () => {
      expect(
        renderPagination({ totalItems: 35, currentPage: 2 }).pages(),
      ).toEqual(['1', '2', '3', '4']);
    });

    it('should show both ellipses in the middle of a long range', () => {
      expect(
        renderPagination({ totalItems: 200, currentPage: 10 }).pages(),
      ).toEqual(['1', '…', '9', '10', '11', '…', '20']);
    });

    it('should mark the current page', () => {
      const { button } = renderPagination({ totalItems: 50, currentPage: 2 });
      expect(button('Page 2').getAttribute('aria-current')).toBe('page');
      expect(
        button('Page 2').classList.contains('ohmyui-pagination__btn--active'),
      ).toBe(true);
      expect(button('Page 1').hasAttribute('aria-current')).toBe(false);
    });
  });

  describe('navigation', () => {
    it('should call onPageChange from the first, previous, next and last buttons', () => {
      const onPageChange = vi.fn();
      const { button } = renderPagination({
        totalItems: 200,
        currentPage: 5,
        onPageChange,
      });
      fireEvent.click(button('First page'));
      expect(onPageChange).toHaveBeenLastCalledWith(1);
      fireEvent.click(button('Previous page'));
      expect(onPageChange).toHaveBeenLastCalledWith(4);
      fireEvent.click(button('Next page'));
      expect(onPageChange).toHaveBeenLastCalledWith(6);
      fireEvent.click(button('Last page'));
      expect(onPageChange).toHaveBeenLastCalledWith(20);
    });

    it('should keep the page set by the application', () => {
      const { button } = renderPagination({ totalItems: 200, currentPage: 5 });
      fireEvent.click(button('Next page'));
      expect(button('Page 5').getAttribute('aria-current')).toBe('page');
    });

    it('should change the page itself without currentPage', () => {
      const { button } = renderPagination({ totalItems: 200 });
      fireEvent.click(button('Next page'));
      expect(button('Page 2').getAttribute('aria-current')).toBe('page');
      expect(button('Previous page').disabled).toBe(false);
    });

    it('should disable the buttons that lead out of the pages', () => {
      const { button } = renderPagination({ totalItems: 50, currentPage: 1 });
      expect(button('First page').disabled).toBe(true);
      expect(button('Previous page').disabled).toBe(true);
      expect(button('Next page').disabled).toBe(false);
    });

    it('should not call onPageChange when disabled', () => {
      const onPageChange = vi.fn();
      const { nav, button } = renderPagination({
        totalItems: 200,
        disabled: true,
        onPageChange,
      });
      fireEvent.click(button('Page 2'));
      expect(onPageChange).not.toHaveBeenCalled();
      expect(
        nav.querySelectorAll('button:not([disabled]), select:not([disabled])'),
      ).toHaveLength(0);
    });
  });

  describe('page size', () => {
    it('should call onPageSizeChange and go back to the first page', () => {
      const onPageChange = vi.fn();
      const onPageSizeChange = vi.fn();
      const { nav } = renderPagination({
        totalItems: 200,
        currentPage: 3,
        onPageChange,
        onPageSizeChange,
      });
      const select = nav.querySelector('select') as HTMLSelectElement;
      fireEvent.change(select, { target: { value: '50' } });
      expect(onPageSizeChange).toHaveBeenCalledWith(50);
      expect(onPageChange).toHaveBeenCalledWith(1);
    });

    it('should keep the page size itself without pageSize', () => {
      const { nav } = renderPagination({ totalItems: 200 });
      const select = nav.querySelector('select') as HTMLSelectElement;
      fireEvent.change(select, { target: { value: '50' } });
      expect(select.value).toBe('50');
      expect(
        nav.querySelector('.ohmyui-pagination__info-range')?.textContent,
      ).toBe('1–50');
    });
  });

  it('should go to the last page when the current page is past it', () => {
    const onPageChange = vi.fn();
    renderPagination({ totalItems: 50, currentPage: 8, onPageChange });
    expect(onPageChange).toHaveBeenCalledWith(5);
  });

  describe('jump to page', () => {
    it('should go to the typed page on Enter and clear the field', () => {
      const onPageChange = vi.fn();
      const { nav } = renderPagination({
        totalItems: 200,
        showJumpToPage: true,
        onPageChange,
      });
      const input = nav.querySelector(
        '.ohmyui-pagination__jump-input',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: '15' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onPageChange).toHaveBeenCalledWith(15);
      expect(input.value).toBe('');
    });

    it('should go to the whole page of a page with decimals', () => {
      const onPageChange = vi.fn();
      const { nav } = renderPagination({
        totalItems: 200,
        showJumpToPage: true,
        onPageChange,
      });
      const input = nav.querySelector(
        '.ohmyui-pagination__jump-input',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: '7.5' } });
      fireEvent.blur(input);
      expect(onPageChange).toHaveBeenCalledWith(7);
    });

    it('should do nothing when the field is empty', () => {
      const onPageChange = vi.fn();
      const { nav } = renderPagination({
        totalItems: 200,
        showJumpToPage: true,
        onPageChange,
      });
      fireEvent.blur(
        nav.querySelector('.ohmyui-pagination__jump-input') as HTMLElement,
      );
      expect(onPageChange).not.toHaveBeenCalled();
    });
  });

  describe('range summary', () => {
    it('should show the range of the current page', () => {
      const { nav } = renderPagination({ totalItems: 237, currentPage: 24 });
      expect(nav.querySelector('.ohmyui-pagination__info')?.textContent).toBe(
        '231–237 of 237',
      );
    });

    it('should say that there are no results without items', () => {
      const { nav } = renderPagination({ totalItems: 0 });
      expect(
        nav.querySelector('.ohmyui-pagination__info--empty')?.textContent,
      ).toBe('No results');
    });
  });
});
