/**
 * Background Service Worker for Copy All URLs Extension
 * Handles toolbar button clicks and URL collection
 */

// Settings with defaults
const DEFAULT_SETTINGS = {
  format: 'plain', // 'plain', 'json', 'html'
  includeTitle: false,
  filterChromeUrls: true,
  includeEmptyUrls: false
};

// Track offscreen document creation
let offscreenCreated = false;

/**
 * Initialize extension on install/startup
 */
chrome.runtime.onInstalled.addListener(() => {
  console.log('Copy All URLs extension installed');
  
  // Initialize settings if not exist
  chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
    chrome.storage.sync.set(items);
  });
});

/**
 * Handle service worker startup
 */
chrome.runtime.onStartup.addListener(() => {
  console.log('Copy All URLs extension started');
});

/**
 * Main toolbar button click handler
 */
chrome.action.onClicked.addListener(async (tab) => {
  try {
    console.log('Toolbar button clicked, collecting URLs...');
    
    const result = await handleCopyUrlsRequest();
    
    // Show success notification
    await showNotification(
      'URLs Copied!', 
      `Successfully copied ${result.count} URL${result.count === 1 ? '' : 's'} to clipboard`
    );
    
  } catch (error) {
    console.error('Error in toolbar click handler:', error);
    await showNotification('Error', `Failed to copy URLs: ${error.message}`);
  }
});

/**
 * Collect all tab URLs from all windows
 */
async function collectAllTabUrls(settings) {
  try {
    // Query all tabs across all windows
    const tabs = await chrome.tabs.query({});
    console.log(`Found ${tabs.length} total tabs`);
    
    const urlData = [];
    
    for (const tab of tabs) {
      // Filter out invalid URLs based on settings
      if (shouldIncludeTab(tab, settings)) {
        urlData.push({
          url: tab.url,
          title: tab.title || 'Untitled',
          windowId: tab.windowId,
          active: tab.active
        });
      }
    }
    
    console.log(`Collected ${urlData.length} valid URLs`);
    return urlData;
    
  } catch (error) {
    console.error('Error collecting tab URLs:', error);
    throw new Error(`Failed to collect tab URLs: ${error.message}`);
  }
}

/**
 * Determine if a tab should be included based on settings
 */
function shouldIncludeTab(tab, settings) {
  // Check for undefined URL
  if (!tab.url && !settings.includeEmptyUrls) {
    return false;
  }
  
  // Filter Chrome internal URLs
  if (settings.filterChromeUrls && tab.url) {
    if (tab.url.startsWith('chrome://') || 
        tab.url.startsWith('chrome-extension://') ||
        tab.url.startsWith('edge://') ||
        tab.url.startsWith('about:') ||
        tab.url.startsWith('moz-extension://')) {
      return false;
    }
  }
  
  return true;
}

/**
 * Format URLs based on user settings
 */
function formatUrls(urlData, settings) {
  switch (settings.format) {
    case 'json':
      return JSON.stringify(urlData, null, 2);
      
    case 'html':
      let html = '<ul>\n';
      urlData.forEach(item => {
        const title = settings.includeTitle ? item.title : item.url;
        html += `  <li><a href="${item.url}">${escapeHtml(title)}</a></li>\n`;
      });
      html += '</ul>';
      return html;
      
    case 'plain':
    default:
      if (settings.includeTitle) {
        return urlData.map(item => `${item.title}\n${item.url}`).join('\n\n');
      } else {
        return urlData.map(item => item.url).join('\n');
      }
  }
}

/**
 * Escape HTML characters without using DOM
 */
function escapeHtml(text) {
  if (!text) return '';
  
  const htmlEscapeMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  };
  
  return text.replace(/[&<>"'\/]/g, function(match) {
    return htmlEscapeMap[match];
  });
}

/**
 * Copy text to clipboard using offscreen document
 */
async function copyToClipboard(text) {
  try {
    // Ensure offscreen document exists
    await setupOffscreenDocument();
    
    // Send message to offscreen document to copy text with timeout
    const response = await new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('Clipboard operation timed out after 5 seconds'));
      }, 5000);
      
      chrome.runtime.sendMessage({
        type: 'copy-to-clipboard',
        text: text
      }, (response) => {
        clearTimeout(timeoutId);
        
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        if (!response) {
          reject(new Error('No response from offscreen document'));
          return;
        }
        
        resolve(response);
      });
    });
    
    if (response && response.success) {
      console.log('Successfully copied to clipboard');
    } else {
      const errorMsg = response?.error || 'Unknown clipboard error';
      console.error('Clipboard operation failed:', errorMsg);
      throw new Error(`Clipboard failed: ${errorMsg}`);
    }
    
  } catch (error) {
    console.error('Clipboard copy failed:', error);
    
    // Provide user-friendly error message
    let userMessage = 'Clipboard access failed';
    if (error.message.includes('timeout')) {
      userMessage = 'Clipboard operation timed out - try again';
    } else if (error.message.includes('permission')) {
      userMessage = 'Clipboard permission denied - check browser settings';
    } else if (error.message.includes('context')) {
      userMessage = 'Clipboard not available in this context';
    }
    
    throw new Error(userMessage);
  }
}

/**
 * Setup offscreen document for clipboard access
 */
async function setupOffscreenDocument() {
  if (offscreenCreated) {
    return;
  }
  
  try {
    // Check if offscreen document already exists
    const existingContexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT']
    });
    
    if (existingContexts.length > 0) {
      offscreenCreated = true;
      return;
    }
    
    // Create offscreen document
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['CLIPBOARD'],
      justification: 'Write collected tab URLs to clipboard'
    });
    
    offscreenCreated = true;
    console.log('Offscreen document created');
    
    // Wait a moment for the document to fully load
    await new Promise(resolve => setTimeout(resolve, 100));
    
  } catch (error) {
    console.error('Failed to create offscreen document:', error);
    offscreenCreated = false;
    throw error;
  }
}

/**
 * Show notification to user
 */
async function showNotification(title, message) {
  try {
    await chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon-48.png',
      title: title,
      message: message
    });
  } catch (error) {
    // Fallback to console if notifications not available
    console.log(`${title}: ${message}`);
  }
}

/**
 * Get current settings from storage
 */
async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
      resolve(items);
    });
  });
}

/**
 * Handle messages from other parts of the extension
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'get-settings') {
    getSettings().then(sendResponse);
    return true; // Indicates async response
  }
  
  if (message.type === 'update-settings') {
    chrome.storage.sync.set(message.settings, () => {
      sendResponse({ success: true });
    });
    return true;
  }
  
  if (message.type === 'copy-urls-request') {
    // Handle copy request from popup
    handleCopyUrlsRequest().then(sendResponse).catch(error => {
      sendResponse({ success: false, error: error.message });
    });
    return true;
  }
});

/**
 * Handle copy URLs request (shared logic for toolbar and popup)
 */
async function handleCopyUrlsRequest() {
  try {
    // Get current settings
    const settings = await getSettings();
    
    // Collect all tab URLs
    const urls = await collectAllTabUrls(settings);
    
    if (urls.length === 0) {
      throw new Error('No valid tab URLs found to copy');
    }
    
    // Format URLs based on settings
    const formattedUrls = formatUrls(urls, settings);
    
    // Copy to clipboard using offscreen document
    await copyToClipboard(formattedUrls);
    
    return { success: true, count: urls.length };
    
  } catch (error) {
    console.error('Error handling copy URLs request:', error);
    throw error;
  }
}

// Handle service worker lifecycle
self.addEventListener('activate', (event) => {
  console.log('Service worker activated');
});

// Clean up on suspend
chrome.runtime.onSuspend.addListener(() => {
  console.log('Service worker suspending...');
  offscreenCreated = false;
});
