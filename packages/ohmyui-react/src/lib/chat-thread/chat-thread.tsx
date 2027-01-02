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
 * @file chat-thread.tsx
 * @description ChatThread (`ohmyui-chat-thread`): the messages of a
 * conversation in a log that stays at the end as messages arrive, keeps its
 * place when older messages are loaded above, separates the days and the new
 * messages, and has a button that goes back to the end with the number of
 * messages not seen yet. It renders the same HTML as ChatThreadComponent of the
 * Angular library.
 */

'use client';

import {
  createElement,
  memo,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { ChevronDown, MessagesSquare } from 'lucide-react';
import {
  ChatScroller,
  chatDayText,
  chatEndText,
  chatRows,
  messageCount,
  type ChatMessageGroupPosition,
  type ChatThreadKey,
  type ChatThreadMessage,
  type ChatThreadRow,
  type ReactionToggle,
} from '@ohmyopensource/ohmyui-core-js';
import {
  OhmyuiChatMessage,
  type OhmyuiChatAttachmentEvent,
  type OhmyuiChatMessageSize,
  type OhmyuiChatMessageVariant,
} from '../chat-message/chat-message.js';
import { OhmyuiEmptyState } from '../empty-state/empty-state.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiReactions } from '../reactions/reactions.js';
import { OhmyuiSpinner } from '../spinner/spinner.js';
import { classNames } from '../utils/class-names.js';
import { useInBrowser } from '../utils/in-browser.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';

export type {
  ChatThreadKey as OhmyuiChatThreadKey,
  ChatThreadMessage as OhmyuiChatThreadMessage,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the outgoing bubbles, of the separators and of the focus. */
export type OhmyuiChatThreadVariant = OhmyuiChatMessageVariant;
/** Size of the messages. */
export type OhmyuiChatThreadSize = OhmyuiChatMessageSize;

/** Place of a message, for `renderMessage` and `renderActions`. */
export interface OhmyuiChatThreadMessageContext {
  /** Place of the message in the group of its author. */
  position: ChatMessageGroupPosition;
  /** Index of the message in the thread. */
  index: number;
}

/** A reaction added or removed by the user on a message. */
export interface OhmyuiChatThreadReaction extends ReactionToggle {
  /** The message. */
  message: ChatThreadMessage;
}

/** A click on the quote of a message. */
export interface OhmyuiChatThreadReply {
  /** The message with the quote. */
  message: ChatThreadMessage;
  /** Key of the quoted message. */
  id: ChatThreadKey;
  /** Whether the quoted message is in the thread and was scrolled to. */
  found: boolean;
}

/** A click on an attachment of a message. */
export interface OhmyuiChatThreadAttachment extends OhmyuiChatAttachmentEvent {
  /** The message. */
  message: ChatThreadMessage;
}

/** Functions that scroll a thread, given by `handleRef`. */
export interface OhmyuiChatThreadHandle {
  /** Scrolls to the end; `smooth` animates the scroll. */
  scrollToEnd: (behavior?: ScrollBehavior) => void;
  /**
   * Scrolls to a message, in the middle of the log, and highlights it for a
   * moment; `auto` skips the animation. It returns whether the message is in
   * the thread.
   */
  scrollToMessage: (id: ChatThreadKey, behavior?: ScrollBehavior) => boolean;
}

/** Content made from a message and its place. */
type RenderMessage = (
  message: ChatThreadMessage,
  context: OhmyuiChatThreadMessageContext,
) => ReactNode;

/** Props of ChatThread. */
export interface OhmyuiChatThreadProps {
  /** Messages from the oldest to the newest. */
  messages?: readonly ChatThreadMessage[];
  /** Key of the first message not read yet: a separator goes before it. */
  unreadFrom?: ChatThreadKey | null;
  /** Longest pause between two messages of a group, in minutes. */
  groupWithin?: number;
  /** Whether older messages are loading: a spinner shows at the start. */
  loading?: boolean;
  /** Height of the thread, as a CSS length. */
  height?: string;
  /** Whether incoming messages have a column for the avatars. */
  showAvatars?: boolean;
  /** Color of the outgoing bubbles, of the separators and of the focus. */
  variant?: OhmyuiChatThreadVariant;
  /** Size of the messages. */
  size?: OhmyuiChatThreadSize;
  /** Title of the empty thread; the text of the current language without it. */
  emptyTitle?: string;
  /** Text of the empty thread; the text of the current language without it. */
  emptyDescription?: string;
  /** Name of the log; "Messages" in the current language without it. */
  ariaLabel?: string;
  /** Content of a message, in place of ChatMessage. */
  renderMessage?: RenderMessage;
  /**
   * Actions beside the bubble of a message. Define the function outside the
   * component, or keep it with `useCallback`, so that a new message does not
   * draw the others again.
   */
  renderActions?: RenderMessage;
  /** Who is writing, under the log, such as a TypingIndicator. */
  typing?: ReactNode;
  /** Called near the start, to load older messages. */
  onStartReached?: () => void;
  /** Called when the log reaches the end or leaves it. */
  onAtEndChange?: (atEnd: boolean) => void;
  /** Called with a reaction added or removed by the user. */
  onReactionToggled?: (reaction: OhmyuiChatThreadReaction) => void;
  /** Called when the user clicks the quote of a message. */
  onReplyClicked?: (reply: OhmyuiChatThreadReply) => void;
  /** Called when the user clicks an attachment. */
  onAttachmentClicked?: (click: OhmyuiChatThreadAttachment) => void;
  /** Called with a failed message that the user wants to send again. */
  onRetried?: (message: ChatThreadMessage) => void;
  /** Receives the functions that scroll the thread. */
  handleRef?: Ref<OhmyuiChatThreadHandle>;
  /** The log, which scrolls. */
  ref?: Ref<HTMLDivElement>;
}

/** Messages of an empty thread, the same at every render. */
const NO_MESSAGES: readonly ChatThreadMessage[] = [];

/** The log takes the focus, so that the keys scroll it. */
const LOG_TAB_INDEX = 0;

/** What the user does on the messages. */
interface MessageHandlers {
  react: (message: ChatThreadMessage, toggle: ReactionToggle) => void;
  reply: (message: ChatThreadMessage, id: ChatThreadKey) => void;
  open: (message: ChatThreadMessage, click: OhmyuiChatAttachmentEvent) => void;
  retry: (message: ChatThreadMessage) => void;
}

/** Props of Message. */
interface MessageProps extends OhmyuiChatThreadMessageContext {
  message: ChatThreadMessage;
  highlighted: boolean;
  showAvatar: boolean;
  variant: OhmyuiChatThreadVariant;
  size: OhmyuiChatThreadSize;
  renderMessage: RenderMessage | undefined;
  renderActions: RenderMessage | undefined;
  handlers: RefObject<MessageHandlers>;
}

/** A message of the thread, drawn again only when something of it changes. */
const Message = memo(function Message({
  message,
  position,
  index,
  highlighted,
  showAvatar,
  variant,
  size,
  renderMessage,
  renderActions,
  handlers,
}: MessageProps) {
  if (renderMessage) return renderMessage(message, { position, index });
  const { reactions } = message;
  return (
    <OhmyuiChatMessage
      text={message.text}
      direction={message.direction}
      author={message.author}
      avatar={message.avatar}
      showAvatar={showAvatar}
      time={message.time}
      status={message.status}
      edited={message.edited}
      deleted={message.deleted}
      reply={message.reply}
      attachments={message.attachments}
      groupPosition={position}
      highlighted={highlighted}
      variant={variant}
      size={size}
      actions={renderActions?.(message, { position, index })}
      reactions={
        reactions?.length ? (
          <OhmyuiReactions
            size="sm"
            reactions={reactions}
            variant={variant}
            onToggled={(toggle) => handlers.current.react(message, toggle)}
          />
        ) : null
      }
      onRetried={() => handlers.current.retry(message)}
      onReplyClicked={(id) => handlers.current.reply(message, id)}
      onAttachmentClicked={(click) => handlers.current.open(message, click)}
    />
  );
});

/**
 * The messages of a conversation, from the oldest to the newest, in a log
 * (`role="log"`) that screen readers read as messages arrive. The thread groups
 * the messages of the same author that follow each other, adds a separator for
 * each day ("Today", "Yesterday", the weekday or the date) and one before
 * `unreadFrom`, where it opens. At the end it stays at the end when messages
 * arrive, and always after a message of the user; higher up it keeps its place,
 * also when older messages are added above, and a button goes back to the end
 * with the number of messages arrived since. Near the start it calls
 * `onStartReached`, to load older messages, and shows a spinner while
 * `loading`. Each message is a ChatMessage with its reactions, or the content
 * of `renderMessage`; `renderActions` adds actions beside each bubble. A click
 * on a quote goes to the quoted message and highlights it. The thread does not
 * send anything: its callbacks tell the application what the user did.
 */
export function OhmyuiChatThread({
  messages = NO_MESSAGES,
  unreadFrom = null,
  groupWithin = 5,
  loading = false,
  height = '24rem',
  showAvatars = true,
  variant = 'primary',
  size = 'md',
  emptyTitle = '',
  emptyDescription = '',
  ariaLabel = '',
  renderMessage,
  renderActions,
  typing,
  onStartReached,
  onAtEndChange,
  onReactionToggled,
  onReplyClicked,
  onAttachmentClicked,
  onRetried,
  handleRef,
  ref,
}: OhmyuiChatThreadProps) {
  const { locale, messages: allTexts } = useOhmyuiI18n();
  const texts = allTexts.chatThread;
  const log = useRef<HTMLDivElement>(null);
  const logRef = useMemo(() => mergeRefs(log, ref), [ref]);
  const content = useRef<HTMLDivElement>(null);

  // A server does not know the time zone of the reader: the days come in the
  // browser.
  const days = useInBrowser();
  const rows = useMemo(
    () => chatRows(messages, { unreadFrom, groupWithin, days }),
    [messages, unreadFrom, groupWithin, days],
  );

  const [scroller] = useState(() => new ChatScroller());
  const view = useSyncExternalStore(
    scroller.subscribe,
    () => scroller.view,
    () => scroller.view,
  );
  const [, setAttached] = useState(false);

  useLayoutEffect(() => {
    scroller.listen({
      atEndChange: onAtEndChange,
      startReached: onStartReached,
    });
  }, [scroller, onAtEndChange, onStartReached]);

  useLayoutEffect(() => {
    scroller.update({ messages, unreadFrom, loading });
  }, [scroller, messages, unreadFrom, loading]);

  useLayoutEffect(() => {
    if (!log.current || !content.current) return undefined;
    const detach = scroller.attach(log.current, content.current);
    // React follows the scroller only after the first paint: this change of
    // state draws its view before it.
    setAttached(true);
    return detach;
  }, [scroller]);

  useImperativeHandle(
    handleRef,
    () => ({
      scrollToEnd: (behavior) => scroller.scrollToEnd(behavior),
      scrollToMessage: (id, behavior) => scroller.scrollToMessage(id, behavior),
    }),
    [scroller],
  );

  const handlers = useLatest<MessageHandlers>({
    react: (message, toggle) => onReactionToggled?.({ ...toggle, message }),
    reply: (message, id) => {
      const found = scroller.scrollToMessage(id);
      onReplyClicked?.({ message, id, found });
    },
    open: (message, click) => onAttachmentClicked?.({ ...click, message }),
    retry: (message) => onRetried?.(message),
  });

  /** Goes to the end from the button, keeping the focus in the log. */
  function goToEnd(): void {
    log.current?.focus({ preventScroll: true });
    scroller.scrollToEnd('smooth');
  }

  /** Content of a row: a separator or a message. */
  function renderRow(row: ChatThreadRow): ReactNode {
    if (row.kind === 'message') {
      const { message, position, index } = row;
      return (
        <Message
          message={message}
          position={position}
          index={index}
          highlighted={view.highlighted === message.id}
          showAvatar={showAvatars}
          variant={variant}
          size={size}
          renderMessage={renderMessage}
          renderActions={renderActions}
          handlers={handlers}
        />
      );
    }
    if (row.kind === 'unread') {
      return (
        <p className="ohmyui-chat-thread__separator ohmyui-chat-thread__separator--unread">
          <span className="ohmyui-chat-thread__separator-label">
            {texts.unread}
          </span>
        </p>
      );
    }
    return (
      <p className="ohmyui-chat-thread__separator">
        <time
          className="ohmyui-chat-thread__separator-label"
          dateTime={row.day}
        >
          {chatDayText(row.time, Date.now(), texts, locale)}
        </time>
      </p>
    );
  }

  const classes = classNames({
    'ohmyui-chat-thread': true,
    [`ohmyui-chat-thread--${variant}`]: true,
    [`ohmyui-chat-thread--${size}`]: true,
  });
  return createElement(
    'ohmyui-chat-thread',
    null,
    <div className={classes} style={{ height }}>
      <div className="ohmyui-chat-thread__viewport">
        <div
          ref={logRef}
          className="ohmyui-chat-thread__log"
          role="log"
          tabIndex={LOG_TAB_INDEX}
          aria-label={ariaLabel || texts.label}
          aria-busy={loading || undefined}
        >
          <div className="ohmyui-chat-thread__loading" aria-hidden="true">
            {loading ? (
              <>
                <OhmyuiSpinner size="sm" variant={variant} decorative />
                <span>{texts.loading}</span>
              </>
            ) : null}
          </div>
          <div ref={content} className="ohmyui-chat-thread__content">
            {rows.map((row) => (
              <div
                key={row.key}
                className="ohmyui-chat-thread__row"
                data-key={row.key}
              >
                {renderRow(row)}
              </div>
            ))}
            {rows.length === 0 ? (
              <div
                className={classNames({
                  'ohmyui-chat-thread__empty': true,
                  'ohmyui-chat-thread__empty--hidden': loading,
                })}
              >
                <OhmyuiEmptyState
                  size="sm"
                  variant={variant}
                  icon={<MessagesSquare />}
                  title={emptyTitle || texts.emptyTitle}
                  description={emptyDescription || texts.emptyDescription}
                />
              </div>
            ) : null}
          </div>
        </div>
        {view.atEnd ? null : (
          <button
            type="button"
            className="ohmyui-chat-thread__end"
            aria-label={chatEndText(view.unseen, texts)}
            onClick={goToEnd}
          >
            <span className="ohmyui-chat-thread__end-icon" aria-hidden="true">
              <ChevronDown />
            </span>
            <span className="ohmyui-chat-thread__count" aria-hidden="true">
              {view.unseen > 0 ? messageCount(view.unseen) : ''}
            </span>
          </button>
        )}
      </div>
      <div className="ohmyui-chat-thread__typing">{typing}</div>
      <span className="ohmyui-chat-thread__status" role="status">
        {loading ? texts.loading : ''}
      </span>
    </div>,
  );
}
