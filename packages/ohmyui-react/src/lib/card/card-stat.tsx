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
 * @file card-stat.tsx
 * @description CardStat (`ohmyui-card-stat`): a card for a single figure, with
 * an optional icon tile, a prefix and a suffix, a label and a trend. It
 * renders the same HTML as CardStatComponent of the Angular library.
 */

'use client';

import { createElement, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { Card, type CardProps } from './card.js';
import { CardIcon } from './card-icon.js';

/** Change of a figure: its direction and the text that describes it. */
export interface CardStatTrend {
  /** Direction of the change. */
  direction: 'up' | 'down' | 'neutral';
  /** Text of the change, for example `+12%`. */
  value: string;
}

/** Props of CardStat: the ones of Card for its look, and the figure. */
export interface CardStatProps extends Pick<
  CardProps,
  | 'variant'
  | 'padding'
  | 'shadow'
  | 'bordered'
  | 'accentBar'
  | 'stretchHeight'
  | 'ref'
> {
  /** Figure shown in large type. */
  value?: string;
  /** Text that describes the figure. */
  label?: string;
  /** Text before the figure, such as a currency symbol. */
  prefix?: string;
  /** Text after the figure, such as a unit or a percent sign. */
  suffix?: string;
  /** Icon shown in the tile above the figure, such as `<User />`. */
  icon?: ReactNode;
  /** Change of the figure, shown below the label. */
  trend?: CardStatTrend | null;
}

/** Icons of the trend directions. */
const TREND_ICONS: Record<CardStatTrend['direction'], ReactNode> = {
  up: <ArrowUp aria-hidden="true" />,
  down: <ArrowDown aria-hidden="true" />,
  neutral: <ArrowRight aria-hidden="true" />,
};

/** Card for a single figure with a label and an optional trend. */
export function CardStat({
  value = '0',
  label = '',
  prefix = '',
  suffix = '',
  icon = null,
  trend = null,
  variant = 'default',
  ...card
}: CardStatProps) {
  const texts = useOhmyuiI18n().messages.cardStat;
  /** Directions of the trend for screen readers. */
  const trendLabels: Record<CardStatTrend['direction'], string> = {
    up: texts.trendUp,
    down: texts.trendDown,
    neutral: texts.trendNeutral,
  };

  return createElement(
    'ohmyui-card-stat',
    null,
    <Card {...card} variant={variant}>
      <div className="ohmyui-card-stat">
        {icon ? (
          <CardIcon
            className="ohmyui-card-stat__icon"
            icon={icon}
            variant={variant}
          />
        ) : null}
        <div className="ohmyui-card-stat__figure">
          {prefix ? (
            <span className="ohmyui-card-stat__affix">{prefix}</span>
          ) : null}
          <span className="ohmyui-card-stat__value">{value}</span>
          {suffix ? (
            <span className="ohmyui-card-stat__affix">{suffix}</span>
          ) : null}
        </div>
        {label ? (
          <span className="ohmyui-card-stat__label">{label}</span>
        ) : null}
        {trend ? (
          <span
            className={`ohmyui-card-stat__trend ohmyui-card-stat__trend--${trend.direction}`}
          >
            {TREND_ICONS[trend.direction]}
            <span className="ohmyui-card-stat__sr-only">
              {trendLabels[trend.direction]}
            </span>{' '}
            {trend.value}
          </span>
        ) : null}
      </div>
    </Card>,
  );
}
