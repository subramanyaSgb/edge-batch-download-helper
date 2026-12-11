import { clickDownload, isFromHost, parseLinks } from './flow.mjs';

const field = id => document.getElementById(id);
const linksText = field('links');
const input = field('input');
const status = field('status');
const progress = field('queue-progress');
const pageCount = field('page-count');
const start = field('start');
const pause = field('pause');
const resume = field('resume');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

let queue = [];
let index = 0;
let active = false;
let paused = false;
let currentTab;
let observed;
let watching = false;

chrome.downloads.onCreated.addListener(download => {
  if (watching && isFromHost(download)) observed = download;
});

function setStatus(state, message) {
  status.dataset.state = state;
  status.textContent = message;
  progress.max = queue.length || 1;
  progress.value = index;
  progress.setAttribute('aria-valuetext', `${index} of ${queue.length} pages handled`);
  pageCount.textContent = `${index} / ${queue.length}`;
}

function controls() {
  start.disabled = active;
  pause.disabled = !active;
  resume.disabled = active || !paused || index >= queue.length;
  linksText.disabled = input.disabled = active;
}

async function until(test, ms) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    if (!active || paused) throw new Error('Paused by you');
    if (await test()) return true;
    await delay(150);
  }
  return false;
}

async function clickOriginal(tab, path) {
  if (paused) throw new Error('Paused by you');
  const [result] = await chrome.scripting.executeScript({ target: { tabId: tab }, func: clickDownload, args: [path] });
  if (result?.result !== 'clicked') throw new Error(result?.result || 'The page could not be inspected');
}

async function processLink(link) {
  const expectedPath = new URL(link).pathname;
  const tab = await chrome.tabs.create({ url: link, active: true });
  currentTab = tab.id;
  const loaded = await until(async () => (await chrome.tabs.get(currentTab)).status === 'complete', 18000);
  if (!loaded) throw new Error('Page load timed out');

  observed = null;
  watching = true;
  try {
    await clickOriginal(currentTab, expectedPath);
  } catch (error) {
    // A direct download can tear down the document before its script replies.
    if (!(await until(() => observed, 500))) throw error;
  }
  if (!(await until(() => observed, 2300))) {
    await chrome.tabs.update(currentTab, { active: true });
    try {
      await clickOriginal(currentTab, expectedPath);
    } catch (error) {
      if (!(await until(() => observed, 500))) throw error;
    }
    if (!(await until(() => observed, 11000))) throw new Error('Edge did not report a download');
  }
  if (observed.danger && !['safe', 'deepScannedSafe'].includes(observed.danger)) {
    throw new Error('Edge flagged the download for review');
  }
  watching = false;
  await chrome.tabs.remove(currentTab).catch(() => {});
  currentTab = undefined;
}

async function run() {
  active = true;
  paused = false;
  controls();
  try {
    for (; index < queue.length; index++) {
      if (paused) throw new Error('Paused by you');
      setStatus('running', `Processing page ${index + 1} of ${queue.length}…`);
      await processLink(queue[index]);
    }
    setStatus('complete', 'Finished the list. Review the downloads in Mister Download Manager.');
  } catch (error) {
    paused = true;
    setStatus('paused', `Paused at page ${index + 1} of ${queue.length}. ${error.message}. Review the page in Edge before continuing.`);
    if (currentTab !== undefined) await chrome.tabs.update(currentTab, { active: true }).catch(() => {});
  } finally {
    active = watching = false;
    controls();
  }
}

input.addEventListener('change', async () => {
  if (input.files[0]) linksText.value = await input.files[0].text();
});
start.addEventListener('click', () => {
  try {
    const links = parseLinks(linksText.value);
    if (!links.length) throw new Error('Paste or load a list first.');
    queue = links;
    index = 0;
    run();
  } catch (error) { setStatus('error', error.message); }
});
pause.addEventListener('click', () => { paused = true; });
resume.addEventListener('click', () => {
  index++;
  currentTab = undefined;
  run();
});
