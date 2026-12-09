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
 * @file chat-thread.ts
 * @description ChatThreadComponent (`ohmyui-chat-thread`): the messages of a
 * conversation in a log that stays at the end as messages arrive, keeps its
 * place when older messages are loaded above, separates the days and the
 * new messages, and has a button that goes back to the end with the number
 * of messages not seen yet.
 */

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  NgZone,
  OnChanges,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT, NgClass, NgTemplateOutlet } from '@angular/common';
import {
  LucideChevronDown,
  LucideDynamicIcon,
  LucideIconData,
  LucideMessagesSquare,
} from '@lucide/angular';
import { ChatMessageComponent } from '../chat-message/chat-message';
import type {
  ChatAttachmentEvent,
  ChatMessageGroupPosition,
  ChatMessageSize,
  ChatMessageVariant,
} from '../chat-message/chat-message';
import { EmptyStateComponent } from '../empty-state/empty-state';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { ReactionsComponent } from '../reactions/reactions';
import type { ReactionToggle } from '../reactions/reactions';
import {
  DAY_MS,
  formatDay,
  formatInstant,
} from '@ohmyopensource/ohmyui-core-js';
import { SpinnerComponent } from '../spinner/spinner';
import { buildRows, dayOf } from './chat-rows';
import type {
  ChatThreadKey,
  ChatThreadMessage,
  ChatThreadRow,
} from './chat-rows';

export type { ChatThreadKey, ChatThreadMessage } from './chat-rows';

/** Color of the outgoing bubbles, of the separators and of the focus. */
export type ChatThreadVariant = ChatMessageVariant;

/** Size of the messages. */
export type ChatThreadSize = ChatMessageSize;

/** Context of the templates of a message. */
export interface ChatThreadMessageContext {
  /** The message. */
  $implicit: ChatThreadMessage;
  /** Place of the message in the group of its author. */
  position: ChatMessageGroupPosition;
  /** Index of the message in the thread. */
  index: number;
}

/** A reaction added or removed by the user on a message. */
export interface ChatThreadReaction extends ReactionToggle {
  /** The message. */
  message: ChatThreadMessage;
}

/** A click on the quote of a message. */
export interface ChatThreadReply {
  /** The message with the quote. */
  message: ChatThreadMessage;
  /** Key of the quoted message. */
  id: ChatThreadKey;
  /** Whether the quoted message is in the thread and was scrolled to. */
  found: boolean;
}

/** A click on an attachment of a message. */
export interface ChatThreadAttachment extends ChatAttachmentEvent {
  /** The message. */
  message: ChatThreadMessage;
}

/** Distance from the end, in pixels, within which the log is at the end. */
const END_MARGIN = 48;

/** Distance from the start, in pixels, that asks for older messages. */
const START_MARGIN = 200;

/** Time during which a message reached from a quote is highlighted. */
const HIGHLIGHT_MS = 2000;

/** Element of a row in view and its distance from the top of the log. */
interface ScrollAnchor {
  key: string;
  offset: number;
}

/**
 * The messages of a conversation, from the oldest to the newest, in a log
 * (`role="log"`) that screen readers read as messages arrive. The thread
 * groups the messages of the same author that follow each other, adds a
 * separator for each day ("Today", "Yesterday", the weekday or the date)
 * and one before `unreadFrom`, where it opens. At the end it stays at the
 * end when messages arrive, and always after a message of the user; higher
 * up it keeps its place, also when older messages are added above, and a
 * button goes back to the end with the number of messages arrived since.
 * Near the start it emits `startReached`, to load older messages, and shows
 * a spinner while `loading`. Each message is a ChatMessage with its
 * reactions, or the content of `messageTemplate`; `actionsTemplate` adds
 * actions beside each bubble. A click on a quote goes to the quoted
 * message and highlights it. The thread does not send anything: its events
 * tell the page what the user did.
 */
@Component({
  selector: 'ohmyui-chat-thread',
  standalone: true,
  imports: [
    NgClass,
    NgTemplateOutlet,
    LucideDynamicIcon,
    ChatMessageComponent,
    EmptyStateComponent,
    ReactionsComponent,
    SpinnerComponent,
  ],
  templateUrl: './chat-thread.html',
  styleUrl: './chat-thread.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatThreadComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly zone = inject(NgZone);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private attached = false;
  private stuck = true;
  private startArmed = true;
  private highlightTimer: ReturnType<typeof setTimeout> | null = null;
  private detach: (() => void) | null = null;

  /** Messages from the oldest to the newest. */
  @Input() messages: readonly ChatThreadMessage[] = [];
  /** Key of the first message not read yet: a separator goes before it. */
  @Input() unreadFrom: ChatThreadKey | null = null;
  /** Longest pause between two messages of a group, in minutes. */
  @Input() groupWithin = 5;
  /** Whether older messages are loading: a spinner shows at the start. */
  @Input() loading = false;
  /** Height of the thread, as a CSS length. */
  @Input() height = '24rem';
  /** Whether incoming messages have a column for the avatars. */
  @Input() showAvatars = true;
  /** Color of the outgoing bubbles, of the separators and of the focus. */
  @Input() variant: ChatThreadVariant = 'primary';
  /** Size of the messages. */
  @Input() size: ChatThreadSize = 'md';
  /** Title of the empty thread; the text of the current language without it. */
  @Input() emptyTitle = '';
  /** Text of the empty thread; the text of the current language without it. */
  @Input() emptyDescription = '';
  /** Name of the log; "Messages" in the current language without it. */
  @Input() ariaLabel = '';
  /** Template of a message, in place of ChatMessage. */
  @Input() messageTemplate: TemplateRef<ChatThreadMessageContext> | null = null;
  /** Template of the actions beside each bubble. */
  @Input() actionsTemplate: TemplateRef<ChatThreadMessageContext> | null = null;

  /** Emitted near the start, to load older messages. */
  @Output() startReached = new EventEmitter<void>();
  /** Emitted when the log reaches the end or leaves it. */
  @Output() atEndChange = new EventEmitter<boolean>();
  /** Emitted with a reaction added or removed by the user. */
  @Output() reactionToggled = new EventEmitter<ChatThreadReaction>();
  /** Emitted when the user clicks the quote of a message. */
  @Output() replyClicked = new EventEmitter<ChatThreadReply>();
  /** Emitted when the user clicks an attachment. */
  @Output() attachmentClicked = new EventEmitter<ChatThreadAttachment>();
  /** Emitted with a failed message that the user wants to send again. */
  @Output() retried = new EventEmitter<ChatThreadMessage>();

  /** The log. */
  @ViewChild('log', { static: true }) logRef!: ElementRef<HTMLElement>;
  /** The content of the log, measured when it grows. */
  @ViewChild('content', { static: true }) contentRef!: ElementRef<HTMLElement>;

  /** Icon of the button that goes to the end. */
  readonly endIcon: LucideIconData = LucideChevronDown.icon;
  /** Icon of the empty thread. */
  readonly emptyIcon: LucideIconData = LucideMessagesSquare.icon;
  /** Rows of the thread. */
  rows: ChatThreadRow[] = [];
  /** Whether the log is at the end. */
  readonly atEnd = signal(true);
  /** Messages arrived since the user left the end. */
  readonly unseen = signal(0);
  /** Key of the highlighted message. */
  readonly highlighted = signal<ChatThreadKey | null>(null);

  constructor() {
    afterNextRender(() => this.attach());
    inject(DestroyRef).onDestroy(() => {
      this.detach?.();
      if (this.highlightTimer !== null) clearTimeout(this.highlightTimer);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['messages'] ||
      changes['unreadFrom'] ||
      changes['groupWithin']
    ) {
      this.rows = buildRows(this.messages, {
        unreadFrom: this.unreadFrom,
        groupWithin: Math.max(this.groupWithin, 0) * 60 * 1000,
      });
    }
    const change = changes['messages'];
    if (change && this.attached) {
      this.update(change.previousValue ?? [], this.messages);
    }
  }

  /** Texts of the component in the current language. */
  get texts(): OhmyuiMessages['chatThread'] {
    return this.i18n.messages().chatThread;
  }

  /** Name of the log. */
  get name(): string {
    return this.ariaLabel || this.texts.label;
  }

  /** Name of the button that goes to the end. */
  get endLabel(): string {
    const count = this.unseen();
    if (count === 0) return this.texts.jump;
    if (count === 1) return this.texts.jumpOne;
    return interpolate(this.texts.jumpMany, { count });
  }

  /** Number shown on the button that goes to the end. */
  get unseenText(): string {
    const count = this.unseen();
    return count > 99 ? '99+' : String(count);
  }

  /** CSS classes of the thread. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-chat-thread--${this.variant}`]: true,
      [`ohmyui-chat-thread--${this.size}`]: true,
    };
  }

  /** Text of a separator of a day. */
  dayLabel(time: number): string {
    const locale = this.i18n.locale();
    const now = Date.now();
    const day = dayOf(time);
    if (day === dayOf(now)) return this.texts.today;
    const today = new Date(now);
    const yesterday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - 1,
    ).getTime();
    if (day === dayOf(yesterday)) return this.texts.yesterday;
    const text =
      now - time < 6 * DAY_MS && time < now
        ? formatInstant(time, locale, { weekday: 'long' })
        : formatDay(time, now, locale, 'long');
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  }

  /**
   * Scrolls to the end of the log.
   *
   * @param behavior Smooth or instant scrolling.
   */
  scrollToEnd(behavior: ScrollBehavior = 'auto'): void {
    const log = this.logRef.nativeElement;
    this.stuck = true;
    log.scrollTo?.({ top: log.scrollHeight, behavior: this.motion(behavior) });
    if (!log.scrollTo) log.scrollTop = log.scrollHeight;
    this.unseen.set(0);
  }

  /**
   * Scrolls to a message, in the middle of the log, and highlights it.
   *
   * @param id Key of the message.
   * @param behavior Smooth or instant scrolling.
   * @returns Whether the message is in the thread.
   */
  scrollToMessage(
    id: ChatThreadKey,
    behavior: ScrollBehavior = 'smooth',
  ): boolean {
    const element = this.rowElement(`message-${id}`);
    if (!element) return false;
    const log = this.logRef.nativeElement;
    const box = log.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const top =
      log.scrollTop + rect.top - box.top - (log.clientHeight - rect.height) / 2;
    this.stuck = false;
    log.scrollTo?.({ top, behavior: this.motion(behavior) });
    this.highlight(id);
    return true;
  }

  /** Goes to the end from the button, keeping the focus in the log. */
  onEnd(): void {
    this.logRef.nativeElement.focus({ preventScroll: true });
    this.scrollToEnd('smooth');
  }

  /** Emits a reaction of the user. */
  onReaction(message: ChatThreadMessage, toggle: ReactionToggle): void {
    this.reactionToggled.emit({ ...toggle, message });
  }

  /** Goes to the quoted message and emits the click. */
  onReply(message: ChatThreadMessage, id: ChatThreadKey): void {
    const found = this.scrollToMessage(id);
    this.replyClicked.emit({ message, id, found });
  }

  /** Emits a click on an attachment. */
  onAttachment(message: ChatThreadMessage, event: ChatAttachmentEvent): void {
    this.attachmentClicked.emit({ ...event, message });
  }

  /** Listens to the log, then opens it at the new messages or at the end. */
  private attach(): void {
    const log = this.logRef.nativeElement;
    this.attached = true;
    this.zone.runOutsideAngular(() => {
      const onScroll = () => this.onScroll();
      log.addEventListener('scroll', onScroll, { passive: true });
      let resize: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resize = new ResizeObserver(() => this.onResize());
        resize.observe(log);
        resize.observe(this.contentRef.nativeElement);
      }
      this.detach = () => {
        log.removeEventListener('scroll', onScroll);
        resize?.disconnect();
      };
    });
    this.open();
  }

  /** Puts the separator of the new messages at the top, or goes to the end. */
  private open(): void {
    const log = this.logRef.nativeElement;
    const separator = this.rowElement('unread');
    if (separator) {
      const box = log.getBoundingClientRect();
      const top = separator.getBoundingClientRect().top - box.top;
      log.scrollTop += top - END_MARGIN / 2;
      const start = this.messages.findIndex((m) => m.id === this.unreadFrom);
      const unseen = this.messages
        .slice(Math.max(start, 0))
        .filter((message) => message.direction !== 'outgoing').length;
      this.onScroll();
      if (!this.atEnd()) this.unseen.set(unseen);
    } else {
      this.scrollToEnd();
      this.onScroll();
    }
  }

  /**
   * Keeps the place of the log when the messages change: at the end when it
   * was at the end or the user sent a message, else on the row in view.
   */
  private update(
    previous: readonly ChatThreadMessage[],
    next: readonly ChatThreadMessage[],
  ): void {
    const log = this.logRef.nativeElement;
    const atEnd = this.distanceToEnd(log) <= END_MARGIN;
    const anchor = atEnd ? null : this.captureAnchor();
    const last = previous.at(-1)?.id;
    const lastIndex = next.findIndex((message) => message.id === last);
    const added = lastIndex === -1 ? [] : next.slice(lastIndex + 1);
    const sent = added.some((message) => message.direction === 'outgoing');
    const first = previous.length === 0;
    this.startArmed = true;
    afterNextRender(
      () => {
        if (first) {
          this.open();
          return;
        }
        if (atEnd || sent) {
          this.scrollToEnd();
        } else {
          if (anchor) this.restoreAnchor(anchor);
          const arrived = added.filter((m) => m.direction !== 'outgoing');
          this.unseen.update((count) => count + arrived.length);
        }
        this.onScroll();
      },
      { injector: this.injector },
    );
  }

  /** Follows the scroll: the end, the messages seen and the start. */
  private onScroll(): void {
    const log = this.logRef.nativeElement;
    const atEnd = this.distanceToEnd(log) <= END_MARGIN;
    this.stuck = atEnd;
    if (atEnd) this.unseen.set(0);
    if (atEnd !== this.atEnd()) {
      this.atEnd.set(atEnd);
      this.zone.run(() => this.atEndChange.emit(atEnd));
    }
    if (log.scrollTop > START_MARGIN) {
      this.startArmed = true;
    } else if (this.startArmed && !this.loading && this.messages.length) {
      this.startArmed = false;
      this.zone.run(() => this.startReached.emit());
    }
  }

  /** Stays at the end when the content or the log change size. */
  private onResize(): void {
    if (this.stuck) {
      const log = this.logRef.nativeElement;
      log.scrollTop = log.scrollHeight;
    }
  }

  /** Distance between the bottom of the view and the end of the log. */
  private distanceToEnd(log: HTMLElement): number {
    return log.scrollHeight - log.scrollTop - log.clientHeight;
  }

  /** The first row in view and its distance from the top of the log. */
  private captureAnchor(): ScrollAnchor | null {
    const log = this.logRef.nativeElement;
    const top = log.getBoundingClientRect().top;
    for (const row of this.rowElements()) {
      const rect = row.getBoundingClientRect();
      if (rect.bottom > top) {
        return { key: row.dataset['key'] ?? '', offset: rect.top - top };
      }
    }
    return null;
  }

  /** Puts the row of an anchor back at its distance from the top. */
  private restoreAnchor(anchor: ScrollAnchor): void {
    const row = this.rowElement(anchor.key);
    if (!row) return;
    const log = this.logRef.nativeElement;
    const offset =
      row.getBoundingClientRect().top - log.getBoundingClientRect().top;
    log.scrollTop += offset - anchor.offset;
  }

  /** Highlights a message for a moment. */
  private highlight(id: ChatThreadKey): void {
    if (this.highlightTimer !== null) clearTimeout(this.highlightTimer);
    this.highlighted.set(id);
    this.highlightTimer = setTimeout(() => {
      this.highlightTimer = null;
      this.highlighted.set(null);
    }, HIGHLIGHT_MS);
  }

  /** Smooth scrolling, unless the user asks for less motion. */
  private motion(behavior: ScrollBehavior): ScrollBehavior {
    const reduce = this.document.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    return reduce ? 'auto' : behavior;
  }

  /** Elements of the rows. */
  private rowElements(): HTMLElement[] {
    return Array.from(
      this.contentRef.nativeElement.querySelectorAll<HTMLElement>(
        ':scope > .ohmyui-chat-thread__row',
      ),
    );
  }

  /** Element of the row with a key. */
  private rowElement(key: string): HTMLElement | null {
    return this.rowElements().find((row) => row.dataset['key'] === key) ?? null;
  }
}
