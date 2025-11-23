import { ShortcutMap } from '../types';

declare var chrome: any;

// Check if we are running in a Chrome Extension environment
const isExtension = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync;

export const getShortcuts = async (): Promise<ShortcutMap> => {
  if (isExtension) {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['shortcuts'], (result: any) => {
        resolve(result.shortcuts || {});
      });
    });
  } else {
    const saved = localStorage.getItem('quicktext_shortcuts');
    return saved ? JSON.parse(saved) : {};
  }
};

export const saveShortcuts = async (shortcuts: ShortcutMap): Promise<void> => {
  if (isExtension) {
    return new Promise((resolve) => {
      chrome.storage.sync.set({ shortcuts }, () => {
        resolve();
      });
    });
  } else {
    localStorage.setItem('quicktext_shortcuts', JSON.stringify(shortcuts));
    return Promise.resolve();
  }
};

export const addShortcut = async (key: string, value: string): Promise<ShortcutMap> => {
  const current = await getShortcuts();
  const updated = { ...current, [key]: value };
  await saveShortcuts(updated);
  return updated;
};

export const removeShortcut = async (key: string): Promise<ShortcutMap> => {
  const current = await getShortcuts();
  const updated = { ...current };
  delete updated[key];
  await saveShortcuts(updated);
  return updated;
};