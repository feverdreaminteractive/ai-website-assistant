// AI Website Assistant - Popup Script
// Handles the extension popup interface

document.addEventListener('DOMContentLoaded', async () => {
  // Authentication elements
  const authOAuthRadio = document.getElementById('auth-oauth');
  const authApiKeyRadio = document.getElementById('auth-apikey');
  const oauthSection = document.getElementById('oauth-section');
  const apikeySection = document.getElementById('apikey-section');
  const oauthButton = document.getElementById('oauth-login');
  const oauthStatus = document.getElementById('oauth-status');

  // API key elements
  const apiKeyInput = document.getElementById('api-key');
  const saveButton = document.getElementById('save-key');
  const status = document.getElementById('status');

  // Initialize authentication method switching
  authOAuthRadio.addEventListener('change', () => {
    if (authOAuthRadio.checked) {
      oauthSection.classList.remove('hidden');
      apikeySection.classList.add('hidden');
    }
  });

  authApiKeyRadio.addEventListener('change', () => {
    if (authApiKeyRadio.checked) {
      oauthSection.classList.add('hidden');
      apikeySection.classList.remove('hidden');
    }
  });

  // Load existing authentication state
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getAuthState' });
    if (response.authType === 'oauth' && response.hasAccessToken) {
      authOAuthRadio.checked = true;
      oauthSection.classList.remove('hidden');
      apikeySection.classList.add('hidden');
      showOAuthStatus('✅ Connected to Claude', 'success');
    } else if (response.apiKey) {
      authApiKeyRadio.checked = true;
      oauthSection.classList.add('hidden');
      apikeySection.classList.remove('hidden');
      apiKeyInput.value = response.apiKey;
    }
  } catch (error) {
    console.error('Failed to load authentication state:', error);
  }

  // Handle OAuth login
  oauthButton.addEventListener('click', async () => {
    showOAuthStatus('🔐 Starting OAuth flow...', 'loading');
    oauthButton.disabled = true;

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'startOAuth'
      });

      if (response.success) {
        showOAuthStatus('✅ Connected to Claude successfully!', 'success');
        oauthButton.textContent = '✅ Connected';
      } else {
        showOAuthStatus('❌ OAuth failed: ' + (response.error || 'Unknown error'), 'error');
        oauthButton.disabled = false;
      }
    } catch (error) {
      showOAuthStatus('❌ Failed to start OAuth: ' + error.message, 'error');
      oauthButton.disabled = false;
    }
  });

  // Save API key
  saveButton.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      showStatus('Please enter an API key', 'error');
      return;
    }

    if (!apiKey.startsWith('sk-ant-')) {
      showStatus('Invalid API key format. Claude keys start with "sk-ant-"', 'error');
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'setApiKey',
        apiKey: apiKey
      });

      if (response.success) {
        showStatus('API key saved successfully!', 'success');
      } else {
        showStatus('Failed to save API key: ' + response.error, 'error');
      }
    } catch (error) {
      showStatus('Failed to save API key: ' + error.message, 'error');
    }
  });

  // Handle Enter key in input
  apiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      saveButton.click();
    }
  });

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `status ${type}`;
    status.style.display = 'block';

    // Auto-hide after 3 seconds
    setTimeout(() => {
      status.style.display = 'none';
    }, 3000);
  }

  function showOAuthStatus(message, type) {
    oauthStatus.textContent = message;
    oauthStatus.className = `oauth-status ${type}`;
    oauthStatus.classList.remove('hidden');

    // Auto-hide success/error after 5 seconds (but not loading)
    if (type !== 'loading') {
      setTimeout(() => {
        oauthStatus.classList.add('hidden');
      }, 5000);
    }
  }
});