# Copy All URLs - Browser Extension

A secure, Manifest V3 browser extension for Chromium-based browsers (Chrome, Edge) that collects all currently open tab URLs and copies them to the clipboard with a single click.

## Features

- ✅ **One-Click Collection**: Click toolbar button to instantly copy all tab URLs
- ✅ **Cross-Window Support**: Collects URLs from all browser windows
- ✅ **Multiple Output Formats**: Plain text, JSON, or HTML formats
- ✅ **Smart Filtering**: Automatically filters out browser internal URLs
- ✅ **Configurable Settings**: Customize output format and filtering options
- ✅ **Secure**: No remote scripts, full Manifest V3 compliance
- ✅ **Privacy-First**: No data collection, everything stays local

## Installation Instructions

### Method 1: Load as Unpacked Extension (Development)

#### For Chrome:
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right corner)
3. Click "Load unpacked"
4. Select the `copyallurl_muffafa` folder
5. The extension should now appear in your toolbar

#### For Microsoft Edge:
1. Open Edge and navigate to `edge://extensions/`
2. Enable "Developer mode" (toggle in left sidebar)
3. Click "Load unpacked"
4. Select the `copyallurl_muffafa` folder
5. The extension should now appear in your toolbar

### Method 2: Pack and Install (Production)
1. In Chrome/Edge extensions page, click "Pack extension"
2. Select the `copyallurl_muffafa` folder as Extension root directory
3. Click "Pack Extension" (leave Private key file empty for first time)
4. Install the generated `.crx` file

## Usage

### Quick Start
1. Open multiple browser tabs with different websites
2. Click the "Copy All URLs" toolbar button 📋
3. URLs are automatically copied to your clipboard
4. Paste anywhere (Ctrl+V / Cmd+V)

### Using the Settings Panel
1. Click the extension icon to open the popup
2. Configure your preferences:
   - **Output Format**: Plain text, JSON, or HTML
   - **Include Titles**: Add page titles along with URLs
   - **Filter Chrome URLs**: Remove browser internal URLs
   - **Include Empty URLs**: Include tabs without URLs
3. Click "Copy All URLs Now" for manual copying

## Output Formats

### Plain Text (Default)
```
https://github.com
https://stackoverflow.com
https://developer.mozilla.org
```

### With Titles
```
GitHub
https://github.com

Stack Overflow
https://stackoverflow.com
```

### JSON Format
```json
[
  {
    "url": "https://github.com",
    "title": "GitHub",
    "windowId": 1,
    "active": false
  }
]
```

### HTML Format
```html
<ul>
  <li><a href="https://github.com">GitHub</a></li>
  <li><a href="https://stackoverflow.com">Stack Overflow</a></li>
</ul>
```

## Permissions Explained

This extension requires the following permissions:

- **`tabs`**: Read tab URLs and titles from all windows
- **`clipboardWrite`**: Write collected URLs to system clipboard
- **`scripting`**: Execute clipboard operations in proper context
- **`offscreen`**: Create offscreen document for clipboard access (Manifest V3 requirement)
- **`storage`**: Save user preferences locally
- **`notifications`**: Show success/error notifications
- **`<all_urls>`**: Access URLs from all websites (read-only for collection)

### Security & Privacy
- ✅ **No remote connections**: All code runs locally
- ✅ **No data collection**: URLs never leave your device
- ✅ **Read-only access**: Extension only reads tab information
- ✅ **CSP compliant**: No eval() or unsafe inline scripts
- ✅ **Minimal permissions**: Only requests necessary permissions

## Edge Cases Handled

### Tab States
- ✅ **Background tabs**: Included in collection
- ✅ **Tabs across multiple windows**: All windows scanned
- ✅ **Empty tabs**: Configurable inclusion
- ✅ **Loading tabs**: Handled gracefully

### URL Types
- ✅ **HTTPS/HTTP URLs**: Always included
- ✅ **Chrome internal URLs**: Filtered by default (`chrome://`, `edge://`)
- ✅ **Extension URLs**: Filtered by default (`chrome-extension://`)
- ✅ **About pages**: Filtered by default (`about:`)
- ✅ **Undefined URLs**: Configurable handling

### Error Scenarios
- ✅ **No open tabs**: Shows appropriate message
- ✅ **Clipboard access denied**: Error notification
- ✅ **Service worker unloaded**: Automatic restart
- ✅ **Permission denied**: Clear error messages

## Technical Architecture

### Manifest V3 Compliance
- Uses service worker background script (not persistent background page)
- Offscreen document for clipboard access
- Event-driven architecture
- CSP-compliant code

### File Structure
```
copyallurl_muffafa/
├── manifest.json          # Extension manifest
├── background.js          # Main service worker
├── offscreen.html         # Offscreen document for clipboard
├── offscreen.js           # Clipboard operations
├── popup.html             # Settings popup UI
├── popup.js               # Popup functionality
├── popup.css              # Popup styles
└── icons/                 # Extension icons
    ├── icon-16.png        # 16x16 toolbar icon
    ├── icon-32.png        # 32x32 icon
    ├── icon-48.png        # 48x48 icon
    └── icon-128.png       # 128x128 store icon
```

## Testing Steps

### Basic Functionality
1. ✅ **Install extension** without errors
2. ✅ **Open 5+ tabs** with different websites
3. ✅ **Click toolbar button** - should copy URLs
4. ✅ **Paste in notepad** - verify URLs present
5. ✅ **Test across multiple windows** - all URLs included

### Settings Testing
1. ✅ **Open extension popup**
2. ✅ **Change output format** to JSON
3. ✅ **Copy URLs** - verify JSON format
4. ✅ **Toggle title inclusion** - verify titles added/removed
5. ✅ **Test Chrome URL filtering** - open `chrome://version/`, verify filtered

### Edge Case Testing
1. ✅ **Close all tabs except one** - should handle gracefully
2. ✅ **Open only chrome:// tabs** - should show "no URLs" message
3. ✅ **Test with very long URLs** - should handle without truncation
4. ✅ **Test with special characters** in URLs - should preserve correctly
5. ✅ **Reload extension** - settings should persist

### Error Handling
1. ✅ **Disable clipboard permission** - should show error notification
2. ✅ **Test with corrupted settings** - should fallback to defaults
3. ✅ **Service worker sleep** - test after 30 seconds idle

## Development

### Local Development
1. Make changes to source files
2. Go to `chrome://extensions/` or `edge://extensions/`
3. Click reload button on extension card
4. Test changes

### Debugging
- **Background script**: Chrome DevTools > Extensions > Service Worker "inspect"
- **Popup**: Right-click extension icon > "Inspect popup"
- **Console logs**: Check both background and popup consoles

## Browser Compatibility

- ✅ **Chrome 102+**: Full support
- ✅ **Microsoft Edge 102+**: Full support
- ✅ **Other Chromium browsers**: Should work (untested)
- ❌ **Firefox**: Not compatible (uses Manifest V2)
- ❌ **Safari**: Not compatible (different extension system)

## Troubleshooting

### Extension Won't Load
- Check all PNG icon files exist in `icons/` folder
- Verify manifest.json syntax is valid
- Check Chrome/Edge developer mode is enabled

### Clipboard Not Working
This is the most common issue. Try these solutions in order:

1. **Check Permissions**:
   - Go to `chrome://extensions/` or `edge://extensions/`
   - Find "Copy All URLs" extension
   - Ensure all permissions are granted
   
2. **Browser Security Settings**:
   - Some browsers block clipboard access in certain contexts
   - Try disabling "Enhanced security" mode temporarily
   - Check if browser is in "Incognito" mode (may restrict clipboard)

3. **Refresh Extension**:
   - Go to extensions page
   - Click the refresh/reload button on the extension
   - Try copying URLs again

4. **Manual Clipboard Test**:
   - Open extension popup
   - Try using "Copy All URLs Now" button
   - If this works but toolbar button doesn't, it's a service worker issue

5. **Browser Restart**:
   - Completely close and restart Chrome/Edge
   - Sometimes clipboard permissions need a fresh browser session

6. **Alternative Method**:
   - If all else fails, the extension will try fallback methods
   - Check browser console for detailed error messages

### URLs Not Collecting
- Verify extension has `tabs` permission
- Check if Chrome is blocking tab access
- Look for errors in background script console

### Settings Not Saving
- Check browser's storage permissions
- Verify extension has `storage` permission
- Clear extension data and try again

### Service Worker Issues
- Background script may sleep after 30 seconds
- Extension automatically handles service worker revival
- If issues persist, refresh the extension

## Version History

- **1.0.0**: Initial release
  - Basic URL collection
  - Multiple output formats
  - Configurable settings
  - Manifest V3 compliance

## License

This project is provided as-is for educational and development purposes.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify your browser version compatibility
3. Check browser console for error messages
4. Ensure all required files are present
