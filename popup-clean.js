function log(msg) {
  document.getElementById('result').innerText = msg;
}

function saveKey() {
  log('Save button clicked!');

  const key = document.getElementById('apikey').value;
  if (!key) {
    log('Please enter an API key');
    return;
  }

  log('Sending message to background...');

  chrome.runtime.sendMessage({
    action: 'setApiKey',
    apiKey: key
  }, function(response) {
    if (chrome.runtime.lastError) {
      log('Chrome error: ' + chrome.runtime.lastError.message);
    } else if (response && response.success) {
      log('✅ API key saved successfully!');
    } else {
      log('❌ Failed: ' + (response ? JSON.stringify(response) : 'No response'));
    }
  });
}

function testConnection() {
  log('Testing connection...');
  chrome.runtime.sendMessage({ action: 'getApiKey' }, function(response) {
    if (chrome.runtime.lastError) {
      log('Error: ' + chrome.runtime.lastError.message);
    } else if (response && response.apiKey) {
      log('✅ Connected! Key: ' + response.apiKey.substring(0, 15) + '...');
    } else {
      log('❌ No API key found');
    }
  });
}

// Initialize when DOM loads
document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('save-btn').addEventListener('click', saveKey);
  document.getElementById('test-btn').addEventListener('click', testConnection);

  // Test connection on load
  setTimeout(testConnection, 500);
});