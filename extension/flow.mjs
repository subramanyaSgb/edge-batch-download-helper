export const host = 'fuckingfast.co';

export function parseLinks(input) {
  const links = [];
  const seen = new Set();
  for (const [index, entry] of input.split(/\r?\n/).entries()) {
    const link = entry.trim();
    if (!link) continue;
    let parsed;
    try { parsed = new URL(link); } catch { throw new Error(`Line ${index + 1} is not a URL.`); }
    if (parsed.origin !== `https://${host}` || parsed.username || parsed.password || parsed.pathname === '/') {
      throw new Error(`Line ${index + 1} is not a page on the selected file host.`);
    }
    if (!seen.has(parsed.href)) links.push(parsed.href);
    seen.add(parsed.href);
  }
  return links;
}

// This runs in the top frame of the original host tab. Never act on an ad tab.
export function clickDownload(expectedPath) {
  if (location.origin !== 'https://fuckingfast.co' || location.pathname !== expectedPath) return 'page changed';
  const visible = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility === 'visible';
  const pageText = document.body?.innerText || '';
  const challenge = [...document.querySelectorAll('iframe[src*="challenges.cloudflare.com"], iframe[src*="recaptcha"]')].some(visible);
  if (challenge || /just a moment|verify (?:that )?you are human|checking your browser|security verification/i.test(document.title + '\n' + pageText)) {
    return 'the site requires verification';
  }
  if (!/fucking\s*fast/i.test(pageText)) return 'the expected file-host page did not appear';
  const buttons = [...document.querySelectorAll('a, button, [role="button"]')].filter(node =>
    visible(node) && node.textContent.trim().toLowerCase() === 'download' &&
    !node.hasAttribute('disabled') && node.getAttribute('aria-disabled') !== 'true');
  if (buttons.length !== 1) return 'the Download button was missing or ambiguous';
  const button = buttons[0];
  const address = button.getAttribute('href');
  if (address && !/^(?:#|javascript:)/i.test(address)) {
    const target = new URL(address, location.href);
    if (target.protocol !== 'https:' || (target.hostname !== 'fuckingfast.co' && !target.hostname.endsWith('.fuckingfast.co'))) {
      return 'the button points outside this file host';
    }
  }
  button.click();
  return 'clicked';
}

export function isFromHost(download) {
  return [download.url, download.finalUrl].some(value => {
    if (!value) return false;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && (url.hostname === host || url.hostname.endsWith('.' + host));
    } catch { return false; }
  });
}
