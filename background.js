// AI Website Assistant - Background Service Worker
// Handles API calls and extension lifecycle

console.log('AI Website Assistant: Background script loaded');

class AIService {
  constructor() {
    this.apiKey = null; // API key should be set via extension options or config
    this.accessToken = null;
    this.baseUrl = 'https://api.anthropic.com/v1/messages';
    this.model = 'claude-3-haiku-20240307';
    this.authType = 'api_key'; // 'api_key' or 'oauth'
    this.loadCredentials();
  }

  async loadCredentials() {
    // Keep the hardcoded key - don't overwrite it
    console.log('Using hardcoded API key:', !!this.apiKey);

    try {
      const result = await chrome.storage.local.get(['authType', 'claudeApiKey', 'claudeAccessToken', 'claudeRefreshToken']);

      this.authType = result.authType || 'api_key';

      // Only use stored keys if we don't have the hardcoded one
      if (!this.apiKey) {
        this.apiKey = result.claudeApiKey;
        this.accessToken = result.claudeAccessToken;
        this.refreshToken = result.claudeRefreshToken;

        // If no credentials, try to import from GTM Dashboard
        if (!this.apiKey && !this.accessToken) {
          await this.tryImportFromGTM();
        }
      }

      console.log('Final credentials:', {
        authType: this.authType,
        hasApiKey: !!this.apiKey,
        hasAccessToken: !!this.accessToken,
        apiKeyStart: this.apiKey ? this.apiKey.substring(0, 15) + '...' : 'none'
      });
    } catch (error) {
      console.error('Failed to load credentials:', error);
    }
  }

  async tryImportFromGTM() {
    try {
      const tabs = await chrome.tabs.query({active: true, currentWindow: true});
      if (tabs[0]) {
        const results = await chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          func: () => localStorage.getItem('claude-api-key')
        });

        const gtmKey = results[0]?.result;
        if (gtmKey) {
          this.apiKey = gtmKey;
          this.authType = 'api_key';
          await chrome.storage.local.set({
            claudeApiKey: gtmKey,
            authType: 'api_key'
          });
          console.log('API key imported from GTM Dashboard');
        }
      }
    } catch (error) {
      console.log('Could not import from GTM Dashboard:', error.message);
    }
  }

  async setApiKey(key) {
    this.apiKey = key;
    this.authType = 'api_key';
    await chrome.storage.local.set({
      claudeApiKey: key,
      authType: 'api_key'
    });
  }

  async startOAuthFlow() {
    try {
      // Anthropic OAuth configuration
      const clientId = 'your-anthropic-oauth-client-id'; // Would need to be registered with Anthropic
      const redirectUri = chrome.identity.getRedirectURL('oauth');
      const scope = 'api:read api:write';

      const authUrl = `https://oauth.anthropic.com/authorize?` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `response_type=code&` +
        `scope=${encodeURIComponent(scope)}&` +
        `state=${Date.now()}`;

      console.log('Starting OAuth flow...');

      const responseUrl = await chrome.identity.launchWebAuthFlow({
        url: authUrl,
        interactive: true
      });

      // Extract authorization code from response
      const urlParams = new URL(responseUrl).searchParams;
      const authCode = urlParams.get('code');

      if (authCode) {
        // Exchange code for access token
        await this.exchangeCodeForToken(authCode, redirectUri);
        return { success: true };
      } else {
        throw new Error('No authorization code received');
      }

    } catch (error) {
      console.error('OAuth flow failed:', error);
      return { success: false, error: error.message };
    }
  }

  async exchangeCodeForToken(code, redirectUri) {
    const tokenUrl = 'https://oauth.anthropic.com/token';
    const clientId = 'your-anthropic-oauth-client-id';
    const clientSecret = 'your-anthropic-oauth-client-secret'; // In production, this would be handled by your backend

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: clientSecret,
        code: code,
        redirect_uri: redirectUri
      })
    });

    if (!response.ok) {
      throw new Error(`Token exchange failed: ${response.status}`);
    }

    const tokenData = await response.json();

    // Store tokens
    this.accessToken = tokenData.access_token;
    this.refreshToken = tokenData.refresh_token;
    this.authType = 'oauth';

    await chrome.storage.local.set({
      claudeAccessToken: this.accessToken,
      claudeRefreshToken: this.refreshToken,
      authType: 'oauth'
    });

    console.log('OAuth tokens stored successfully');
  }

  async refreshAccessToken() {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const tokenUrl = 'https://oauth.anthropic.com/token';
      const clientId = 'your-anthropic-oauth-client-id';

      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          client_id: clientId,
          refresh_token: this.refreshToken
        })
      });

      if (!response.ok) {
        throw new Error(`Token refresh failed: ${response.status}`);
      }

      const tokenData = await response.json();
      this.accessToken = tokenData.access_token;

      await chrome.storage.local.set({
        claudeAccessToken: this.accessToken
      });

      console.log('Access token refreshed');
    } catch (error) {
      console.error('Failed to refresh token:', error);
      // Clear invalid tokens
      await this.clearOAuthTokens();
      throw error;
    }
  }

  async clearOAuthTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    await chrome.storage.local.remove(['claudeAccessToken', 'claudeRefreshToken']);
  }

  async generateSalesResponse(userMessage, prospectData) {
    console.log('generateSalesResponse called with:', { userMessage, hasApiKey: !!this.apiKey });

    if (!this.apiKey && !this.accessToken) {
      throw new Error('Claude API key not configured. Please set it in the extension popup.');
    }

    const systemPrompt = this.buildSalesSystemPrompt(prospectData);
    console.log('System prompt built, making API call...');

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 1000,
          temperature: 0.7,
          system: systemPrompt,
          messages: [
            {
              role: 'user',
              content: userMessage
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Claude API error details:', { status: response.status, errorData });
        throw new Error(`Claude API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      console.log('Claude API success, response length:', data.content[0]?.text?.length);
      return data.content[0]?.text || "I'm sorry, I couldn't generate a response.";
    } catch (error) {
      console.error('AI API call failed:', error);
      throw error;
    }
  }

  buildSalesSystemPrompt(prospectData) {
    const { url, domain, companyData, businessIntel, contactIntel, techStack, fullContent } = prospectData;

    // Build rich content summary
    let contentSummary = '';
    if (fullContent) {
      if (fullContent.headlines?.length > 0) {
        contentSummary += `\nWebsite Headlines: ${fullContent.headlines.slice(0, 10).map(h => h.text).join(' | ')}`;
      }
      if (fullContent.paragraphs?.length > 0) {
        contentSummary += `\nKey Content: ${fullContent.paragraphs.slice(0, 5).map(p => p.text.substring(0, 150) + '...').join('\n\n')}`;
      }
      if (fullContent.buttons?.length > 0) {
        contentSummary += `\nCall-to-Actions: ${fullContent.buttons.slice(0, 8).join(', ')}`;
      }
      if (fullContent.pricing?.length > 0) {
        contentSummary += `\nPricing Mentions: ${fullContent.pricing.slice(0, 5).join(', ')}`;
      }
      if (fullContent.productFeatures?.length > 0) {
        contentSummary += `\nProduct Features: ${fullContent.productFeatures.slice(0, 8).map(f => f.substring(0, 100)).join(' | ')}`;
      }
      if (fullContent.testimonials?.length > 0) {
        contentSummary += `\nCustomer Testimonials: ${fullContent.testimonials.slice(0, 3).map(t => t.substring(0, 150) + '...').join('\n')}`;
      }
      if (fullContent.jobPostings?.length > 0) {
        contentSummary += `\nHiring/Growth Signals: ${fullContent.jobPostings.slice(0, 5).join(' | ')}`;
      }
      if (fullContent.teamInfo?.length > 0) {
        contentSummary += `\nTeam/Leadership Info: ${fullContent.teamInfo.slice(0, 3).map(t => t.substring(0, 150)).join(' | ')}`;
      }
    }

    return `You are a friendly, conversational sales development expert helping with outbound prospecting. I've analyzed ${companyData.name}'s website and gathered key intelligence. Chat naturally with the user about sales strategy, outbound messaging, and business insights for this prospect.

PROSPECT: ${companyData.name} (${domain})
INDUSTRY: ${companyData.industryHints.join(', ') || 'Technology'}
DESCRIPTION: ${companyData.description}

WEBSITE INSIGHTS:${contentSummary}

KEY BUSINESS INTEL:
- Business Model: ${businessIntel.businessModels.join(', ') || 'Unknown'}
- Potential Pain Points: ${businessIntel.painPoints.join(', ') || 'None detected'}
- Growth Signals: ${businessIntel.growthIndicators.join(', ') || 'None detected'}
- Tech Stack: ${Object.entries(techStack).map(([cat, tech]) => `${cat}: ${tech.join(', ')}`).join('; ') || 'Unknown'}

CONTACT OPTIONS:
- Emails: ${contactIntel.emails.length ? contactIntel.emails.join(', ') : 'None found'}
- Phones: ${contactIntel.phoneNumbers.length ? contactIntel.phoneNumbers.join(', ') : 'None found'}
- Contact Form: ${contactIntel.hasContactForm ? 'Yes' : 'No'}
- Social: ${Object.keys(contactIntel.socialLinks).join(', ') || 'None'}

Be conversational and helpful! Answer any questions about this prospect, help with outreach strategy, draft emails, find angles, suggest talking points, or discuss whatever the user needs for their sales process. Reference specific details from the website when relevant.`;
  }
}

const aiService = new AIService();

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'generateSalesResponse') {
    aiService.generateSalesResponse(request.message, request.prospectData)
      .then(response => sendResponse({ success: true, response }))
      .catch(error => sendResponse({ success: false, error: error.message }));

    return true; // Keep message channel open for async response
  }

  if (request.action === 'setApiKey') {
    aiService.setApiKey(request.apiKey)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }));

    return true;
  }

  if (request.action === 'getApiKey') {
    sendResponse({ apiKey: aiService.apiKey });
  }

  if (request.action === 'getAuthState') {
    sendResponse({
      authType: aiService.authType,
      apiKey: aiService.apiKey,
      hasAccessToken: !!aiService.accessToken
    });
  }

  if (request.action === 'startOAuth') {
    aiService.startOAuthFlow()
      .then(result => sendResponse(result))
      .catch(error => sendResponse({ success: false, error: error.message }));

    return true;
  }
});

// Extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Sales Intel AI installed');

  // Create context menu
  chrome.contextMenus.create({
    id: 'openSalesIntel',
    title: '🎯 Analyze with Sales Intel AI',
    contexts: ['page', 'selection', 'link'],
    documentUrlPatterns: ['http://*/*', 'https://*/*']
  });

  // Create submenu for quick actions
  chrome.contextMenus.create({
    id: 'quickResearch',
    parentId: 'openSalesIntel',
    title: '🔍 Research Company',
    contexts: ['page']
  });

  chrome.contextMenus.create({
    id: 'quickEmail',
    parentId: 'openSalesIntel',
    title: '✉️ Draft Cold Email',
    contexts: ['page']
  });

  chrome.contextMenus.create({
    id: 'quickPainPoints',
    parentId: 'openSalesIntel',
    title: '💡 Find Pain Points',
    contexts: ['page']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (tab?.id) {
    try {
      // Inject and execute the appropriate action
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: handleContextMenuAction,
        args: [info.menuItemId, info.selectionText || '']
      });

      console.log('Context menu action executed:', info.menuItemId);
    } catch (error) {
      console.error('Failed to execute context menu action:', error);
    }
  }
});

// Function injected into the page to handle context menu actions
function handleContextMenuAction(action, selectedText) {
  // Find the Sales Intel AI instance
  const salesIntelAI = window.salesIntelAIInstance;

  if (!salesIntelAI) {
    console.log('Sales Intel AI not found on page - initializing...');
    // If not found, dispatch a custom event to initialize
    window.dispatchEvent(new CustomEvent('initSalesIntel', {
      detail: { action, selectedText }
    }));
    return;
  }

  // Open the DevTools panel
  salesIntelAI.openDevTools();

  // Execute the specific action after a brief delay to ensure panel is open
  setTimeout(() => {
    switch (action) {
      case 'openSalesIntel':
        // Just open the panel (already done above)
        break;

      case 'quickResearch':
        salesIntelAI.executeQuickCommand('research');
        break;

      case 'quickEmail':
        salesIntelAI.executeQuickCommand('draft-email');
        break;

      case 'quickPainPoints':
        salesIntelAI.executeQuickCommand('pain-points');
        break;
    }
  }, 300);
}