chrome.action.onClicked.addListener(async () => {
  const url = chrome.runtime.getURL('queue.html');
  const contexts = chrome.runtime.getContexts ?
    await chrome.runtime.getContexts({ contextTypes: ['TAB'], documentUrls: [url] }) : [];
  const existing = contexts.find(context => context.tabId >= 0);
  if (existing) {
    await chrome.tabs.update(existing.tabId, { active: true });
    await chrome.windows.update(existing.windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url });
  }
});
