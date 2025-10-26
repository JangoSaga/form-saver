# Form Saver

A Chrome extension that automatically captures and saves Google Forms as MHTML files, with support for multi-page forms. Never lose your form data again!

![image](screenshots/image.png)

## Features

- ✨ **Auto-Capture Forms** - Automatically captures Google Forms when you submit
- 📄 **Multi-Page Support** - Saves each page of multi-page forms as you navigate
- 💾 **Persistent Storage** - All captures stored locally in Chrome storage
- 🔍 **Search & Filter** - Easy search and sorting of saved forms
- 👁️ **Preview** - View captured forms directly in the sidebar
- ⬇️ **Download** - Download captures as MHTML files
- 🗂️ **Grouped View** - Organize multi-page forms together
- 🔔 **Notifications** - Get notified when forms are saved

## Installation

### From Source

1. Clone or download this repository
```bash
git clone https://github.com/JangoSaga/form-saver.git
cd form-saver
```

2. Install dependencies
```bash
npm install react react-dom
```

3. Build the React app (if using a bundler)
```bash
npm run build
```

4. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the extension directory

## Usage

### Basic Usage

1. **Open Google Forms**: Navigate to any Google Form
2. **Fill Out Form**: Complete the form as usual
3. **Submit**: Click the Submit button
4. **Auto-Save**: The extension automatically captures and saves the form
5. **View Captures**: Click the extension icon to open the sidebar

### Multi-Page Forms

1. **Fill Page**: Complete the current page
2. **Click Next**: Extension automatically captures the current page
3. **Continue**: Repeat for each page
4. **Submit**: Final page is captured on submission
5. **View All Pages**: Use "Grouped by Form" view to see all pages together

### Sidebar Features

#### View Modes
- **All Pages**: Shows every captured page individually
- **Grouped by Form**: Organizes multi-page forms together

#### Actions
- **Preview**: Click ▼ to expand/collapse page preview
- **Download**: Click ↓ to download as MHTML file
- **Delete**: Click × to remove a capture
- **Delete All**: Remove all pages of a multi-page form
- **Refresh**: Reload the forms list
- **Search**: Filter forms by name or date

## File Structure

```
form-saver/
├── manifest.json           # Extension configuration
├── background.js           # Service worker (capture logic)
├── content.js             # Content script (form detection)
├── notifications.js       # Notification handler
├── icon.png              # Extension icon
├── index.html            # Sidebar HTML
├── src/
│   ├── App.jsx           # Main React component
│   ├── FormCard.jsx      # Form card component
│   ├── SearchBar.jsx     # Search component
│   └── index.jsx         # React entry point
└── README.md
```

## How It Works

### Architecture

1. **Content Script** (`content.js`)
   - Runs on Google Forms pages
   - Detects Submit, Next, and Back buttons
   - Captures form state before navigation
   - Tracks page numbers and session IDs

2. **Background Script** (`background.js`)
   - Service worker that handles messages
   - Captures pages as MHTML using Chrome API
   - Stores captures in Chrome local storage
   - Manages downloads and deletions

3. **Sidebar** (React App)
   - Displays saved form captures
   - Provides search, filter, and grouping
   - Shows previews via iframes
   - Handles user interactions


## Permissions

The extension requires the following permissions:

- **`downloads`** - To download captured forms
- **`activeTab`** - To capture the current tab
- **`tabs`** - To query active tabs
- **`scripting`** - To inject content scripts
- **`pageCapture`** - To save pages as MHTML
- **`storage`** - To store form captures
- **`sidePanel`** - To show the sidebar
- **`notifications`** - To show save notifications
- **`host_permissions`** - Access to Google Forms URLs

## Technical Details

### Capture Process

1. User triggers capture (Submit/Next button)
2. Content script prepares form state:
   - Copies input values to attributes
   - Sets checkbox/radio checked states
   - Updates textarea text content
   - Marks selected options in dropdowns
3. Background script captures page as MHTML
4. MHTML converted to data URL
5. Stored in Chrome local storage with metadata
6. Notification shown to user

### Browser Compatibility

- Chrome 88+ (Manifest V3)
- Microsoft Edge 88+ (Chromium-based)

### Known Limitations

- Only works on Google Forms
- MHTML format may not be supported by all browsers
- Storage limited by Chrome's local storage quota (typically 10MB)
- Cannot capture forms behind authentication walls

## Development

### Prerequisites

- Node.js 14+
- npm or yarn

### Setup Development Environment

```bash
# Install dependencies
npm install

# For development with hot reload (if using bundler)
npm run dev

# Build for production
npm run build
```

### Project Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0"
}
```

### Tailwind CSS

The project uses Tailwind CSS via CDN for styling. All styles are utility-based.

## Future Enhancements

- Export all forms as ZIP
- Cloud sync support
- Form comparison tool
- PDF export option
- Auto-delete old captures
- Form templates
- Custom capture triggers
- Dark mode

**Made by ❤️JangoSaga**