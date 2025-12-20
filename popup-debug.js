function log(msg) {
  document.getElementById('log').innerHTML += msg + '<br>';
}

function saveKey() {
  const key = document.getElementById('api-key').value.trim();
  log('Attempting to save: ' + key.substring(0, 10) + '...');

  if (!key.startsWith('sk-ant-')) {
    log('ERROR: Invalid key format');
    return;
  }

  try {
    chrome.runtime.sendMessage({
      action: 'setApiKey',
      apiKey: key
    }, function(response) {
      log('Response: ' + JSON.stringify(response));
      if (chrome.runtime.lastError) {
        log('Chrome error: ' + chrome.runtime.lastError.message);
      }
    });
  } catch (e) {
    log('Exception: ' + e.message);
  }
}

function testKey() {
  log('Testing current key...');
  chrome.runtime.sendMessage({ action: 'getApiKey' }, function(response) {
    log('Current key: ' + JSON.stringify(response));
    if (chrome.runtime.lastError) {
      log('Chrome error: ' + chrome.runtime.lastError.message);
    }
  });
}

// Initialize when DOM loads
document.addEventListener('DOMContentLoaded', function() {
  // Auto-test on load
  setTimeout(testKey, 1000);
});