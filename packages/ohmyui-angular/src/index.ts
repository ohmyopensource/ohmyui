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
 * @file index.ts
 * @description Public API of @ohmyopensource/ohmyui-angular: the components
 * that are ready to use. Draft components are not exported.
 */

export * from './lib/accordion/accordion';
export * from './lib/alert/alert';
export * from './lib/avatar/avatar';
export * from './lib/avatar/avatar-group';
export * from './lib/avatar/avatar-profile-panel';
export * from './lib/badge/badge';
export * from './lib/breadcrumb/breadcrumb';
export * from './lib/button/button';
export * from './lib/calendar/calendar';
export * from './lib/card/card';
export * from './lib/card/card-minimal';
export * from './lib/card/card-nav';
export * from './lib/card/card-review';
export * from './lib/card/card-simple';
export * from './lib/card/card-stat';
export * from './lib/card/card-status';
export * from './lib/card/card-team';
export * from './lib/carousel/carousel';
export * from './lib/carousel/carousel-slide';
export * from './lib/chat-composer/chat-composer';
export * from './lib/chat-message/chat-message';
export * from './lib/chat-thread/chat-thread';
export * from './lib/checkbox/checkbox';
export * from './lib/checkbox/checkbox-group';
export * from './lib/code-block/code-block';
export * from './lib/color-picker/color-picker';
export * from './lib/combobox/combobox';
export * from './lib/command-palette/command-palette';
export * from './lib/command-palette/command-palette-trigger';
export * from './lib/conversation-item/conversation-item';
export * from './lib/copy-button/copy-button';
export * from './lib/data-table/data-table';
export * from './lib/date-picker/date-picker';
export * from './lib/date-time-picker/date-time-picker';
export * from './lib/description-list/description-list';
export * from './lib/description-list/description-value';
export * from './lib/divider/divider';
export * from './lib/dropdown-menu/context-menu-trigger';
export * from './lib/dropdown-menu/dropdown-menu';
export * from './lib/dropdown-menu/dropdown-menu-trigger';
export * from './lib/email/email';
export * from './lib/embed/embed';
export * from './lib/empty-state/empty-state';
export * from './lib/fab/fab';
export * from './lib/file-upload/file-upload';
export * from './lib/filter/filter';
export * from './lib/image/image';
export * from './lib/input/input';
export * from './lib/kbd/kbd';
export * from './lib/lightbox/lightbox';
export * from './lib/link/link';
export * from './lib/list/list';
export * from './lib/modal/modal';
export * from './lib/number-input/number-input';
export * from './lib/otp/otp';
export * from './lib/pagination/pagination';
export * from './lib/popover/popover';
export * from './lib/popover/popover-trigger';
export * from './lib/progress/progress';
export * from './lib/qr-code/qr-code';
export * from './lib/radio/radio-group';
export * from './lib/rating/rating';
export * from './lib/reactions/reactions';
export * from './lib/relative-time/relative-time';
export * from './lib/select/select';
export * from './lib/skeleton/skeleton';
export * from './lib/skeleton/skeleton-card';
export * from './lib/skeleton/skeleton-if';
export * from './lib/skeleton/skeleton-list-item';
export * from './lib/skeleton/skeleton-stat';
export * from './lib/slider/slider';
export * from './lib/speed-dial/speed-dial';
export * from './lib/spinner/spinner';
export * from './lib/stepper/step';
export * from './lib/stepper/stepper';
export * from './lib/switch/switch';
export * from './lib/table/table';
export * from './lib/table/table-cell';
export * from './lib/tabs/tabs';
export * from './lib/tag-input/tag-input';
export * from './lib/text/text';
export * from './lib/time-picker/time-picker';
export * from './lib/timeline/timeline';
export * from './lib/toast/toast';
export * from './lib/toast/toast-container';
export * from './lib/toast/toast-item';
export * from './lib/toggle-group/toggle-group';
export * from './lib/tooltip/tooltip';
export * from './lib/tree-view/tree-view';
export * from './lib/typing-indicator/typing-indicator';
export * from './lib/virtual-list/virtual-item';
export * from './lib/virtual-list/virtual-list';
export {
  OhmyuiI18n,
  provideOhmyuiI18n,
  type OhmyuiI18nConfig,
  type OhmyuiMessagesOverride,
} from './lib/i18n/i18n';
export type {
  OhmyuiLocale,
  OhmyuiMessages,
} from '@ohmyopensource/ohmyui-core-js';
