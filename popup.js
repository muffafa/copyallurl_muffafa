/**
 * Popup script for Copy All URLs extension
 * Handles settings UI and manual copy action
 */

// DOM elements
const copyBtn = document.getElementById('copyNow');
const formatSelect = document.getElementById('format');
const includeTitleCheckbox = document.getElementById('includeTitle');
const filterChromeUrlsCheckbox = document.getElementById('filterChromeUrls');
const includeEmptyUrlsCheckbox = document.getElementById('includeEmptyUrls');
const statusDiv = document.getElementById('status');

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Load current settings
    await loadSettings();
    
    // Add event listeners
    copyBtn.addEventListener('click', handleCopyClick);
    formatSelect.addEventListener('change', saveSettings);
    includeTitleCheckbox.addEventListener('change', saveSettings);
    filterChromeUrlsCheckbox.addEventListener('change', saveSettings);
    includeEmptyUrlsCheckbox.addEventListener('change', saveSettings);
    
    showStatus('Ready', 'success');
    
  } catch (error) {
    console.error('Error initializing popup:', error);
    showStatus('Error loading extension', 'error');
  }
});

/**
 * Handle copy button click
 */
async function handleCopyClick() {
  try {
    showStatus('Copying URLs...', 'info');
    copyBtn.disabled = true;
    
    // Get current tab to trigger the same logic as toolbar button
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Simulate toolbar button click by sending message to background
    const response = await chrome.runtime.sendMessage({
      type: 'copy-urls-request'
    });
    
    if (response && response.success) {
      showStatus(`✓ Copied ${response.count} URLs`, 'success');
    } else {
      throw new Error(response?.error || 'Unknown error');
    }
    
  } catch (error) {
    console.error('Error copying URLs:', error);
    showStatus(`Error: ${error.message}`, 'error');
  } finally {
    copyBtn.disabled = false;
    
    // Auto-hide status after success
    setTimeout(() => {
      if (statusDiv.classList.contains('success')) {
        statusDiv.style.display = 'none';
      }
    }, 3000);
  }
}

/**
 * Load settings from storage and update UI
 */
async function loadSettings() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'get-settings' }, (settings) => {
      if (settings) {
        formatSelect.value = settings.format || 'plain';
        includeTitleCheckbox.checked = settings.includeTitle || false;
        filterChromeUrlsCheckbox.checked = settings.filterChromeUrls !== false;
        includeEmptyUrlsCheckbox.checked = settings.includeEmptyUrls || false;
      }
      resolve();
    });
  });
}

/**
 * Save current settings
 */
async function saveSettings() {
  const settings = {
    format: formatSelect.value,
    includeTitle: includeTitleCheckbox.checked,
    filterChromeUrls: filterChromeUrlsCheckbox.checked,
    includeEmptyUrls: includeEmptyUrlsCheckbox.checked
  };
  
  try {
    await chrome.runtime.sendMessage({ 
      type: 'update-settings', 
      settings: settings 
    });
    showStatus('Settings saved', 'success');
    
    // Auto-hide after short delay
    setTimeout(() => {
      if (statusDiv.classList.contains('success')) {
        statusDiv.style.display = 'none';
      }
    }, 2000);
    
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('Error saving settings', 'error');
  }
}

/**
 * Show status message
 */
function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
  statusDiv.style.display = 'block';
}

// Handle format change to show/hide relevant options
formatSelect.addEventListener('change', () => {
  const titleGroup = includeTitleCheckbox.closest('.setting-group');
  
  if (formatSelect.value === 'json') {
    // In JSON mode, titles are always included
    titleGroup.style.opacity = '0.5';
    titleGroup.title = 'Titles are always included in JSON format';
  } else {
    titleGroup.style.opacity = '1';
    titleGroup.title = '';
  }
});
