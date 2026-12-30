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
 * @file tag-rules.spec.ts
 * @description Unit tests of the rules of a field with tags: the check of a
 * new tag, the split of a pasted list and the suggestions.
 */

import { describe, expect, it } from 'vitest';
import {
  checkTag,
  splitTags,
  suggestTags,
  type TagRules,
} from './tag-rules.js';

const rules: TagRules = {
  suggestions: null,
  allowCustom: true,
  allowDuplicates: false,
  maxTags: 0,
};

describe('checkTag', () => {
  it('should trim the text and refuse an empty one', () => {
    expect(checkTag('  Java ', [], rules)).toEqual({
      tag: 'Java',
      refusal: null,
    });
    expect(checkTag('  ', [], rules).refusal).toBe('empty');
  });

  it('should take the case of the suggestion', () => {
    const suggestions = ['Angular', 'Vue'];
    expect(checkTag('VUE', [], { ...rules, suggestions })).toEqual({
      tag: 'Vue',
      refusal: null,
    });
    expect(checkTag('Java', [], { ...rules, suggestions }).refusal).toBeNull();
  });

  it('should refuse any other text without allowCustom', () => {
    const strict = { ...rules, suggestions: ['Vue'], allowCustom: false };
    expect(checkTag('Java', [], strict).refusal).toBe('unknown');
    expect(checkTag('vue', [], strict).refusal).toBeNull();
  });

  it('should refuse a tag beyond the limit and a repeated one', () => {
    const limited = { ...rules, maxTags: 2 };
    expect(checkTag('Go', ['Java', 'Rust'], limited).refusal).toBe('limit');
    expect(checkTag('JAVA', ['Java'], limited)).toEqual({
      tag: 'JAVA',
      refusal: 'duplicate',
    });
    expect(
      checkTag('java', ['Java'], { ...rules, allowDuplicates: true }).refusal,
    ).toBeNull();
  });
});

describe('splitTags', () => {
  it('should split a list at the separators and the new lines', () => {
    expect(splitTags('Java, Go\nRust', [','])).toEqual(['Java', ' Go', 'Rust']);
    expect(splitTags('a.b|c', ['.', '|'])).toEqual(['a', 'b', 'c']);
    expect(splitTags('a\tb', [])).toEqual(['a', 'b']);
  });

  it('should tell a text without separators', () => {
    expect(splitTags('Spring Boot', [','])).toBeNull();
    expect(splitTags('Java', ['', ','])).toBeNull();
  });
});

describe('suggestTags', () => {
  it('should leave out the tags and the suggestions that do not match', () => {
    const suggestions = ['Angular', 'React', 'Svelte', 'Vue'];
    const labels = (tags: string[], text: string) =>
      suggestTags(suggestions, tags, text).map((item) => item.label);
    expect(labels(['react'], '')).toEqual(['Angular', 'Svelte', 'Vue']);
    expect(labels([], 'v')).toEqual(['Svelte', 'Vue']);
    expect(suggestTags(null, [], 'v')).toEqual([]);
  });
});
