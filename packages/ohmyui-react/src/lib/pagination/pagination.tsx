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
 * @file pagination.tsx
 * @description Pagination (`ohmyui-pagination`): page navigation with first,
 * previous, next and last buttons, a page size selector, a jump-to-page field
 * and a range summary, in seven variants, three emphasis styles and four
 * sizes, controlled or keeping the page itself. It renders the same HTML as
 * PaginationComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import {
  clampPage,
  interpolate,
  pageCount,
  pageList,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

export type { PageItem as OhmyuiPageItem } from '@ohmyopensource/ohmyui-core-js';

/** Color of the current page in a pagination. */
export type OhmyuiPaginationVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Size of a pagination. */
export type OhmyuiPaginationSize = 'xs' | 'sm' | 'md' | 'lg';
/**
 * Emphasis of the current page: a filled button with a shadow (`filled`), a
 * tinted button (`soft`) or colored text only (`minimal`).
 */
export type OhmyuiPaginationEmphasis = 'filled' | 'soft' | 'minimal';

/** Props of Pagination. */
export interface OhmyuiPaginationProps {
  /** Total number of items. */
  totalItems?: number;
  /**
   * Number of items per page, set by the application together with
   * `onPageSizeChange`. Leave it out to let the pagination keep it.
   */
  pageSize?: number;
  /** Number of items per page at the start when `pageSize` is left out. */
  defaultPageSize?: number;
  /**
   * Current page, starting from 1, set by the application together with
   * `onPageChange`. Leave it out to let the pagination keep it.
   */
  currentPage?: number;
  /** Page at the start when `currentPage` is left out. */
  defaultCurrentPage?: number;
  /** Choices of the page size selector. */
  pageSizeOptions?: number[];
  /**
   * Highest number of page buttons, first and last page included. Ellipses
   * replace the other pages.
   */
  maxVisiblePages?: number;
  /** Whether the page size selector is shown. */
  showPageSizeSelector?: boolean;
  /** Whether the range summary is shown. */
  showInfo?: boolean;
  /** Whether the first and last page buttons are shown. */
  showFirstLast?: boolean;
  /** Whether the jump-to-page field is shown. */
  showJumpToPage?: boolean;
  /** Whether every control is disabled. */
  disabled?: boolean;
  /** Color of the current page. */
  variant?: OhmyuiPaginationVariant;
  /** Size of the pagination. */
  size?: OhmyuiPaginationSize;
  /** Emphasis of the current page. */
  emphasis?: OhmyuiPaginationEmphasis;
  /**
   * Whether the first and last page buttons are also shown on small screens.
   */
  showFirstLastOnMobile?: boolean;
  /** Name of the navigation for screen readers; "Pagination" by default. */
  ariaLabel?: string;
  /**
   * Called with the page to show: the chosen page, 1 after a page size
   * change, or the last page when the current page is past it.
   */
  onPageChange?: (page: number) => void;
  /** Called with the page size chosen in the selector. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Navigation element. */
  ref?: Ref<HTMLElement>;
}

/** Page navigation for a list split into pages. */
export function OhmyuiPagination({
  totalItems = 0,
  pageSize,
  defaultPageSize = 10,
  currentPage,
  defaultCurrentPage = 1,
  pageSizeOptions = [10, 25, 50, 100],
  maxVisiblePages = 5,
  showPageSizeSelector = true,
  showInfo = true,
  showFirstLast = true,
  showJumpToPage = false,
  disabled = false,
  variant = 'primary',
  size = 'md',
  emphasis = 'filled',
  showFirstLastOnMobile = false,
  ariaLabel = '',
  onPageChange,
  onPageSizeChange,
  ref,
}: OhmyuiPaginationProps) {
  const texts = useOhmyuiI18n().messages.pagination;
  const [page, setOwnPage] = useFieldValue(currentPage, defaultCurrentPage);
  const [rows, setOwnRows] = useFieldValue(pageSize, defaultPageSize);
  const [jumpValue, setJumpValue] = useState('');

  // Clear the jump-to-page field when the number of pages can change.
  const pagesKey = `${totalItems}/${rows}`;
  const [lastPagesKey, setLastPagesKey] = useState(pagesKey);
  if (pagesKey !== lastPagesKey) {
    setLastPagesKey(pagesKey);
    setJumpValue('');
  }

  const totalPages = pageCount(totalItems, rows);
  const isFirst = page <= 1;
  const isLast = page >= totalPages;
  const rangeStart = totalItems === 0 ? 0 : (page - 1) * rows + 1;
  const rangeEnd = Math.min(page * rows, totalItems);

  // Go to the last page when the current one is past it.
  useEffect(() => {
    if (disabled || page <= totalPages) return;
    setOwnPage(totalPages);
    onPageChange?.(totalPages);
  }, [disabled, page, totalPages, setOwnPage, onPageChange]);

  /**
   * Goes to the page, kept within the existing pages and without decimals,
   * unless it is the current page or the pagination is disabled.
   */
  function goTo(target: number): void {
    if (disabled) return;
    const clamped = clampPage(target, totalPages);
    if (clamped === page) return;
    setOwnPage(clamped);
    onPageChange?.(clamped);
  }

  /** Goes to the page typed in the jump-to-page field and clears it. */
  function jump(): void {
    if (jumpValue === '') return;
    const target = Number(jumpValue);
    setJumpValue('');
    if (Number.isFinite(target)) goTo(target);
  }

  /** Goes to the typed page on Enter. */
  function handleJumpKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter') jump();
  }

  /** Changes the page size and goes back to the first page. */
  function handlePageSizeChange(event: ChangeEvent<HTMLSelectElement>): void {
    if (disabled) return;
    const value = Number(event.target.value);
    setOwnRows(value);
    onPageSizeChange?.(value);
    setOwnPage(1);
    onPageChange?.(1);
  }

  const classes = classNames({
    'ohmyui-pagination': true,
    [`ohmyui-pagination--${size}`]: true,
    [`ohmyui-pagination--${variant}`]: true,
    [`ohmyui-pagination--${emphasis}`]: true,
    'ohmyui-pagination--disabled': disabled,
    'ohmyui-pagination--hide-first-last-mobile': !showFirstLastOnMobile,
  });

  return createElement(
    'ohmyui-pagination',
    null,
    <nav ref={ref} className={classes} aria-label={ariaLabel || texts.label}>
      {showPageSizeSelector ? (
        <label className="ohmyui-pagination__size-label">
          <span className="ohmyui-pagination__size-text">{texts.rows}</span>
          <select
            className="ohmyui-pagination__size-select"
            disabled={disabled}
            value={rows}
            onChange={handlePageSizeChange}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div
        className="ohmyui-pagination__controls"
        role="group"
        aria-label={texts.controls}
      >
        {showFirstLast ? (
          <button
            className="ohmyui-pagination__btn ohmyui-pagination__btn--icon ohmyui-pagination__btn--first-last"
            type="button"
            disabled={isFirst || disabled}
            aria-label={texts.firstPage}
            onClick={() => goTo(1)}
          >
            <ChevronsLeft />
          </button>
        ) : null}
        <button
          className="ohmyui-pagination__btn ohmyui-pagination__btn--icon"
          type="button"
          disabled={isFirst || disabled}
          aria-label={texts.previousPage}
          onClick={() => goTo(page - 1)}
        >
          <ChevronLeft />
        </button>
        <div className="ohmyui-pagination__pages" role="list">
          {pageList(totalPages, page, maxVisiblePages).map((item) =>
            item.type === 'page' ? (
              <span
                key={`page-${item.value}`}
                className="ohmyui-pagination__item"
                role="listitem"
              >
                <button
                  className={classNames({
                    'ohmyui-pagination__btn': true,
                    'ohmyui-pagination__btn--page': true,
                    'ohmyui-pagination__btn--active': item.value === page,
                  })}
                  type="button"
                  disabled={disabled}
                  aria-label={interpolate(texts.page, { page: item.value })}
                  aria-current={item.value === page ? 'page' : undefined}
                  onClick={() => goTo(item.value)}
                >
                  {item.value}
                </button>
              </span>
            ) : (
              <span
                key={`ellipsis-${item.id}`}
                className="ohmyui-pagination__ellipsis"
                role="listitem"
                aria-hidden="true"
              >
                …
              </span>
            ),
          )}
        </div>
        <span className="ohmyui-pagination__mobile-info" aria-live="polite">
          {page} / {totalPages}
        </span>
        <button
          className="ohmyui-pagination__btn ohmyui-pagination__btn--icon"
          type="button"
          disabled={isLast || disabled}
          aria-label={texts.nextPage}
          onClick={() => goTo(page + 1)}
        >
          <ChevronRight />
        </button>
        {showFirstLast ? (
          <button
            className="ohmyui-pagination__btn ohmyui-pagination__btn--icon ohmyui-pagination__btn--first-last"
            type="button"
            disabled={isLast || disabled}
            aria-label={texts.lastPage}
            onClick={() => goTo(totalPages)}
          >
            <ChevronsRight />
          </button>
        ) : null}
      </div>
      {showJumpToPage ? (
        <label className="ohmyui-pagination__jump">
          <span className="ohmyui-pagination__jump-text">{texts.goTo}</span>
          <input
            className="ohmyui-pagination__jump-input"
            type="number"
            min={1}
            max={totalPages}
            disabled={disabled}
            value={jumpValue}
            aria-label={texts.goToPage}
            onChange={(event) => setJumpValue(event.target.value)}
            onKeyDown={handleJumpKeyDown}
            onBlur={jump}
          />
        </label>
      ) : null}
      {showInfo && totalItems > 0 ? (
        <span className="ohmyui-pagination__info">
          <span className="ohmyui-pagination__info-range">
            {rangeStart}–{rangeEnd}
          </span>{' '}
          {texts.of}{' '}
          <span className="ohmyui-pagination__info-total">{totalItems}</span>
        </span>
      ) : null}
      {showInfo && totalItems === 0 ? (
        <span className="ohmyui-pagination__info ohmyui-pagination__info--empty">
          {texts.noResults}
        </span>
      ) : null}
    </nav>,
  );
}
