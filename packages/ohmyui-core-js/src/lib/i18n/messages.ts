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
 * @file messages.ts
 * @description Texts of the components in every language. Generated from
 * packages/ohmyui-i18n/src by `pnpm nx run ohmyui-i18n:generate`: edit the
 * JSON files there, not this file.
 */

/** Language of the texts of the components. */
export type OhmyuiLocale = 'en' | 'it';

/** Texts of the components, grouped by component. */
export interface OhmyuiMessages {
  alert: {
    close: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    note: string;
  };
  avatar: {
    label: string;
    labelWithStatus: string;
    online: string;
    offline: string;
    busy: string;
    away: string;
  };
  avatarGroup: { more: string };
  badge: { remove: string; removeUnlabeled: string };
  breadcrumb: { label: string; expand: string };
  calendar: {
    previousMonth: string;
    nextMonth: string;
    previousYear: string;
    nextYear: string;
    previousYears: string;
    nextYears: string;
    chooseMonth: string;
    chooseYear: string;
    week: string;
  };
  card: { newTab: string };
  cardReview: { rating: string; verified: string };
  cardStat: { trendUp: string; trendDown: string; trendNeutral: string };
  carousel: {
    label: string;
    slides: string;
    roleDescription: string;
    slide: string;
    slideLabel: string;
    slideNamed: string;
    previous: string;
    next: string;
    goTo: string;
    start: string;
    stop: string;
    status: string;
  };
  chatComposer: {
    label: string;
    placeholder: string;
    hint: string;
    hintModifier: string;
    send: string;
    save: string;
    attach: string;
    replyTo: string;
    editing: string;
    cancelReply: string;
    cancelEdit: string;
    remove: string;
    uploading: string;
    failed: string;
    charactersLeft: string;
    charactersLeftOne: string;
    charactersOver: string;
    charactersOverOne: string;
    drop: string;
  };
  chatMessage: {
    you: string;
    edited: string;
    deleted: string;
    sending: string;
    sent: string;
    delivered: string;
    read: string;
    failed: string;
    retry: string;
    inReplyTo: string;
    newTab: string;
  };
  chatThread: {
    label: string;
    today: string;
    yesterday: string;
    unread: string;
    jump: string;
    jumpOne: string;
    jumpMany: string;
    loading: string;
    emptyTitle: string;
    emptyDescription: string;
  };
  codeBlock: { copy: string; label: string; labelNamed: string };
  colorPicker: {
    choose: string;
    change: string;
    clear: string;
    format: string;
    area: string;
    areaRole: string;
    areaValue: string;
    hue: string;
    hueValue: string;
    alpha: string;
    eyeDropper: string;
    swatches: string;
  };
  combobox: {
    clear: string;
    toggle: string;
    loading: string;
    results: string;
    noResults: string;
  };
  commandPalette: {
    label: string;
    search: string;
    searchIn: string;
    placeholder: string;
    commands: string;
    recent: string;
    back: string;
    more: string;
    clear: string;
    loading: string;
    empty: string;
    noResults: string;
    results: string;
    resultsOne: string;
    hintMove: string;
    hintChoose: string;
    hintClose: string;
    enterKey: string;
  };
  conversationItem: {
    you: string;
    typing: string;
    empty: string;
    unreadOne: string;
    unreadMany: string;
    muted: string;
    yesterday: string;
  };
  copyButton: {
    copy: string;
    copied: string;
    copiedMessage: string;
    failed: string;
    failedShort: string;
  };
  dataTable: {
    filterLabel: string;
    pagesLabel: string;
    results: string;
    resultsOne: string;
    noResultsTitle: string;
    noResultsDescription: string;
  };
  datePicker: {
    choose: string;
    chooseRange: string;
    change: string;
    changeRange: string;
    clear: string;
    format: string;
  };
  dateTimePicker: { choose: string; change: string };
  descriptionList: { empty: string };
  email: { send: string; sendLabeled: string };
  embed: { title: string; loading: string; unavailable: string; open: string };
  fileUpload: {
    dropMultiple: string;
    dropSingle: string;
    dropping: string;
    or: string;
    chooseMultiple: string;
    chooseSingle: string;
    list: string;
    remove: string;
    progress: string;
    done: string;
    failed: string;
    added: string;
    addedOne: string;
    removedOne: string;
    rejectedType: string;
    rejectedSize: string;
    rejectedCount: string;
    rejectedSingle: string;
  };
  filter: {
    label: string;
    search: string;
    searchPlaceholder: string;
    clearSearch: string;
    reset: string;
    all: string;
    activeCount: string;
  };
  image: { unavailable: string };
  input: {
    selectPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    clear: string;
  };
  lightbox: {
    label: string;
    close: string;
    previous: string;
    next: string;
    zoomIn: string;
    zoomOut: string;
    image: string;
    thumbnails: string;
    thumbnail: string;
    error: string;
  };
  link: { opensInNewTab: string };
  list: {
    label: string;
    loading: string;
    emptyTitle: string;
    emptyDescription: string;
  };
  modal: { label: string; close: string; cancel: string };
  numberInput: { increase: string; decrease: string };
  otp: { label: string; digits: string; characters: string };
  pagination: {
    label: string;
    rows: string;
    controls: string;
    firstPage: string;
    previousPage: string;
    page: string;
    nextPage: string;
    lastPage: string;
    goTo: string;
    goToPage: string;
    of: string;
    noResults: string;
  };
  popover: { label: string; close: string };
  profilePanel: {
    label: string;
    trigger: string;
    current: string;
    otherAccounts: string;
    switchTo: string;
    addAccount: string;
    settings: string;
    logout: string;
  };
  progress: { label: string };
  qrCode: {
    label: string;
    download: string;
    copy: string;
    copiedShort: string;
    copied: string;
    copyFailed: string;
    downloadFailed: string;
    tooLong: string;
  };
  rating: {
    label: string;
    star: string;
    stars: string;
    outOf: string;
    rated: string;
    notRated: string;
  };
  reactions: { label: string; add: string; picker: string };
  select: {
    placeholder: string;
    search: string;
    searchPlaceholder: string;
    clear: string;
    selected: string;
    results: string;
    noResults: string;
  };
  skeleton: { label: string };
  slider: { start: string; end: string };
  speedDial: { label: string };
  spinner: { label: string };
  stepper: {
    label: string;
    step: string;
    panel: string;
    completed: string;
    error: string;
    optional: string;
    back: string;
    next: string;
    finish: string;
  };
  table: {
    label: string;
    loading: string;
    emptyTitle: string;
    emptyDescription: string;
    selectAll: string;
    selectRow: string;
    sortedAscending: string;
    sortedDescending: string;
    notSorted: string;
  };
  tabs: { label: string };
  tagInput: {
    remove: string;
    clear: string;
    added: string;
    removed: string;
    duplicate: string;
    limit: string;
    count: string;
  };
  timeline: { label: string; done: string; current: string; upcoming: string };
  timePicker: {
    choose: string;
    change: string;
    clear: string;
    format: string;
    formatSeconds: string;
    hours: string;
    minutes: string;
    seconds: string;
    period: string;
    am: string;
    pm: string;
    now: string;
    done: string;
  };
  toast: {
    label: string;
    close: string;
    success: string;
    error: string;
    warning: string;
    info: string;
    neutral: string;
  };
  treeView: { empty: string; loading: string };
  typingIndicator: { someone: string; one: string; two: string; many: string };
  virtualList: {
    label: string;
    loading: string;
    emptyTitle: string;
    emptyDescription: string;
  };
}

/** Texts of the components in every language. */
export const OHMYUI_TRANSLATIONS: Record<OhmyuiLocale, OhmyuiMessages> = {
  en: {
    alert: {
      close: 'Dismiss alert',
      success: 'Success',
      warning: 'Warning',
      error: 'Error',
      info: 'Information',
      note: 'Note',
    },
    avatar: {
      label: 'Avatar',
      labelWithStatus: '{label}, {status}',
      online: 'online',
      offline: 'offline',
      busy: 'busy',
      away: 'away',
    },
    avatarGroup: {
      more: '{count} more',
    },
    badge: {
      remove: 'Remove {label}',
      removeUnlabeled: 'Remove',
    },
    breadcrumb: {
      label: 'Breadcrumb',
      expand: 'Show the full path',
    },
    calendar: {
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
      previousYear: 'Previous year',
      nextYear: 'Next year',
      previousYears: 'Previous years',
      nextYears: 'Next years',
      chooseMonth: '{title}, choose a month',
      chooseYear: '{title}, choose a year',
      week: 'Week',
    },
    card: {
      newTab: '(opens in a new tab)',
    },
    cardReview: {
      rating: 'Rated {rating} out of 5',
      verified: 'Verified',
    },
    cardStat: {
      trendUp: 'Increase',
      trendDown: 'Decrease',
      trendNeutral: 'No change',
    },
    carousel: {
      label: 'Slide show',
      slides: 'Slides',
      roleDescription: 'carousel',
      slide: 'slide',
      slideLabel: '{index} of {count}',
      slideNamed: '{name}, {index} of {count}',
      previous: 'Previous slide',
      next: 'Next slide',
      goTo: 'Go to slide {index}',
      start: 'Start automatic slide show',
      stop: 'Stop automatic slide show',
      status: 'Slide {index} of {count}',
    },
    chatComposer: {
      label: 'Message',
      placeholder: 'Write a message',
      hint: 'Enter sends, Shift+Enter adds a new line',
      hintModifier: 'Ctrl+Enter sends',
      send: 'Send',
      save: 'Save',
      attach: 'Attach files',
      replyTo: 'Reply to {name}',
      editing: 'Edit message',
      cancelReply: 'Cancel the reply',
      cancelEdit: 'Cancel editing',
      remove: 'Remove {name}',
      uploading: 'Uploading {name}',
      failed: 'Upload failed',
      charactersLeft: '{count} characters left',
      charactersLeftOne: '1 character left',
      charactersOver: '{count} characters too many',
      charactersOverOne: '1 character too many',
      drop: 'Drop the files to attach them',
    },
    chatMessage: {
      you: 'You',
      edited: 'edited',
      deleted: 'This message was deleted',
      sending: 'Sending',
      sent: 'Sent',
      delivered: 'Delivered',
      read: 'Read',
      failed: 'Not sent',
      retry: 'Retry',
      inReplyTo: 'In reply to',
      newTab: '(opens in a new tab)',
    },
    chatThread: {
      label: 'Messages',
      today: 'Today',
      yesterday: 'Yesterday',
      unread: 'New messages',
      jump: 'Go to the latest message',
      jumpOne: 'Go to the latest messages, 1 new',
      jumpMany: 'Go to the latest messages, {count} new',
      loading: 'Loading earlier messages',
      emptyTitle: 'No messages yet',
      emptyDescription: 'Write the first message of the conversation.',
    },
    codeBlock: {
      copy: 'Copy code',
      label: 'Code',
      labelNamed: 'Code: {name}',
    },
    colorPicker: {
      choose: 'Choose color',
      change: 'Change color, {color}',
      clear: 'Clear',
      format: '#rrggbb, rgb() or hsl()',
      area: 'Saturation and brightness',
      areaRole: '2D slider',
      areaValue: 'Saturation {saturation}%, brightness {brightness}%',
      hue: 'Hue',
      hueValue: '{hue} degrees',
      alpha: 'Opacity',
      eyeDropper: 'Pick a color from the screen',
      swatches: 'Suggested colors',
    },
    combobox: {
      clear: 'Clear',
      toggle: 'Show options',
      loading: 'Loading options…',
      results: 'Options found: {count}',
      noResults: 'No options found',
    },
    commandPalette: {
      label: 'Command palette',
      search: 'Search commands',
      searchIn: 'Search in {page}',
      placeholder: 'Type a command or search…',
      commands: 'Commands',
      recent: 'Recent',
      back: 'Back',
      more: 'more commands',
      clear: 'Clear',
      loading: 'Loading…',
      empty: 'No commands',
      noResults: 'No results for “{query}”',
      results: '{count} results',
      resultsOne: '1 result',
      hintMove: 'Move',
      hintChoose: 'Choose',
      hintClose: 'Close',
      enterKey: 'Enter',
    },
    conversationItem: {
      you: 'You',
      typing: 'typing…',
      empty: 'No messages yet',
      unreadOne: '1 unread message',
      unreadMany: '{count} unread messages',
      muted: 'muted',
      yesterday: 'Yesterday',
    },
    copyButton: {
      copy: 'Copy',
      copied: 'Copied',
      copiedMessage: 'Copied to the clipboard',
      failed: 'Copy failed',
      failedShort: 'Failed',
    },
    dataTable: {
      filterLabel: 'Search in {name}',
      pagesLabel: 'Pages of {name}',
      results: '{count} results',
      resultsOne: '1 result',
      noResultsTitle: 'No results',
      noResultsDescription: 'Try other words or clear the filters.',
    },
    datePicker: {
      choose: 'Choose date',
      chooseRange: 'Choose dates',
      change: 'Change date, {date}',
      changeRange: 'Change dates, {start} to {end}',
      clear: 'Clear',
      format: 'mm/dd/yyyy',
    },
    dateTimePicker: {
      choose: 'Choose date and time',
      change: 'Change date and time, {date}, {time}',
    },
    descriptionList: {
      empty: 'Not provided',
    },
    email: {
      send: 'Send an email to {email}',
      sendLabeled: '{label}, send an email to {email}',
    },
    embed: {
      title: 'Embedded content',
      loading: 'Loading content',
      unavailable: 'This content could not be loaded.',
      open: 'Open in a new tab',
    },
    fileUpload: {
      dropMultiple: 'Drag and drop files here',
      dropSingle: 'Drag and drop a file here',
      dropping: 'Release to add the files',
      or: 'or',
      chooseMultiple: 'Choose files',
      chooseSingle: 'Choose a file',
      list: 'Chosen files',
      remove: 'Remove {name}',
      progress: 'Upload of {name}',
      done: 'Uploaded',
      failed: 'Upload failed',
      added: '{count} files added',
      addedOne: 'File added: {name}',
      removedOne: 'File removed: {name}',
      rejectedType: '{name}: this type of file is not accepted.',
      rejectedSize: '{name}: the file is larger than {size}.',
      rejectedCount: '{name}: you can add up to {count} files.',
      rejectedSingle: '{name}: you can add only one file.',
    },
    filter: {
      label: 'Filters',
      search: 'Search',
      searchPlaceholder: 'Search…',
      clearSearch: 'Clear search',
      reset: 'Reset',
      all: 'All',
      activeCount: 'Active filters: {count}',
    },
    image: {
      unavailable: 'Image unavailable',
    },
    input: {
      selectPlaceholder: 'Select',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      clear: 'Clear field',
    },
    lightbox: {
      label: 'Image viewer',
      close: 'Close',
      previous: 'Previous image',
      next: 'Next image',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      image: 'Image {index} of {count}: {alt}',
      thumbnails: 'Thumbnails',
      thumbnail: 'Show image {index}',
      error: 'Image not available',
    },
    link: {
      opensInNewTab: '{label} (opens in a new tab)',
    },
    list: {
      label: 'List',
      loading: 'Loading',
      emptyTitle: 'Nothing to show',
      emptyDescription: 'There are no items yet.',
    },
    modal: {
      label: 'Dialog',
      close: 'Close',
      cancel: 'Cancel',
    },
    numberInput: {
      increase: 'Increase',
      decrease: 'Decrease',
    },
    otp: {
      label: 'Verification code',
      digits: '{length}-digit code',
      characters: '{length}-character code',
    },
    pagination: {
      label: 'Pagination',
      rows: 'Rows',
      controls: 'Page controls',
      firstPage: 'First page',
      previousPage: 'Previous page',
      page: 'Page {page}',
      nextPage: 'Next page',
      lastPage: 'Last page',
      goTo: 'Go to',
      goToPage: 'Go to page',
      of: 'of',
      noResults: 'No results',
    },
    popover: {
      label: 'Details',
      close: 'Close',
    },
    profilePanel: {
      label: 'Account menu',
      trigger: '{name}, account menu',
      current: 'Current account',
      otherAccounts: 'Other accounts',
      switchTo: 'Switch to',
      addAccount: 'Add account',
      settings: 'Profile settings',
      logout: 'Sign out',
    },
    progress: {
      label: 'Progress',
    },
    qrCode: {
      label: 'QR code: {value}',
      download: 'Download',
      copy: 'Copy',
      copiedShort: 'Copied',
      copied: 'QR code copied',
      copyFailed: 'The QR code could not be copied.',
      downloadFailed: 'The QR code could not be downloaded.',
      tooLong: 'The text is too long for a QR code.',
    },
    rating: {
      label: 'Rating',
      star: '{value} star',
      stars: '{value} stars',
      outOf: '{value} out of {max}',
      rated: 'Rated {value} out of {max}',
      notRated: 'Not rated',
    },
    reactions: {
      label: 'Reactions',
      add: 'Add a reaction',
      picker: 'Choose a reaction',
    },
    select: {
      placeholder: 'Select an option',
      search: 'Search options',
      searchPlaceholder: 'Search…',
      clear: 'Clear selection',
      selected: '{count} selected',
      results: 'Options found: {count}',
      noResults: 'No options found',
    },
    skeleton: {
      label: 'Loading content',
    },
    slider: {
      start: 'Minimum',
      end: 'Maximum',
    },
    speedDial: {
      label: 'Actions',
    },
    spinner: {
      label: 'Loading',
    },
    stepper: {
      label: 'Steps',
      step: 'Step {index} of {total}',
      panel: 'Step {index} of {total}: {label}',
      completed: 'Completed',
      error: 'Error',
      optional: 'Optional',
      back: 'Back',
      next: 'Next',
      finish: 'Finish',
    },
    table: {
      label: 'Table',
      loading: 'Loading',
      emptyTitle: 'Nothing to show',
      emptyDescription: 'There are no rows yet.',
      selectAll: 'Select all rows',
      selectRow: 'Select {name}',
      sortedAscending: 'Sorted by {column}, ascending',
      sortedDescending: 'Sorted by {column}, descending',
      notSorted: 'Sort removed',
    },
    tabs: {
      label: 'Tabs',
    },
    tagInput: {
      remove: 'Remove {tag}',
      clear: 'Remove all tags',
      added: 'Tag added: {tag}',
      removed: 'Tag removed: {tag}',
      duplicate: 'Tag already added: {tag}',
      limit: 'You can add up to {max} tags',
      count: '{count} of {max} tags',
    },
    timeline: {
      label: 'Timeline',
      done: 'Completed',
      current: 'In progress',
      upcoming: 'Upcoming',
    },
    timePicker: {
      choose: 'Choose time',
      change: 'Change time, {time}',
      clear: 'Clear',
      format: 'hh:mm',
      formatSeconds: 'hh:mm:ss',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
      period: 'AM or PM',
      am: 'AM',
      pm: 'PM',
      now: 'Now',
      done: 'Done',
    },
    toast: {
      label: 'Notifications',
      close: 'Dismiss notification',
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Information',
      neutral: 'Notification',
    },
    treeView: {
      empty: 'No items',
      loading: 'Loading {name}',
    },
    typingIndicator: {
      someone: 'Someone is typing',
      one: '{name} is typing',
      two: '{first} and {second} are typing',
      many: '{count} people are typing',
    },
    virtualList: {
      label: 'List',
      loading: 'Loading more items',
      emptyTitle: 'Nothing to show',
      emptyDescription: 'There are no items yet.',
    },
  },
  it: {
    alert: {
      close: 'Chiudi il messaggio',
      success: 'Successo',
      warning: 'Avviso',
      error: 'Errore',
      info: 'Informazione',
      note: 'Nota',
    },
    avatar: {
      label: 'Avatar',
      labelWithStatus: '{label}, {status}',
      online: 'online',
      offline: 'offline',
      busy: 'occupato',
      away: 'assente',
    },
    avatarGroup: {
      more: 'Altri {count}',
    },
    badge: {
      remove: 'Rimuovi {label}',
      removeUnlabeled: 'Rimuovi',
    },
    breadcrumb: {
      label: 'Percorso',
      expand: 'Mostra il percorso completo',
    },
    calendar: {
      previousMonth: 'Mese precedente',
      nextMonth: 'Mese successivo',
      previousYear: 'Anno precedente',
      nextYear: 'Anno successivo',
      previousYears: 'Anni precedenti',
      nextYears: 'Anni successivi',
      chooseMonth: '{title}, scegli il mese',
      chooseYear: "{title}, scegli l'anno",
      week: 'Settimana',
    },
    card: {
      newTab: '(si apre in una nuova scheda)',
    },
    cardReview: {
      rating: 'Valutazione: {rating} su 5',
      verified: 'Verificato',
    },
    cardStat: {
      trendUp: 'In aumento',
      trendDown: 'In calo',
      trendNeutral: 'Invariato',
    },
    carousel: {
      label: 'Presentazione',
      slides: 'Diapositive',
      roleDescription: 'carosello',
      slide: 'diapositiva',
      slideLabel: '{index} di {count}',
      slideNamed: '{name}, {index} di {count}',
      previous: 'Diapositiva precedente',
      next: 'Diapositiva successiva',
      goTo: 'Vai alla diapositiva {index}',
      start: 'Avvia la rotazione automatica',
      stop: 'Ferma la rotazione automatica',
      status: 'Diapositiva {index} di {count}',
    },
    chatComposer: {
      label: 'Messaggio',
      placeholder: 'Scrivi un messaggio',
      hint: 'Invio invia, Maiusc+Invio va a capo',
      hintModifier: 'Ctrl+Invio invia',
      send: 'Invia',
      save: 'Salva',
      attach: 'Allega file',
      replyTo: 'Risposta a {name}',
      editing: 'Modifica del messaggio',
      cancelReply: 'Annulla la risposta',
      cancelEdit: 'Annulla la modifica',
      remove: 'Rimuovi {name}',
      uploading: 'Caricamento di {name}',
      failed: 'Caricamento non riuscito',
      charactersLeft: '{count} caratteri rimasti',
      charactersLeftOne: '1 carattere rimasto',
      charactersOver: '{count} caratteri di troppo',
      charactersOverOne: '1 carattere di troppo',
      drop: 'Rilascia i file per allegarli',
    },
    chatMessage: {
      you: 'Tu',
      edited: 'modificato',
      deleted: 'Questo messaggio è stato eliminato',
      sending: 'Invio in corso',
      sent: 'Inviato',
      delivered: 'Consegnato',
      read: 'Letto',
      failed: 'Non inviato',
      retry: 'Riprova',
      inReplyTo: 'In risposta a',
      newTab: '(si apre in una nuova scheda)',
    },
    chatThread: {
      label: 'Messaggi',
      today: 'Oggi',
      yesterday: 'Ieri',
      unread: 'Nuovi messaggi',
      jump: "Vai all'ultimo messaggio",
      jumpOne: 'Vai agli ultimi messaggi, 1 nuovo',
      jumpMany: 'Vai agli ultimi messaggi, {count} nuovi',
      loading: 'Caricamento dei messaggi precedenti',
      emptyTitle: 'Ancora nessun messaggio',
      emptyDescription: 'Scrivi il primo messaggio della conversazione.',
    },
    codeBlock: {
      copy: 'Copia il codice',
      label: 'Codice',
      labelNamed: 'Codice: {name}',
    },
    colorPicker: {
      choose: 'Scegli il colore',
      change: 'Cambia il colore, {color}',
      clear: 'Cancella',
      format: '#rrggbb, rgb() o hsl()',
      area: 'Saturazione e luminosità',
      areaRole: 'cursore 2D',
      areaValue: 'Saturazione {saturation}%, luminosità {brightness}%',
      hue: 'Tonalità',
      hueValue: '{hue} gradi',
      alpha: 'Opacità',
      eyeDropper: 'Preleva un colore dallo schermo',
      swatches: 'Colori suggeriti',
    },
    combobox: {
      clear: 'Cancella',
      toggle: 'Mostra opzioni',
      loading: 'Caricamento opzioni…',
      results: 'Opzioni trovate: {count}',
      noResults: 'Nessuna opzione trovata',
    },
    commandPalette: {
      label: 'Palette dei comandi',
      search: 'Cerca comandi',
      searchIn: 'Cerca in {page}',
      placeholder: 'Scrivi un comando o cerca…',
      commands: 'Comandi',
      recent: 'Recenti',
      back: 'Indietro',
      more: 'altri comandi',
      clear: 'Cancella',
      loading: 'Caricamento…',
      empty: 'Nessun comando',
      noResults: 'Nessun risultato per “{query}”',
      results: '{count} risultati',
      resultsOne: '1 risultato',
      hintMove: 'Muoviti',
      hintChoose: 'Scegli',
      hintClose: 'Chiudi',
      enterKey: 'Invio',
    },
    conversationItem: {
      you: 'Tu',
      typing: 'sta scrivendo…',
      empty: 'Ancora nessun messaggio',
      unreadOne: '1 messaggio non letto',
      unreadMany: '{count} messaggi non letti',
      muted: 'silenziata',
      yesterday: 'Ieri',
    },
    copyButton: {
      copy: 'Copia',
      copied: 'Copiato',
      copiedMessage: 'Copiato negli appunti',
      failed: 'Copia non riuscita',
      failedShort: 'Non riuscita',
    },
    dataTable: {
      filterLabel: 'Cerca in {name}',
      pagesLabel: 'Pagine di {name}',
      results: '{count} risultati',
      resultsOne: '1 risultato',
      noResultsTitle: 'Nessun risultato',
      noResultsDescription: 'Prova con altre parole o togli i filtri.',
    },
    datePicker: {
      choose: 'Scegli la data',
      chooseRange: 'Scegli le date',
      change: 'Cambia la data, {date}',
      changeRange: 'Cambia le date, da {start} a {end}',
      clear: 'Cancella',
      format: 'gg/mm/aaaa',
    },
    dateTimePicker: {
      choose: 'Scegli data e ora',
      change: 'Cambia data e ora, {date}, {time}',
    },
    descriptionList: {
      empty: 'Non indicato',
    },
    email: {
      send: 'Invia email a {email}',
      sendLabeled: '{label}, invia email a {email}',
    },
    embed: {
      title: 'Contenuto incorporato',
      loading: 'Caricamento contenuto in corso',
      unavailable: 'Impossibile caricare questo contenuto.',
      open: 'Apri in una nuova scheda',
    },
    fileUpload: {
      dropMultiple: 'Trascina qui i file',
      dropSingle: 'Trascina qui un file',
      dropping: 'Rilascia per aggiungere i file',
      or: 'oppure',
      chooseMultiple: 'Scegli i file',
      chooseSingle: 'Scegli un file',
      list: 'File scelti',
      remove: 'Rimuovi {name}',
      progress: 'Caricamento di {name}',
      done: 'Caricato',
      failed: 'Caricamento non riuscito',
      added: '{count} file aggiunti',
      addedOne: 'File aggiunto: {name}',
      removedOne: 'File rimosso: {name}',
      rejectedType: '{name}: questo tipo di file non è accettato.',
      rejectedSize: '{name}: il file supera {size}.',
      rejectedCount: '{name}: puoi aggiungere al massimo {count} file.',
      rejectedSingle: '{name}: puoi aggiungere un solo file.',
    },
    filter: {
      label: 'Filtri',
      search: 'Cerca',
      searchPlaceholder: 'Cerca…',
      clearSearch: 'Cancella ricerca',
      reset: 'Reimposta',
      all: 'Tutti',
      activeCount: 'Filtri attivi: {count}',
    },
    image: {
      unavailable: 'Immagine non disponibile',
    },
    input: {
      selectPlaceholder: 'Seleziona',
      showPassword: 'Mostra password',
      hidePassword: 'Nascondi password',
      clear: 'Svuota campo',
    },
    lightbox: {
      label: 'Visualizzatore di immagini',
      close: 'Chiudi',
      previous: 'Immagine precedente',
      next: 'Immagine successiva',
      zoomIn: 'Ingrandisci',
      zoomOut: 'Riduci',
      image: 'Immagine {index} di {count}: {alt}',
      thumbnails: 'Miniature',
      thumbnail: "Mostra l'immagine {index}",
      error: 'Immagine non disponibile',
    },
    link: {
      opensInNewTab: '{label} (si apre in una nuova scheda)',
    },
    list: {
      label: 'Elenco',
      loading: 'Caricamento',
      emptyTitle: 'Niente da mostrare',
      emptyDescription: 'Non ci sono ancora elementi.',
    },
    modal: {
      label: 'Finestra di dialogo',
      close: 'Chiudi',
      cancel: 'Annulla',
    },
    numberInput: {
      increase: 'Aumenta',
      decrease: 'Diminuisci',
    },
    otp: {
      label: 'Codice di verifica',
      digits: 'Codice di {length} cifre',
      characters: 'Codice di {length} caratteri',
    },
    pagination: {
      label: 'Navigazione pagine',
      rows: 'Righe',
      controls: 'Controlli pagina',
      firstPage: 'Prima pagina',
      previousPage: 'Pagina precedente',
      page: 'Pagina {page}',
      nextPage: 'Pagina successiva',
      lastPage: 'Ultima pagina',
      goTo: 'Vai a',
      goToPage: 'Vai alla pagina',
      of: 'di',
      noResults: 'Nessun risultato',
    },
    popover: {
      label: 'Dettagli',
      close: 'Chiudi',
    },
    profilePanel: {
      label: "Menu dell'account",
      trigger: "{name}, menu dell'account",
      current: 'Account in uso',
      otherAccounts: 'Altri account',
      switchTo: 'Passa a',
      addAccount: 'Aggiungi account',
      settings: 'Impostazioni profilo',
      logout: 'Esci',
    },
    progress: {
      label: 'Avanzamento',
    },
    qrCode: {
      label: 'Codice QR: {value}',
      download: 'Scarica',
      copy: 'Copia',
      copiedShort: 'Copiato',
      copied: 'Codice QR copiato',
      copyFailed: 'Non è stato possibile copiare il codice QR.',
      downloadFailed: 'Non è stato possibile scaricare il codice QR.',
      tooLong: 'Il testo è troppo lungo per un codice QR.',
    },
    rating: {
      label: 'Valutazione',
      star: '{value} stella',
      stars: '{value} stelle',
      outOf: '{value} su {max}',
      rated: 'Valutazione: {value} su {max}',
      notRated: 'Nessuna valutazione',
    },
    reactions: {
      label: 'Reazioni',
      add: 'Aggiungi una reazione',
      picker: 'Scegli una reazione',
    },
    select: {
      placeholder: "Seleziona un'opzione",
      search: 'Cerca tra le opzioni',
      searchPlaceholder: 'Cerca…',
      clear: 'Cancella selezione',
      selected: '{count} selezionate',
      results: 'Opzioni trovate: {count}',
      noResults: 'Nessuna opzione trovata',
    },
    skeleton: {
      label: 'Caricamento contenuto in corso',
    },
    slider: {
      start: 'Minimo',
      end: 'Massimo',
    },
    speedDial: {
      label: 'Azioni',
    },
    spinner: {
      label: 'Caricamento in corso',
    },
    stepper: {
      label: 'Passaggi',
      step: 'Passaggio {index} di {total}',
      panel: 'Passaggio {index} di {total}: {label}',
      completed: 'Completato',
      error: 'Errore',
      optional: 'Facoltativo',
      back: 'Indietro',
      next: 'Avanti',
      finish: 'Concludi',
    },
    table: {
      label: 'Tabella',
      loading: 'Caricamento',
      emptyTitle: 'Niente da mostrare',
      emptyDescription: 'Non ci sono ancora righe.',
      selectAll: 'Seleziona tutte le righe',
      selectRow: 'Seleziona {name}',
      sortedAscending: 'Ordinata per {column}, crescente',
      sortedDescending: 'Ordinata per {column}, decrescente',
      notSorted: 'Ordinamento rimosso',
    },
    tabs: {
      label: 'Navigazione tab',
    },
    tagInput: {
      remove: 'Rimuovi {tag}',
      clear: 'Rimuovi tutti i tag',
      added: 'Tag aggiunto: {tag}',
      removed: 'Tag rimosso: {tag}',
      duplicate: 'Tag già presente: {tag}',
      limit: 'Puoi aggiungere al massimo {max} tag',
      count: '{count} tag su {max}',
    },
    timeline: {
      label: 'Cronologia',
      done: 'Completato',
      current: 'In corso',
      upcoming: 'Da fare',
    },
    timePicker: {
      choose: "Scegli l'ora",
      change: "Cambia l'ora, {time}",
      clear: 'Cancella',
      format: 'hh:mm',
      formatSeconds: 'hh:mm:ss',
      hours: 'Ore',
      minutes: 'Minuti',
      seconds: 'Secondi',
      period: 'AM o PM',
      am: 'AM',
      pm: 'PM',
      now: 'Adesso',
      done: 'Fatto',
    },
    toast: {
      label: 'Notifiche',
      close: 'Chiudi notifica',
      success: 'Successo',
      error: 'Errore',
      warning: 'Avviso',
      info: 'Informazione',
      neutral: 'Notifica',
    },
    treeView: {
      empty: 'Nessun elemento',
      loading: 'Caricamento di {name}',
    },
    typingIndicator: {
      someone: 'Qualcuno sta scrivendo',
      one: '{name} sta scrivendo',
      two: '{first} e {second} stanno scrivendo',
      many: '{count} persone stanno scrivendo',
    },
    virtualList: {
      label: 'Elenco',
      loading: 'Caricamento di altri elementi',
      emptyTitle: 'Niente da mostrare',
      emptyDescription: 'Non ci sono ancora elementi.',
    },
  },
};
