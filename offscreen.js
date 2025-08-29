/**
 * Offscreen document script for clipboard operations
 * Required for Manifest V3 clipboard access from service worker
 */

// Handle messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'copy-to-clipboard') {
    copyTextToClipboard(message.text)
      .then(() => {
        console.log('Text copied to clipboard successfully');
        sendResponse({ success: true });
      })
      .catch((error) => {
        console.error('Failed to copy to clipboard:', error);
        sendResponse({ success: false, error: error.message || 'Unknown clipboard error' });
      });
    
    // Return true to indicate we'll send response asynchronously
    return true;
  }
});

/**
 * Copy text to clipboard using multiple fallback methods
 */
async function copyTextToClipboard(text) {
  // Method 1: Try execCommand first (most reliable in extensions)
  try {
    await copyUsingExecCommand(text);
    console.log('Clipboard copy successful using execCommand');
    return;
  } catch (error) {
    console.warn('execCommand method failed:', error.message);
  }
  
  // Method 2: Try modern clipboard API with user activation simulation
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      // Simulate user activation by creating a click event
      await simulateUserActivation();
      await navigator.clipboard.writeText(text);
      console.log('Clipboard copy successful using modern API');
      return;
    } catch (error) {
      console.warn('Modern clipboard API failed:', error.message);
    }
  }
  
  // Method 3: Final fallback using textarea with focus
  try {
    await copyUsingTextAreaAdvanced(text);
    console.log('Clipboard copy successful using textarea fallback');
    return;
  } catch (error) {
    console.error('All clipboard methods failed:', error.message);
    throw new Error('Unable to access clipboard. Please try manually selecting and copying the text.');
  }
}

/**
 * Primary method using deprecated but reliable execCommand
 */
function copyUsingExecCommand(text) {
  return new Promise((resolve, reject) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    
    // Make textarea invisible but accessible
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '2em';
    textarea.style.height = '2em';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';
    textarea.setAttribute('readonly', '');
    
    document.body.appendChild(textarea);
    
    try {
      // Select the text
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      
      // Try to copy
      const success = document.execCommand('copy');
      
      if (success) {
        resolve();
      } else {
        reject(new Error('execCommand returned false'));
      }
    } catch (error) {
      reject(error);
    } finally {
      // Clean up
      if (document.body.contains(textarea)) {
        document.body.removeChild(textarea);
      }
    }
  });
}

/**
 * Simulate user activation for clipboard API
 */
async function simulateUserActivation() {
  return new Promise((resolve) => {
    // Create a temporary button and simulate click
    const button = document.createElement('button');
    button.style.position = 'fixed';
    button.style.top = '-100px';
    button.style.left = '-100px';
    button.style.opacity = '0';
    button.style.pointerEvents = 'none';
    
    button.addEventListener('click', () => {
      resolve();
    });
    
    document.body.appendChild(button);
    
    // Trigger click programmatically
    setTimeout(() => {
      button.click();
      document.body.removeChild(button);
    }, 10);
  });
}

/**
 * Advanced textarea-based copy method with better focus handling
 */
function copyUsingTextAreaAdvanced(text) {
  return new Promise((resolve, reject) => {
    // Use the existing textarea in HTML if available
    let textarea = document.getElementById('clipboard-helper');
    
    if (!textarea) {
      textarea = document.createElement('textarea');
      textarea.id = 'clipboard-helper-dynamic';
      document.body.appendChild(textarea);
    }
    
    // Set up textarea
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';
    textarea.style.zIndex = '-1';
    textarea.setAttribute('readonly', '');
    
    try {
      // Multiple focus and select attempts
      textarea.focus();
      textarea.select();
      
      // Ensure selection
      if (textarea.setSelectionRange) {
        textarea.setSelectionRange(0, text.length);
      }
      
      // Multiple copy attempts
      let copySuccessful = false;
      
      // Try execCommand multiple times
      for (let i = 0; i < 3; i++) {
        try {
          if (document.execCommand('copy')) {
            copySuccessful = true;
            break;
          }
        } catch (e) {
          console.warn(`Copy attempt ${i + 1} failed:`, e.message);
        }
        
        // Brief delay between attempts
        if (i < 2) {
          setTimeout(() => {}, 10);
        }
      }
      
      if (copySuccessful) {
        resolve();
      } else {
        reject(new Error('All copy attempts failed'));
      }
      
    } catch (error) {
      reject(error);
    } finally {
      // Clean up dynamic textarea
      if (textarea.id === 'clipboard-helper-dynamic' && document.body.contains(textarea)) {
        document.body.removeChild(textarea);
      } else if (textarea.id === 'clipboard-helper') {
        // Reset the permanent textarea
        textarea.value = '';
        textarea.blur();
      }
    }
  });
}

// Ensure document is focused for clipboard operations
document.addEventListener('DOMContentLoaded', () => {
  // Try to ensure the document can receive focus
  if (document.hasFocus && !document.hasFocus()) {
    try {
      window.focus();
    } catch (e) {
      // Focus may be restricted
    }
  }
});

// Log when offscreen document is ready
console.log('Offscreen document loaded and ready for clipboard operations');
console.log('Clipboard API available:', !!navigator.clipboard);
console.log('Document has focus:', document.hasFocus ? document.hasFocus() : 'unknown');
