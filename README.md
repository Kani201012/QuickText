# QuickText Extension Setup

## 1. Build the Extension
Since this project uses TypeScript and React, you must build it before loading it into Chrome.

1.  Ensure you have `content.js` generated from `content.ts`. (If you are manually copying files, you can strip the type annotations from `content.ts` and save it as `content.js`).
2.  Ensure your React app is built. The `index.html` should point to your bundled JavaScript.

## 2. Load into Chrome
1.  Open Chrome and navigate to `chrome://extensions`.
2.  Toggle **Developer mode** in the top right corner.
3.  Click **Load unpacked** in the top left.
4.  Select the root folder of this project (where `manifest.json` is located).
5.  The extension is now active!

## 3. Testing
1.  Click the QuickText icon in your toolbar.
2.  Enter a shortcut (e.g., `;test`) and expansion (e.g., `Hello World`).
3.  Click Save.
4.  Open a new tab or refresh a page.
5.  Type `;test` into any input field. It should automatically expand.
