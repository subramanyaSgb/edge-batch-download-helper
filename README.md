# Batch Download Page Helper

A Manifest V3 extension for Microsoft Edge that turns a text file of supported download pages into a queue.

[Project site and download](https://edge-batch-download-helper.litherat8.chatgpt.site)

## Why this exists

A `urls.txt` list may contain file-host **page URLs** that require a click on each page before a download starts. The helper opens supported pages one by one, clicks **Download**, and waits for Edge to report a download before advancing. When a page requires verification or a download cannot be detected, the queue pauses for manual review.

[Mister Download Manager](https://github.com/anefzaoui/misterdownloadmanager) is free and open source. With the desktop app and browser capture enabled, MDM’s browser extension picks up eligible Edge downloads and sends them to the app. The helper handles opening pages and clicking buttons. MDM handles the transfers. [Set up browser download capture](https://misterdownloadmanager.com/help/guide-catch-browser-downloads.html).

Internet Download Manager (IDM) already supports batch downloads, text-file and clipboard import, and its own Edge integration. For a list of direct file links, use **Tasks → Import → From text file** in IDM. This helper covers the step before a download exists for supported page links. MDM is the documented setup for the helper. [IDM text-file import guide](https://www.internetdownloadmanager.com/support/import_downloads.html).

## Install

1. Download the versioned ZIP from the project site or clone this repository.
2. Extract the ZIP if you downloaded it.
3. In Edge, open `edge://extensions` and enable **Developer mode**.
4. Select **Load unpacked**, then select the folder containing `manifest.json`. In this repository, that folder is `extension/`.

[Microsoft Edge installation guide](https://learn.microsoft.com/microsoft-edge/extensions-chromium/getting-started/extension-sideloading)

## Use

Keep Mister Download Manager enabled. Open the helper from the Extensions menu. Load a text file or paste one HTTPS page URL per line from `fuckingfast.co`, then select **Start**. If the queue pauses, review the current tab. **Resume** skips the current entry and processes the next one. Check Mister Download Manager for completed downloads.

The helper reads the list locally and opens the supplied URLs in Edge. It uses the `scripting` permission to find the download button on the supported host, and the `downloads` permission to observe whether Edge initiated a download.

## Source and checks

- `extension/` contains the unpacked Edge extension.
- `dist/` contains the buildless landing page and the install ZIP.
- Run `node tests/edge-download-helper-test.mjs` to exercise the queue with mocked browser APIs.
