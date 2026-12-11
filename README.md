# Batch Download Page Helper

Queue file-host **page links** in Microsoft Edge from a `urls.txt` file or a pasted list. The helper reuses one background tab to open supported pages and click **Download**. With browser capture enabled, Mister Download Manager can take over eligible transfers.

**[Download v1.2.0 for Edge][zip]** · [Project website][site] · [Release notes][release] · [Report an issue][issues]

## When to use it

Use the helper when a list sends you to pages that each require a click on **Download**. Version 1.2.0 accepts HTTPS page links on `fuckingfast.co`.

| If you have | Use |
| --- | --- |
| A list of supported pages with a **Download** button | The helper queues the pages in Edge. Mister Download Manager (MDM), a free, open-source download manager, can capture the resulting downloads. [MDM browser setup][mdm-setup] · [MDM source code][mdm-source] |
| A list of direct file links | Use your download manager’s batch tools. In Internet Download Manager (IDM), choose **Tasks → Import → From text file**. [IDM import guide][idm-import] |

## Install in Edge

1. [Download the ZIP][zip] and extract it.
2. In Microsoft Edge, open `edge://extensions` and turn on **Developer mode**.
3. Select **Load unpacked**, then choose the extracted folder containing `manifest.json`. If you cloned this repository, select [`extension/`](extension/).
4. Install the Mister Download Manager desktop app and its browser extension, then [enable browser download capture][mdm-setup].

[Microsoft Edge manual installation guide][edge-guide]

To update an existing unpacked installation, replace the files in its current folder, select **Reload** on its extension card, and reopen the helper.

## Run a batch

1. Open **Batch Download Page Helper** from Edge’s Extensions menu.
2. Choose your text file under **Link list**, or paste one HTTPS download-page URL per line under **Page URLs**. The helper skips blank lines and duplicates.
3. Select **Run batch**. The helper reuses one inactive tab, waits for Edge to detect each download, and closes the tab when the batch finishes.
4. If the helper pauses, select **Review page** to inspect the paused tab. **Continue after this page** skips the current entry and moves to the next one.
5. Check the MDM queue for transfer progress and completion. The status in the helper records download detection in Edge.

## Permissions and data

The helper reads the link list in Edge and opens the supplied URLs directly. It requests `scripting` to click the download button on the supported host and `downloads` to detect that Edge started a download. It pauses for manual review if a page requires verification or Edge flags the download.

## Source and tests

- [`extension/`](extension/) contains the Manifest V3 extension.
- [`tests/`](tests/) contains a Node.js test with mocked Edge APIs for input handling, button selection, and queue behavior.
- [`dist/`](dist/) contains the static project website and packaged ZIP.

Run the tests from the repository root.

```sh
node tests/edge-download-helper-test.mjs
```

When [reporting a problem][issues], include your Edge and helper versions, the queue status message, and the steps to reproduce.

[zip]: https://github.com/subramanyaSgb/edge-batch-download-helper/releases/download/v1.2.0/batch-download-page-helper-1.2.0.zip
[site]: https://edge-batch-download-helper.litherat8.chatgpt.site/
[release]: https://github.com/subramanyaSgb/edge-batch-download-helper/releases/tag/v1.2.0
[issues]: https://github.com/subramanyaSgb/edge-batch-download-helper/issues
[mdm-setup]: https://misterdownloadmanager.com/help/guide-catch-browser-downloads.html
[mdm-source]: https://github.com/anefzaoui/misterdownloadmanager
[idm-import]: https://www.internetdownloadmanager.com/support/import_downloads.html
[edge-guide]: https://learn.microsoft.com/microsoft-edge/extensions-chromium/getting-started/extension-sideloading
