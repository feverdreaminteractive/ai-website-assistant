// Multi-LLM Provider System for Sales Intel AI

class AIProviderManager {
  constructor() {
    this.providers = {
      claude: {
        name: 'Claude (Anthropic)',
        icon: '🤖',
        authType: 'api_key',
        baseUrl: 'https://api.anthropic.com/v1/messages',
        model: 'claude-3-haiku-20240307',
        description: 'Best for sales research and email generation',
        pricing: '$0.25 per 1M tokens',
        strengths: ['Sales copy', 'Research analysis', 'Professional tone']
      },
      openai: {
        name: 'ChatGPT (OpenAI)',
        icon: '💬',
        authType: 'api_key',
        baseUrl: 'https://api.openai.com/v1/chat/completions',
        model: 'gpt-3.5-turbo',
        description: 'Great for creative outbound messages',
        pricing: '$0.50 per 1M tokens',
        strengths: ['Creative writing', 'Conversational tone', 'Fast responses']
      },
      gemini: {
        name: 'Gemini (Google)',
        icon: '✨',
        authType: 'api_key',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
        model: 'gemini-pro',
        description: 'Excellent for data analysis and insights',
        pricing: '$0.25 per 1M tokens',
        strengths: ['Data analysis', 'Technical research', 'Competitive intel']
      },
      perplexity: {
        name: 'Perplexity Pro',
        icon: '🔍',
        authType: 'api_key',
        baseUrl: 'https://api.perplexity.ai/chat/completions',
        model: 'pplx-7b-online',
        description: 'Real-time web search and company research',
        pricing: '$1.00 per 1M tokens',
        strengths: ['Live web data', 'Company research', 'Recent news']
      }
    };

    this.currentProvider = null;
    this.loadCurrentProvider();
  }

  async loadCurrentProvider() {
    try {
      const result = await chrome.storage.local.get(['currentAIProvider']);
      this.currentProvider = result.currentAIProvider || 'claude';
    } catch (error) {
      console.error('Failed to load current provider:', error);
      this.currentProvider = 'claude';
    }
  }

  async setCurrentProvider(providerId) {
    this.currentProvider = providerId;
    await chrome.storage.local.set({ currentAIProvider: providerId });
  }

  getProviderConfig(providerId = null) {
    const id = providerId || this.currentProvider;
    return this.providers[id];
  }

  getAllProviders() {
    return Object.entries(this.providers).map(([id, config]) => ({
      id,
      ...config
    }));
  }

  async getProviderCredentials(providerId) {
    try {
      const result = await chrome.storage.local.get([`${providerId}_credentials`]);
      return result[`${providerId}_credentials`] || null;
    } catch (error) {
      console.error('Failed to load credentials:', error);
      return null;
    }
  }

  async setProviderCredentials(providerId, credentials) {
    await chrome.storage.local.set({ [`${providerId}_credentials`]: credentials });
  }

  async generateSalesResponse(message, prospectData, providerId = null) {
    const provider = this.getProviderConfig(providerId);
    const credentials = await this.getProviderCredentials(providerId || this.currentProvider);

    if (!credentials || !credentials.apiKey) {
      throw new Error(`${provider.name} credentials not configured`);
    }

    const systemPrompt = this.buildSalesSystemPrompt(prospectData, provider);

    switch (providerId || this.currentProvider) {
      case 'claude':
        return this.callClaude(message, systemPrompt, credentials, provider);
      case 'openai':
        return this.callOpenAI(message, systemPrompt, credentials, provider);
      case 'gemini':
        return this.callGemini(message, systemPrompt, credentials, provider);
      case 'perplexity':
        return this.callPerplexity(message, systemPrompt, credentials, provider);
      default:
        throw new Error('Unsupported AI provider');
    }
  }

  async callClaude(message, systemPrompt, credentials, provider) {
    const response = await fetch(provider.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': credentials.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: provider.model,
        max_tokens: 1000,
        temperature: 0.7,
        system: systemPrompt,
        messages: [{ role: 'user', content: message }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Claude API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.content[0]?.text || "I'm sorry, I couldn't generate a response.";
  }

  async callOpenAI(message, systemPrompt, credentials, provider) {
    const response = await fetch(provider.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${credentials.apiKey}`
      },
      body: JSON.stringify({
        model: provider.model,
        max_tokens: 1000,
        temperature: 0.7,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
  }

  async callGemini(message, systemPrompt, credentials, provider) {
    const response = await fetch(`${provider.baseUrl}?key=${credentials.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\nUser: ${message}`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Gemini API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.candidates[0]?.content?.parts[0]?.text || "I'm sorry, I couldn't generate a response.";
  }

  async callPerplexity(message, systemPrompt, credentials, provider) {
    const response = await fetch(provider.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${credentials.apiKey}`
      },
      body: JSON.stringify({
        model: provider.model,
        max_tokens: 1000,
        temperature: 0.7,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Perplexity API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
  }

  buildSalesSystemPrompt(prospectData, provider) {
    const { domain, companyData, businessIntel, contactIntel, techStack } = prospectData;

    const basePrompt = `You are a Sales Intelligence AI assistant using ${provider.name}. You specialize in prospect research and outbound sales content generation.

**PROSPECT COMPANY PROFILE:**
- **Company:** ${companyData.name}
- **Domain:** ${domain}
- **Industry:** ${companyData.industryHints.join(', ') || 'Technology'}
- **Business Model:** ${businessIntel.businessModels.join(', ') || 'Unknown'}
- **Company Size:** ${companyData.sizeHints.join(', ') || 'Unknown'}
- **Description:** ${companyData.description}

**BUSINESS INTELLIGENCE:**
- **Pain Points Detected:** ${businessIntel.painPoints.join(', ') || 'None detected'}
- **Growth Indicators:** ${businessIntel.growthIndicators.join(', ') || 'None detected'}
- **Key Initiatives:** ${businessIntel.keyInitiatives.join(', ') || 'None detected'}

**CONTACT INTELLIGENCE:**
- **Emails Found:** ${contactIntel.emails.join(', ') || 'None found'}
- **Phone Numbers:** ${contactIntel.phoneNumbers.join(', ') || 'None found'}
- **Social Media:** ${Object.keys(contactIntel.socialLinks).join(', ') || 'None found'}
- **Contact Form:** ${contactIntel.hasContactForm ? 'Available' : 'Not found'}

**TECHNOLOGY STACK:**
${Object.entries(techStack).map(([category, tech]) => `- **${category}:** ${tech.join(', ')}`).join('\n') || '- No tech stack detected'}`;

    // Add provider-specific strengths
    const providerGuidelines = {
      claude: `
**CLAUDE STRENGTHS - Focus on:**
- Professional, consultative sales copy
- Detailed prospect research and analysis
- Well-structured email templates
- Strategic sales insights`,

      openai: `
**CHATGPT STRENGTHS - Focus on:**
- Creative and engaging messaging
- Conversational, friendly tone
- Innovative outreach approaches
- Storytelling in sales content`,

      gemini: `
**GEMINI STRENGTHS - Focus on:**
- Data-driven insights and analysis
- Technical prospect evaluation
- Competitive intelligence
- Logical sales argumentation`,

      perplexity: `
**PERPLEXITY STRENGTHS - Focus on:**
- Real-time company research
- Current news and market trends
- Live competitive analysis
- Recent funding/growth information`
    };

    return basePrompt + (providerGuidelines[provider.name.toLowerCase().split(' ')[0]] || '') + `

**SALES RESPONSE GUIDELINES:**
- Reference specific company data from the profile above
- Use ${provider.name}'s strengths effectively
- Maintain professional yet personalized tone
- Provide actionable sales insights and recommendations

Answer the sales question using the prospect intelligence and your AI capabilities.`;
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AIProviderManager;
} else if (typeof window !== 'undefined') {
  window.AIProviderManager = AIProviderManager;
}