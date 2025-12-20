// Script to extract Claude API key from GTM Dashboard
// Run this in the browser console when you have the GTM Dashboard open

console.log('🔍 Checking for Claude API key in GTM Dashboard...');

// Check localStorage for the claude-api-key
const claudeApiKey = localStorage.getItem('claude-api-key');

if (claudeApiKey) {
  console.log('✅ Claude API key found!');
  console.log('Key starts with:', claudeApiKey.substring(0, 20) + '...');

  // Copy to clipboard if possible
  if (navigator.clipboard) {
    navigator.clipboard.writeText(claudeApiKey).then(() => {
      console.log('📋 API key copied to clipboard!');
    }).catch(() => {
      console.log('📋 Could not copy to clipboard, but key is shown above');
    });
  }

  // Show the key for manual copy
  console.log('🔑 Full API key:');
  console.log(claudeApiKey);

} else {
  console.log('❌ No Claude API key found in localStorage');
  console.log('💡 Please configure your Claude API key in the GTM Dashboard first');
  console.log('   Go to Settings → AI Configuration → Enter your Claude API key');
}

// Also check for other possible storage locations
const allLocalStorageKeys = Object.keys(localStorage);
const claudeRelatedKeys = allLocalStorageKeys.filter(key =>
  key.toLowerCase().includes('claude') ||
  key.toLowerCase().includes('api') ||
  key.toLowerCase().includes('anthropic')
);

if (claudeRelatedKeys.length > 0) {
  console.log('🔍 Other Claude-related keys found:', claudeRelatedKeys);
}