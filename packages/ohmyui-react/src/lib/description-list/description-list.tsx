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
 * @file description-list.tsx
 * @description DescriptionList (`ohmyui-description-list`): pairs of a term
 * and its value in a native description list, side by side, one under the
 * other or in columns, with icons, elements as values, a title and a frame
 * like a card, in eight colors and three sizes. It renders the same HTML as
 * DescriptionListComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';
import {
  clampDescriptionColumns,
  clampHeadingLevel,
  descriptionSpan,
  descriptionValues,
  firstDescriptionRow,
  fittingDescriptionColumns,
  type DescriptionValue,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';

export type { DescriptionValue as OhmyuiDescriptionValue } from '@ohmyopensource/ohmyui-core-js';

/** Color of the icon tiles. */
export type OhmyuiDescriptionListVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the text and of the space between the pairs. */
export type OhmyuiDescriptionListSize = 'sm' | 'md' | 'lg';
/**
 * Place of the values: beside their term (`inline`), under it (`stacked`) or
 * under it in columns (`grid`).
 */
export type OhmyuiDescriptionListLayout = 'inline' | 'stacked' | 'grid';
/**
 * Look of the pairs: nothing between them (`plain`), a line between them
 * (`divided`), or a tinted background on every other pair, on every pair in a
 * grid (`striped`).
 */
export type OhmyuiDescriptionListAppearance = 'plain' | 'divided' | 'striped';

/** A pair of a term and its value. */
export interface OhmyuiDescriptionItem {
  /** Term, as "Email". */
  term: string;
  /**
   * Value; each element of an array is a value of its own. Without a value the
   * pair shows `emptyText`, or a dash read as "Not provided".
   */
  value?: DescriptionValue;
  /** Elements in place of `value`, such as a Badge or a Link. */
  content?: ReactNode;
  /** Icon in a tile before the term, such as `<Mail />` from lucide-react. */
  icon?: ReactNode;
  /** Columns taken by the pair in a grid. */
  span?: number;
}

/** Props of DescriptionList. */
export interface OhmyuiDescriptionListProps {
  /** Pairs, in order. */
  items?: readonly OhmyuiDescriptionItem[];
  /** Place of the values. */
  layout?: OhmyuiDescriptionListLayout;
  /** Columns of a grid, from 1 to 6. */
  columns?: number;
  /** Look of the pairs. */
  appearance?: OhmyuiDescriptionListAppearance;
  /** Color of the icon tiles. */
  variant?: OhmyuiDescriptionListVariant;
  /** Size of the text and of the space between the pairs. */
  size?: OhmyuiDescriptionListSize;
  /** Title above the list. */
  title?: string;
  /** Text under the title. */
  subtitle?: string;
  /** Level of the heading of the title, from 1 to 6. */
  headingLevel?: number;
  /** Actions beside the title or the subtitle, such as a Button. */
  actions?: ReactNode;
  /** Whether the list is in a frame like a card. */
  framed?: boolean;
  /** Text of a pair without a value, in place of a dash. */
  emptyText?: string;
  /**
   * Width in pixels below which values beside their term go under it; 0
   * never.
   */
  stackBelow?: number;
  /** Element around the title and the list, inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/** CSS variable that holds the columns of a grid. */
const COLUMNS = '--ohmyui-description-list-columns';

/**
 * Pairs of a term and its value: a native `dl` with each pair in a `div`, so
 * that screen readers read each term with its value. The values are beside
 * their term, under it, or under it in up to `columns` columns, and a pair can
 * take more than one; side by side below `stackBelow` pixels of width they go
 * one under the other, and a grid loses a column every time a column would be
 * narrower than 12em. A value can be a text, a list of values or the elements
 * of `content`; without a value the pair says so. `title` and `subtitle` go
 * above the list, with the `actions`, and `framed` draws a frame like a card.
 */
export function OhmyuiDescriptionList({
  items = [],
  layout = 'inline',
  columns = 2,
  appearance = 'divided',
  variant = 'primary',
  size = 'md',
  title = '',
  subtitle = '',
  headingLevel = 3,
  actions,
  framed = false,
  emptyText = '',
  stackBelow = 480,
  ref,
}: OhmyuiDescriptionListProps) {
  const texts = useOhmyuiI18n().messages.descriptionList;
  const root = useRef<HTMLDivElement>(null);
  const rootRef = useMemo(() => mergeRefs(root, ref), [ref]);
  const list = useRef<HTMLDListElement>(null);

  // Columns that fit the width, or null before the list is measured.
  const [fitting, setFitting] = useState<number | null>(null);
  const maxColumns = clampDescriptionColumns(columns);
  const shownColumns =
    layout === 'grid'
      ? Math.min(fitting ?? maxColumns, maxColumns)
      : maxColumns;

  /**
   * Puts values beside their term under it when narrow, and fits the columns
   * of a grid to the width. The class and the columns are set on the element,
   * so that the other layout never shows for a frame.
   */
  const fit = useLatest(() => {
    const width = list.current?.clientWidth ?? 0;
    if (!root.current || !list.current || width === 0) return;
    root.current.classList.toggle(
      'ohmyui-description-list--narrow',
      layout === 'inline' && width < stackBelow,
    );
    if (layout !== 'grid') return;
    const style = getComputedStyle(list.current);
    const count = fittingDescriptionColumns(
      width,
      parseFloat(style.columnGap) || 0,
      parseFloat(style.fontSize) || 16,
    );
    root.current.style.setProperty(COLUMNS, `${Math.min(count, maxColumns)}`);
    setFitting(count);
  });

  // Every render can change the size of the text and the layout.
  useLayoutEffect(() => fit.current());
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => fit.current());
    observer.observe(element);
    return () => observer.disconnect();
  }, [fit]);

  /** Values of a pair: its elements, its texts, or the text without them. */
  function renderValues(item: OhmyuiDescriptionItem): ReactNode {
    if (item.content !== undefined && item.content !== null) {
      return <dd className="ohmyui-description-list__value">{item.content}</dd>;
    }
    const values = descriptionValues(item.value);
    if (values.length > 0) {
      return values.map((value, index) => (
        <dd key={index} className="ohmyui-description-list__value">
          {value}
        </dd>
      ));
    }
    return (
      <dd className="ohmyui-description-list__value ohmyui-description-list__value--empty">
        {emptyText || (
          <>
            <span aria-hidden="true">—</span>
            <span className="ohmyui-description-list__hidden">
              {texts.empty}
            </span>
          </>
        )}
      </dd>
    );
  }

  const spans = items.map((item) => descriptionSpan(item.span));
  const firstRow =
    layout === 'grid' ? firstDescriptionRow(spans, shownColumns) : 1;
  const classes = classNames({
    'ohmyui-description-list': true,
    [`ohmyui-description-list--${layout}`]: true,
    [`ohmyui-description-list--${appearance}`]: true,
    [`ohmyui-description-list--${variant}`]: true,
    [`ohmyui-description-list--${size}`]: true,
    'ohmyui-description-list--framed': framed,
  });
  return createElement(
    'ohmyui-description-list',
    null,
    <div
      ref={rootRef}
      className={classes}
      style={{ [COLUMNS]: shownColumns } as CSSProperties}
    >
      {title || subtitle ? (
        <div className="ohmyui-description-list__header">
          <div className="ohmyui-description-list__heading">
            {title ? (
              <p
                className="ohmyui-description-list__title"
                role="heading"
                aria-level={clampHeadingLevel(headingLevel)}
              >
                {title}
              </p>
            ) : null}
            {subtitle ? (
              <p className="ohmyui-description-list__subtitle">{subtitle}</p>
            ) : null}
          </div>
          <div className="ohmyui-description-list__actions">{actions}</div>
        </div>
      ) : null}
      <dl ref={list} className="ohmyui-description-list__list">
        {items.map((item, index) => (
          <div
            key={index}
            className={classNames({
              'ohmyui-description-list__item': true,
              'ohmyui-description-list__item--first': index < firstRow,
            })}
            style={
              {
                '--ohmyui-description-list-span': spans[index],
              } as CSSProperties
            }
          >
            <dt className="ohmyui-description-list__term">
              {item.icon ? (
                <span
                  className="ohmyui-description-list__tile"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
              ) : null}
              <span>{item.term}</span>
            </dt>
            {renderValues(item)}
          </div>
        ))}
      </dl>
    </div>,
  );
}
