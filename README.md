# Form-saver

A small Chrome extension that captures the current form page as an MHTML snapshot and stores it in local storage. It is designed to reliably capture multi‑page forms (for example Google Forms) by detecting Next/Back/Submit actions and saving each page with metadata.

## Output
![screenshots/image.png](screenshots/image.png)
## Features
- Automatically capture a form page as MHTML when the user clicks Next or Submit.
- Preserve input state before capture (input values, checked radios/checkboxes, textarea content, selected options, contenteditable HTML).
- Store captures as data URLs with metadata (form name, page number/label, session id).
- Group multi-page captures in a session so they can be managed together.
- Download or delete saved captures via background message handlers.
- Visual notifications on success/error.

## Required Chrome extension permissions (manifest)
Include at least:
- "pageCapture" — to use chrome.pageCapture.saveAsMHTML
- "storage" — to persist captures
- "notifications" — to show feedback
- "downloads" — for downloading saved captures
- "scripting" (or "content_scripts" for MV2) — to inject content script
- "activeTab" / access to the tab you want to capture

Example manifest keys will vary between Manifest V2 and V3. The provided background.js uses importScripts and a persistent background; adapt to Manifest V3 service worker patterns if needed.

## Installation / Usage (developer)
1. Load the extension unpacked in chrome://extensions (Developer mode).
2. Ensure manifest includes the necessary permissions and registers background.js and content.js.
3. Navigate to a form (e.g., Google Forms). The extension will:
     - Attach listeners to Next/Back/Submit buttons.
     - Automatically save the current page as MHTML when Next or Submit is clicked.
4. Use extension UI or other logic (not provided here) to list, download or delete saved captures via the background message API.

