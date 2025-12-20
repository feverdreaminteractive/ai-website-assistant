#!/usr/bin/env node

// Development Hot Reload Setup for Sales Intel AI Extension

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

console.log('🚀 Sales Intel AI - Development Setup Starting...\n');

// Check if we're in the right directory
const manifestPath = path.join(__dirname, 'manifest.json');
if (!fs.existsSync(manifestPath)) {
  console.error('❌ manifest.json not found. Run this from the extension directory.');
  process.exit(1);
}

console.log('✅ Extension directory confirmed');

// Create development version of manifest with hot reload
const originalManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const devManifest = {
  ...originalManifest,
  name: originalManifest.name + ' (DEV)',
  version: originalManifest.version + '.dev',
  content_scripts: originalManifest.content_scripts.map(script => ({
    ...script,
    js: [...script.js, 'dev-reload.js']
  }))
};

// Create hot reload script
const hotReloadScript = `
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
`;

// Write development files
fs.writeFileSync(path.join(__dirname, 'manifest.dev.json'), JSON.stringify(devManifest, null, 2));
fs.writeFileSync(path.join(__dirname, 'dev-reload.js'), hotReloadScript);

console.log('✅ Development files created');

// File watcher for hot reload
const watchedFiles = [
  'content.js',
  'devtools.css',
  'background.js',
  'popup.js',
  'popup.html',
  'ai-providers.js'
];

console.log('👀 Watching files for changes:', watchedFiles.join(', '));

let reloadTimeout;
const triggerReload = () => {
  clearTimeout(reloadTimeout);
  reloadTimeout = setTimeout(() => {
    console.log('🔄 Files changed - triggering extension reload...');

    // Try to reload extension via Chrome command
    exec('osascript -e "tell application \\"Google Chrome\\" to reload active tab of front window"', (error) => {
      if (error) {
        console.log('💡 Manual reload needed - refresh any open tabs with the extension');
      } else {
        console.log('✅ Page reloaded automatically');
      }
    });

    // Update manifest timestamp to trigger content script reload
    const updatedManifest = { ...devManifest, version: devManifest.version + '.' + Date.now() };
    fs.writeFileSync(path.join(__dirname, 'manifest.dev.json'), JSON.stringify(updatedManifest, null, 2));

  }, 500);
};

// Watch files for changes
watchedFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    fs.watchFile(filePath, { interval: 1000 }, triggerReload);
    console.log(`👀 Watching: ${file}`);
  }
});

console.log(`
🎯 Development Server Ready!

📋 SETUP INSTRUCTIONS:
1. Open Chrome: chrome://extensions/
2. Enable "Developer mode" (top-right toggle)
3. Click "Load unpacked"
4. Select this folder: ${__dirname}
5. Choose manifest.dev.json when prompted

🔥 HOT RELOAD ACTIVE:
- Edit any file and save
- Extension will auto-reload
- Open tabs will refresh automatically

🧪 QUICK TEST:
- Visit stripe.com or any company website
- Look for Sales Intel AI button (bottom-right)
- Test the AI Assistant features

💡 TIPS:
- Keep Chrome Developer Tools open to see console logs
- Any errors will appear in the extension's background page console
- Test with different websites for variety

Press Ctrl+C to stop development server
`);

// Keep the script running
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.on('data', (data) => {
  if (data.toString().trim() === '\u0003') { // Ctrl+C
    console.log('\n👋 Development server stopped');
    process.exit(0);
  }
});