
// Hot Reload for Development
(function() {
  console.log('🔥 Sales Intel AI - Hot Reload Active');

  const extensionId = chrome.runtime.id;
  let lastVersion = '';

  // Check for updates every 2 seconds
  setInterval(async () => {
    try {
      const manifest = chrome.runtime.getManifest();
      const currentVersion = manifest.version + Date.now();

      if (lastVersion && lastVersion !== currentVersion) {
        console.log('🔄 Extension updated - reloading...');
        location.reload();
      }

      lastVersion = currentVersion;
    } catch (error) {
      // Extension might be reloading
    }
  }, 2000);

  // Listen for extension reload messages
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'DEV_RELOAD') {
      console.log('🔄 Development reload triggered');
      location.reload();
    }
  });
})();
