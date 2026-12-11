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
for (const id of ['links', 'input', 'status', 'start', 'pause', 'resume']) {
  elements.set(id, { disabled: false, value: '', textContent: '', addEventListener(name, fn) { this[name] = fn; } });
}
globalThis.document = { getElementById: name => elements.get(name) };
let created, clickCalls = 0, removed = 0;
let result = 'clicked';
globalThis.chrome = {
  tabs: { create: async () => ({ id: 7 }), get: async () => ({ status: 'complete' }),
          update: async () => {}, remove: async () => { removed++; } },
  downloads: { onCreated: { addListener: handler => { created = handler; } } },
  scripting: { executeScript: async () => {
    clickCalls++;
    if (clickCalls === 2) created({ url: 'https://dl.fuckingfast.co/file', danger: 'safe' });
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
elements.get('links').value = hostPage;
elements.get('start').click();
for (let i = 0; i < 250 && elements.get('start').disabled; i++) await Promise.resolve();
assert.equal(clickCalls, 2);
assert.equal(removed, 1);
assert.match(elements.get('status').textContent, /^Finished/);

result = 'the site requires verification';
elements.get('start').click();
for (let i = 0; i < 250 && elements.get('start').disabled; i++) await Promise.resolve();
assert.equal(clickCalls, 3);
assert.equal(removed, 1);
assert.match(elements.get('status').textContent, /^Paused.*requires verification/);
assert.equal(elements.get('resume').disabled, false);
Date.now = realNow;
globalThis.setTimeout = realTimeout;
console.log('Verified input handling, same-host button selection, two-click handoff, and pause on verification with mocks.');
