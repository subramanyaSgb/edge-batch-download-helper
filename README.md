# Batch Download Page Helper

A Manifest V3 extension for Microsoft Edge that turns a text file of supported download pages into a queue.

[Project site and download](https://edge-batch-download-helper.litherat8.chatgpt.site)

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
