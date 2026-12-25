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
import { NgClass, NgTemplateOutlet } from '@angular/common';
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
import { OhmyuiI18n } from '../i18n/i18n';
import { ReactionsComponent } from '../reactions/reactions';
import type { ReactionToggle } from '../reactions/reactions';
import { SpinnerComponent } from '../spinner/spinner';
import {
  ChatScroller,
  chatDayText,
  chatEndText,
  chatRows,
  messageCount,
} from '@ohmyopensource/ohmyui-core-js';
import type {
  ChatThreadKey,
  ChatThreadMessage,
  ChatThreadRow,
  OhmyuiMessages,
} from '@ohmyopensource/ohmyui-core-js';

export type {
  ChatThreadKey,
  ChatThreadMessage,
} from '@ohmyopensource/ohmyui-core-js';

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
  private readonly scroller = new ChatScroller();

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
  /** The end, the messages not seen yet and the highlighted message. */
  readonly view = signal(this.scroller.view);

  constructor() {
    this.scroller.subscribe(() => this.view.set(this.scroller.view));
    this.scroller.listen({
      atEndChange: (atEnd) => this.zone.run(() => this.atEndChange.emit(atEnd)),
      startReached: () => this.zone.run(() => this.startReached.emit()),
    });
    let detach: (() => void) | undefined;
    afterNextRender(() => {
      detach = this.zone.runOutsideAngular(() =>
        this.scroller.attach(
          this.logRef.nativeElement,
          this.contentRef.nativeElement,
        ),
      );
    });
    inject(DestroyRef).onDestroy(() => detach?.());
  }

  ngOnChanges(changes: SimpleChanges): void {
    const { messages, unreadFrom, groupWithin, loading } = changes;
    if (messages || unreadFrom || groupWithin) {
      this.rows = chatRows(this.messages, {
        unreadFrom: this.unreadFrom,
        groupWithin: this.groupWithin,
      });
    }
    if (messages || unreadFrom || loading) {
      afterNextRender(() => this.updateScroller(), {
        injector: this.injector,
      });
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
    return chatEndText(this.view().unseen, this.texts);
  }

  /** Number shown on the button that goes to the end. */
  get unseenText(): string {
    const { unseen } = this.view();
    return unseen > 0 ? messageCount(unseen) : '';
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
    return chatDayText(time, Date.now(), this.texts, this.i18n.locale());
  }

  /**
   * Scrolls to the end of the log.
   *
   * @param behavior Smooth or instant scrolling.
   */
  scrollToEnd(behavior: ScrollBehavior = 'auto'): void {
    this.zone.runOutsideAngular(() => this.scroller.scrollToEnd(behavior));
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
    return this.zone.runOutsideAngular(() =>
      this.scroller.scrollToMessage(id, behavior),
    );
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

  /** Tells the scroller the messages, whose rows are now on the page. */
  private updateScroller(): void {
    const { messages, unreadFrom, loading } = this;
    this.zone.runOutsideAngular(() =>
      this.scroller.update({ messages, unreadFrom, loading }),
    );
  }
}
