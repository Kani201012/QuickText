// This script runs on web pages to handle text expansion
declare var chrome: any;

interface ShortcutMap {
  [key: string]: string;
}

let shortcuts: ShortcutMap = {};
let maxKeyLength = 0;

// Initialize shortcuts from storage
const initShortcuts = () => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(['shortcuts'], (result: any) => {
      updateShortcutsCache(result.shortcuts || {});
    });

    // Listen for changes in storage to update local cache real-time
    chrome.storage.onChanged.addListener((changes: any, area: string) => {
      if (area === 'sync' && changes.shortcuts) {
        updateShortcutsCache(changes.shortcuts.newValue || {});
      }
    });
  }
};

const updateShortcutsCache = (newShortcuts: ShortcutMap) => {
  shortcuts = newShortcuts;
  // Calculate max key length for optimization
  maxKeyLength = Object.keys(shortcuts).reduce((max, key) => Math.max(max, key.length), 0);
};

initShortcuts();

/**
 * Inserts text into an input/textarea element and dispatches events
 * to ensure frameworks like React/Vue detect the change.
 */
const replaceText = (
  element: HTMLInputElement | HTMLTextAreaElement,
  shortcut: string,
  expansion: string
) => {
  // Safety check: Avoid infinite loops if expansion ends with the shortcut trigger
  // For example: trigger=";email" expansion="my ;email"
  // We simply perform the replacement. The event listener usually won't trigger immediately 
  // on programmatic changes, but we should be careful.
  
  const value = element.value;
  const selectionStart = element.selectionStart || 0;
  
  const textBeforeCursor = value.substring(0, selectionStart);
  
  if (textBeforeCursor.endsWith(shortcut)) {
    const textAfterCursor = value.substring(selectionStart);
    const newTextBeforeCursor = textBeforeCursor.slice(0, -shortcut.length) + expansion;
    
    // Set new value
    element.value = newTextBeforeCursor + textAfterCursor;
    
    // Restore cursor position to end of expanded text
    const newCursorPos = newTextBeforeCursor.length;
    element.setSelectionRange(newCursorPos, newCursorPos);
    
    // DISPATCH EVENTS
    // Crucial for React, Angular, Vue, etc. to pick up the change.
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }
};

// Monitor input events
document.addEventListener('input', (e) => {
  const target = e.target as HTMLInputElement | HTMLTextAreaElement;
  
  // Only function on input and textarea elements
  // We explicitly check allows types to avoid messing with things like 'color', 'range', etc. though 'text' is default.
  const validTypes = ['text', 'search', 'url', 'tel', 'email', 'password', 'textarea'];
  
  if (!target || 
      (target.tagName !== 'TEXTAREA' && (target.tagName !== 'INPUT' || !validTypes.includes(target.type)))) {
    return;
  }

  // Optimization: Don't scan if no shortcuts exist
  if (maxKeyLength === 0) return;

  const selectionStart = target.selectionStart || 0;
  
  // Optimization: Only grab the chunk of text relevant to the longest shortcut
  // We need enough context to match the longest key.
  const lookbackLength = maxKeyLength + 1; 
  const start = Math.max(0, selectionStart - lookbackLength);
  const textToCheck = target.value.substring(start, selectionStart);

  // Check against shortcuts
  for (const [key, value] of Object.entries(shortcuts)) {
    if (textToCheck.endsWith(key)) {
      replaceText(target, key, value);
      break; // Stop after first match
    }
  }
});