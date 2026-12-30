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
 * @file i18n.ts
 * @description Language of the texts of the components: OhmyuiI18n, which
 * holds the current language and its texts, and provideOhmyuiI18n, which sets
 * the language and replaces single texts. Without configuration the texts are
 * in English.
 */

import {
  EnvironmentProviders,
  Injectable,
  InjectionToken,
  computed,
  inject,
  makeEnvironmentProviders,
  signal,
} from '@angular/core';
import {
  OHMYUI_TRANSLATIONS,
  OhmyuiLocale,
  OhmyuiMessagesOverride,
  mergeMessages,
} from '@ohmyopensource/ohmyui-core-js';

/**
 * Fills the placeholders of a text. It lives in the JavaScript core: the
 * components import it from here.
 */
export { interpolate } from '@ohmyopensource/ohmyui-core-js';

/** Configuration of the texts of the components. */
export interface OhmyuiI18nConfig {
  /** Language of the texts at startup. English when not set. */
  locale?: OhmyuiLocale;
  /** Texts that replace the default ones, for each language. */
  messages?: Partial<Record<OhmyuiLocale, OhmyuiMessagesOverride>>;
}

const OHMYUI_I18N_CONFIG = new InjectionToken<OhmyuiI18nConfig>(
  'OHMYUI_I18N_CONFIG',
);

/**
 * Sets the language of the texts of the components and the texts that replace
 * the default ones. Add it to the providers of the application.
 *
 * @param config Language and replaced texts.
 */
export function provideOhmyuiI18n(
  config: OhmyuiI18nConfig,
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: OHMYUI_I18N_CONFIG, useValue: config },
  ]);
}

/**
 * Current language of the texts of the components. Changing it with
 * `setLocale` updates every component on the page.
 */
@Injectable({ providedIn: 'root' })
export class OhmyuiI18n {
  private readonly config =
    inject(OHMYUI_I18N_CONFIG, { optional: true }) ?? {};
  private readonly currentLocale = signal<OhmyuiLocale>(
    this.config.locale ?? 'en',
  );

  /** Current language. */
  readonly locale = this.currentLocale.asReadonly();

  /** Texts of the current language, with the replaced texts applied. */
  readonly messages = computed(() =>
    mergeMessages(
      OHMYUI_TRANSLATIONS[this.currentLocale()],
      this.config.messages?.[this.currentLocale()],
    ),
  );

  /**
   * Changes the language of the texts.
   *
   * @param locale New language.
   */
  setLocale(locale: OhmyuiLocale): void {
    this.currentLocale.set(locale);
  }
}
