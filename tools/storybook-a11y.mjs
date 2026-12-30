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
 * @file storybook-a11y.mjs
 * @description Accessibility check of static Storybook builds: every story is
 * opened in the light and in the dark theme and checked with axe-core against
 * WCAG 2.2 AA and the axe best practices. The check fails if a story has a
 * violation or does not load.
 *
 * Usage: node tools/storybook-a11y.mjs <storybook-dir>... [--filter <text>]
 * [--shard <index>/<count>]
 *
 * - `<storybook-dir>` is the output folder of `build-storybook`; with more
 *   than one folder, the stories of all of them are checked together.
 * - `--filter` checks only the stories whose id contains the text.
 * - `--shard` checks one part of the stories, such as `2/4` for the second
 *   of four, so that parallel jobs share the check.
 *
 * The browser is the Google Chrome installed on the system; the environment
 * variable `CHROME_PATH` sets another executable. Requests to other hosts are
 * answered locally, so the result does not depend on the network.
 */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';

/* Settings */

/** Tags of the axe rules: WCAG 2.0, 2.1 and 2.2 at levels A and AA, and best practices. */
const AXE_TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
  'best-practice',
];

/** Rules turned off, as in the Storybook Accessibility panel: stories show components outside landmarks. */
const AXE_DISABLED_RULES = ['region'];

/** Themes of the `theme` global of the Storybook toolbar. */
const THEMES = ['light', 'dark'];

/** Longest wait for a story to render, in milliseconds. */
const RENDER_TIMEOUT = 20000;

/** Attempts for each story and theme. */
const ATTEMPTS = 2;

/** Pause after rendering, for images, fonts and components that settle after the first frame. */
const SETTLE_DELAY = 300;

/** Content types of the files of the static build. */
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

/** Image of 1×1 pixel returned for images of other hosts. */
const PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

/** Page returned for frames of other hosts. */
const FRAME_HTML =
  '<!doctype html><html lang="en"><title>Embedded page</title><p>Embedded page</p></html>';

/** Style that ends transitions and animations at once, so colors are measured in their final state. */
const NO_MOTION_CSS =
  '*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important}';

/* Arguments */

const {
  values: { filter, shard },
  positionals: rootArgs,
} = parseArgs({
  allowPositionals: true,
  options: {
    filter: { type: 'string', default: '' },
    shard: { type: 'string', default: '1/1' },
  },
});

const [shardIndex, shardCount] = /^\d+\/\d+$/.test(shard)
  ? shard.split('/').map(Number)
  : [0, 0];

if (!rootArgs.length || shardIndex < 1 || shardIndex > shardCount) {
  console.error(
    'Usage: node tools/storybook-a11y.mjs <storybook-dir>... [--filter <text>] [--shard <index>/<count>]',
  );
  process.exit(2);
}

const require = createRequire(import.meta.url);
const axeSource = await readFile(
  require.resolve('axe-core/axe.min.js'),
  'utf8',
);

/* Static server */

/**
 * Serves the files of a static build on a free local port.
 * @param root The folder of the build.
 * @returns The server and its base URL.
 */
async function serve(root) {
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(
      new URL(request.url ?? '/', 'http://localhost').pathname,
    );
    const file = normalize(
      join(root, path.endsWith('/') ? `${path}index.html` : path),
    );
    if (!file.startsWith(root)) {
      response.writeHead(403).end();
      return;
    }
    try {
      const body = await readFile(file);
      response.writeHead(200, {
        'Content-Type':
          CONTENT_TYPES[extname(file)] ?? 'application/octet-stream',
      });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const { port } = server.address();
  return { server, base: `http://127.0.0.1:${port}` };
}

/* Check */

/**
 * Opens one story in one theme and runs axe-core on it.
 * @returns The violations found.
 */
async function checkStory(page, base, id, theme) {
  const url = `${base}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=theme:${theme}`;
  await page.goto(url, { waitUntil: 'load', timeout: RENDER_TIMEOUT });
  await page.addStyleTag({ content: NO_MOTION_CSS });
  await page.waitForFunction(
    () => {
      const phase = window.__STORYBOOK_PREVIEW__?.currentRender?.phase;
      return phase === 'completed' || phase === 'finished';
    },
    null,
    { timeout: RENDER_TIMEOUT },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(SETTLE_DELAY);
  await page.evaluate(axeSource);
  return page.evaluate(
    async ({ tags, disabled }) => {
      const result = await window.axe.run(document.body, {
        runOnly: { type: 'tag', values: tags },
        rules: Object.fromEntries(
          disabled.map((rule) => [rule, { enabled: false }]),
        ),
        resultTypes: ['violations'],
      });
      return result.violations.map((violation) => ({
        rule: violation.id,
        impact: violation.impact,
        help: violation.help,
        nodes: violation.nodes.map((node) => ({
          target: node.target.join(' '),
          summary: node.failureSummary ?? '',
        })),
      }));
    },
    { tags: AXE_TAGS, disabled: AXE_DISABLED_RULES },
  );
}

/**
 * Answers locally the requests to hosts other than the static servers.
 */
async function isolate(context, bases) {
  await context.route('**/*', (route) => {
    const request = route.request();
    const url = request.url();
    if (
      bases.some((base) => url.startsWith(base)) ||
      url.startsWith('data:') ||
      url.startsWith('blob:')
    ) {
      return route.continue();
    }
    if (request.resourceType() === 'image') {
      return route.fulfill({
        status: 200,
        contentType: 'image/png',
        body: PIXEL_PNG,
      });
    }
    if (request.resourceType() === 'document') {
      return route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: FRAME_HTML,
      });
    }
    return route.abort();
  });
}

/* Run */

const servers = [];
const bases = [];
const stories = [];
for (const rootArg of rootArgs) {
  const root = resolve(rootArg);
  const { server, base } = await serve(root);
  servers.push(server);
  bases.push(base);
  const index = JSON.parse(await readFile(join(root, 'index.json'), 'utf8'));
  for (const entry of Object.values(index.entries)) {
    if (entry.type !== 'story' || !entry.id.includes(filter)) continue;
    // Name a story by its folder too when more than one build is checked.
    const name = rootArgs.length > 1 ? `${rootArg}: ${entry.id}` : entry.id;
    stories.push({ base, id: entry.id, name });
  }
}
// Deal the stories in turn, so that every part has some of each component.
const selected = stories.filter(
  (_, position) => position % shardCount === shardIndex - 1,
);

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' }),
  args: ['--disable-dev-shm-usage'],
});

const jobs = selected.flatMap((story) =>
  THEMES.map((theme) => ({ ...story, theme })),
);
const total = jobs.length;
const failures = [];
let done = 0;

/**
 * Takes the next job until none is left, in its own browser context. A page
 * that crashes or times out is replaced and the story is opened again.
 */
async function worker() {
  const context = await browser.newContext({
    viewport: { width: 1000, height: 800 },
    reducedMotion: 'reduce',
  });
  await isolate(context, bases);
  let page = await context.newPage();
  while (jobs.length) {
    const { base, id, name, theme } = jobs.shift();
    for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
      try {
        const violations = await checkStory(page, base, id, theme);
        if (violations.length) failures.push({ name, theme, violations });
        break;
      } catch (error) {
        await page.close().catch(() => undefined);
        page = await context.newPage();
        if (attempt === ATTEMPTS) {
          failures.push({ name, theme, error: String(error).split('\n')[0] });
        }
      }
    }
    done += 1;
    if (done % 50 === 0 || done === total) {
      console.log(`Checked ${done} of ${total}`);
    }
  }
  await context.close();
}

const workers = Math.max(1, Math.min(4, availableParallelism()));
await Promise.all(Array.from({ length: workers }, worker));
await browser.close();
for (const server of servers) server.close();

/* Report */

failures.sort(
  (a, b) => a.name.localeCompare(b.name) || a.theme.localeCompare(b.theme),
);
for (const failure of failures) {
  console.log(`\n${failure.name} (${failure.theme})`);
  if (failure.error) {
    console.log(`  Not loaded: ${failure.error}`);
    continue;
  }
  for (const violation of failure.violations) {
    console.log(`  ${violation.rule} [${violation.impact}]: ${violation.help}`);
    for (const node of violation.nodes) {
      console.log(`    ${node.target}`);
      for (const line of node.summary.split('\n')) {
        if (line.trim()) console.log(`      ${line.trim()}`);
      }
    }
  }
}

const count = selected.length;
const part = shardCount > 1 ? `, part ${shard}` : '';
if (failures.length) {
  console.error(
    `\nAccessibility check failed: ${failures.length} of ${total} checks (${count} stories, ${THEMES.length} themes${part}).`,
  );
  process.exit(1);
}
console.log(
  `\nAccessibility check passed: ${total} checks (${count} stories, ${THEMES.length} themes${part}).`,
);
