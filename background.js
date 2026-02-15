chrome.runtime.onInstalled.addListener(() => {
  console.log('Social Media Character Counter extension installed');
  
  // Set default settings
  chrome.storage.local.set({
    defaultPlatform: 'twitter',
    autoSave: true,
    theme: 'neobrutalism'
  });
});

chrome.action.onClicked.addListener((tab) => {
  // Extension opened - analytics or additional logic can go here
  console.log('Extension opened');
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getPlatformLimits') {
    sendResponse({
      twitter: 280,
      linkedin: 3000,
      instagram: 2200
    });
  }
  return true;
});