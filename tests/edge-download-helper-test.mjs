import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { clickDownload, isFromHost, parseLinks } from '../extension/flow.mjs';

const origin = 'https://fuckingfast.co';
const hostPage = `${origin}/fixture#part01`;
assert.deepEqual(parseLinks(` ${hostPage}\r\n\r\n${hostPage}\r\n${origin}/fixture2?a=100%25&b=2`), [hostPage, `${origin}/fixture2?a=100%25&b=2`]);
assert.throws(() => parseLinks('https://fuckingfast.co.invalid/fixture'), /Line 1/);
assert.equal(isFromHost({ url: 'https://dl.fuckingfast.co/file' }), true);
assert.equal(isFromHost({ url: 'https://ad.invalid/file' }), false);

let clicked = 0;
const button = { textContent: ' DOWNLOAD ', getClientRects: () => [1], hasAttribute: () => false,
                 getAttribute: () => null, click: () => clicked++ };
globalThis.location = new URL(hostPage);
globalThis.getComputedStyle = () => ({ visibility: 'visible' });
globalThis.document = { title: 'host', body: { innerText: 'FUCKINGFAST' },
                        querySelectorAll: selector => selector.startsWith('iframe') ? [] : [button] };
assert.equal(clickDownload('/fixture'), 'clicked');
assert.equal(clickDownload('/wrong'), 'page changed');
document.title = 'Verify you are human';
assert.equal(clickDownload('/fixture'), 'the site requires verification');
document.title = 'host';
button.getAttribute = name => name === 'href' ? 'https://ad.invalid/' : null;
assert.equal(clickDownload('/fixture'), 'the button points outside this file host');
assert.equal(clicked, 1);

const elements = new Map();
for (const id of ['links', 'input', 'status', 'queue-progress', 'page-count', 'start', 'pause', 'review', 'resume']) {
  elements.set(id, {
    disabled: false,
    value: '',
    textContent: '',
    dataset: {},
    attributes: new Map(),
    setAttribute(name, value) { this.attributes.set(name, value); },
    addEventListener(name, fn) { this[name] = fn; },
  });
}
globalThis.document = { getElementById: name => elements.get(name) };
let created, onRemoved, clickCalls = 0, removed = 0;
let tabUrl;
const tabCreates = [];
const tabUpdates = [];
let result = 'clicked';
globalThis.chrome = {
  tabs: {
    create: async options => {
      tabCreates.push(options);
      tabUrl = options.url;
      return { id: 7 };
    },
    get: async () => ({ status: 'complete', url: tabUrl }),
    update: async (tabId, options) => {
      assert.equal(tabId, 7);
      tabUpdates.push(options);
      if (options.url) tabUrl = options.url;
    },
    onRemoved: { addListener: handler => { onRemoved = handler; } },
    remove: async tabId => { removed++; onRemoved(tabId); },
  },
  downloads: { onCreated: { addListener: handler => { created = handler; } } },
  scripting: { executeScript: async () => {
    clickCalls++;
    if (clickCalls === 2 || clickCalls === 3) created({ url: 'https://dl.fuckingfast.co/file', danger: 'safe' });
    return [{ result }];
  } },
};
let tick = 0;
const realNow = Date.now;
const realTimeout = globalThis.setTimeout;
Date.now = () => tick;
globalThis.setTimeout = (callback, milliseconds) => { tick += milliseconds; queueMicrotask(callback); };
const queuePath = new URL('../extension/queue.js', import.meta.url);
const code = (await readFile(queuePath, 'utf8')).replace("'./flow.mjs'", JSON.stringify(new URL('./flow.mjs', queuePath).href));
await import(`data:text/javascript,${encodeURIComponent(code)}`);
const secondPage = origin + '/fixture2';
elements.get('links').value = `${hostPage}\n${secondPage}`;
elements.get('start').click();
for (let i = 0; i < 250 && elements.get('start').disabled; i++) await Promise.resolve();
assert.equal(clickCalls, 3);
assert.deepEqual(tabCreates, [{ url: hostPage, active: false }]);
assert.deepEqual(tabUpdates, [{ url: secondPage }]);
assert.equal(removed, 1);
assert.match(elements.get('status').textContent, /^Finished/);
assert.equal(elements.get('status').dataset.state, 'complete');
assert.equal(elements.get('queue-progress').value, 2);
assert.equal(elements.get('queue-progress').attributes.get('aria-valuetext'), '2 of 2 pages handled');
assert.equal(elements.get('page-count').textContent, '2 / 2');

result = 'the site requires verification';
elements.get('links').value = hostPage;
elements.get('start').click();
for (let i = 0; i < 250 && elements.get('start').disabled; i++) await Promise.resolve();
assert.equal(clickCalls, 4);
assert.equal(removed, 1);
assert.equal(tabUpdates.length, 1);
assert.match(elements.get('status').textContent, /^Paused.*requires verification/);
assert.equal(elements.get('status').dataset.state, 'paused');
assert.equal(elements.get('page-count').textContent, '0 / 1');
assert.equal(elements.get('resume').disabled, false);
assert.equal(elements.get('review').hidden, false);
await elements.get('review').click();
assert.deepEqual(tabUpdates.at(-1), { active: true });
elements.get('resume').click();
for (let i = 0; i < 250 && elements.get('start').disabled; i++) await Promise.resolve();
assert.equal(clickCalls, 4);
assert.equal(removed, 2);
assert.equal(elements.get('review').hidden, true);
assert.equal(elements.get('status').dataset.state, 'complete');
assert.equal(elements.get('page-count').textContent, '1 / 1');

elements.get('links').value = 'invalid-url';
elements.get('start').click();
assert.equal(elements.get('status').dataset.state, 'error');
assert.equal(clickCalls, 4);
Date.now = realNow;
globalThis.setTimeout = realTimeout;
console.log('Verified one inactive tab per batch, no automatic focus changes, explicit review, cleanup, and queue progress with mocks.');
