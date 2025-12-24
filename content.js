// AI Website Assistant - Content Script
// Injects a floating AI chat widget into any website

console.log('Sales Intel AI: Content script loaded');

class SalesIntelAI {
  constructor() {
    this.chatVisible = false;
    this.messages = [];
    this.prospectData = null;
    this.companyData = null;
    this.currentProvider = 'claude';
    this.init();
  }

  init() {
    this.extractProspectIntelligence();
    this.createSalesWidget();
    this.setupEventListeners();
  }

  extractProspectIntelligence() {
    const url = window.location.href;
    const domain = window.location.hostname;
    const title = document.title;
    const description = document.querySelector('meta[name="description"]')?.content || '';

    // Extract comprehensive website content
    const fullContent = this.extractFullWebsiteContent();

    // Extract company information
    const companyData = this.extractCompanyInfo(domain, title, description);

    // Extract business intelligence
    const businessIntel = this.extractBusinessIntelligence();

    // Extract contact opportunities
    const contactIntel = this.extractContactIntelligence();

    // Extract technology stack hints
    const techStack = this.extractTechStack();

    this.prospectData = {
      url,
      domain,
      title,
      description,
      fullContent,
      companyData,
      businessIntel,
      contactIntel,
      techStack,
      extractedAt: new Date().toISOString()
    };

    console.log('Prospect intelligence extracted:', this.prospectData);
  }

  extractFullWebsiteContent() {
    // Extract all meaningful text content from the website
    const content = {
      headlines: [],
      paragraphs: [],
      listItems: [],
      buttons: [],
      links: [],
      formLabels: [],
      pricing: [],
      testimonials: [],
      teamInfo: [],
      jobPostings: [],
      pressReleases: [],
      blogTitles: [],
      productFeatures: [],
      metaInfo: {}
    };

    // Headlines (h1-h6)
    document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length < 200) {
        content.headlines.push({
          level: el.tagName.toLowerCase(),
          text: text,
          context: el.closest('section, article, div[class*="hero"], div[class*="banner"]')?.className || ''
        });
      }
    });

    // Paragraphs and content sections
    document.querySelectorAll('p, .description, .summary, .overview, [class*="content"]').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length > 20 && text.length < 500) {
        content.paragraphs.push({
          text: text,
          context: el.className || el.closest('section, article')?.className || ''
        });
      }
    });

    // List items (features, benefits, etc.)
    document.querySelectorAll('li, .feature, .benefit, .service').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length > 10 && text.length < 200) {
        content.listItems.push(text);
      }
    });

    // Buttons and CTAs
    document.querySelectorAll('button, .btn, .cta, a[class*="button"]').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length < 100) {
        content.buttons.push(text);
      }
    });

    // Important links
    document.querySelectorAll('a').forEach(el => {
      const text = el.innerText.trim();
      const href = el.href;
      if (text && text.length < 100 && href && (
        href.includes('about') || href.includes('team') || href.includes('careers') ||
        href.includes('contact') || href.includes('pricing') || href.includes('product')
      )) {
        content.links.push({ text, href });
      }
    });

    // Form labels (insights into what data they collect)
    document.querySelectorAll('label, .form-label, input[placeholder]').forEach(el => {
      const text = (el.innerText || el.placeholder || '').trim();
      if (text && text.length < 100) {
        content.formLabels.push(text);
      }
    });

    // Pricing information
    document.querySelectorAll('.price, .pricing, [class*="cost"], [class*="plan"]').forEach(el => {
      const text = el.innerText.trim();
      if (text && (text.includes('$') || text.includes('€') || text.includes('£') || text.includes('free'))) {
        content.pricing.push(text);
      }
    });

    // Testimonials and reviews
    document.querySelectorAll('.testimonial, .review, .quote, .customer-story').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length < 300) {
        content.testimonials.push(text);
      }
    });

    // Team information
    document.querySelectorAll('.team, .about, .founder, .leadership').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length < 500) {
        content.teamInfo.push(text);
      }
    });

    // Job postings
    document.querySelectorAll('.job, .career, .hiring, .position').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length < 300) {
        content.jobPostings.push(text);
      }
    });

    // Product features
    document.querySelectorAll('.feature, .capability, .solution, .product').forEach(el => {
      const text = el.innerText.trim();
      if (text && text.length > 20 && text.length < 300) {
        content.productFeatures.push(text);
      }
    });

    // Meta information
    content.metaInfo = {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content || '',
      keywords: document.querySelector('meta[name="keywords"]')?.content || '',
      ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
      ogDescription: document.querySelector('meta[property="og:description"]')?.content || '',
      linkedInData: document.querySelector('meta[property="linkedin:owner"]')?.content || '',
      twitterHandle: document.querySelector('meta[name="twitter:site"]')?.content || ''
    };

    // Clean up empty arrays
    Object.keys(content).forEach(key => {
      if (Array.isArray(content[key]) && content[key].length === 0) {
        delete content[key];
      }
    });

    return content;
  }

  extractCompanyInfo(domain, title, description) {
    // Extract company name from domain or title
    const companyName = this.extractCompanyName(domain, title);

    // Look for company size indicators
    const sizeIndicators = document.body.innerText.toLowerCase();
    const companySizeHints = this.extractCompanySizeHints(sizeIndicators);

    // Industry indicators from content
    const industryHints = this.extractIndustryHints(sizeIndicators, description);

    return {
      name: companyName,
      domain,
      sizeHints: companySizeHints,
      industryHints,
      description: description.slice(0, 500)
    };
  }

  extractCompanyName(domain, title) {
    // Remove common TLDs and subdomains to get company name
    let name = domain.replace(/^www\./, '').split('.')[0];

    // Check if title has a more complete company name
    const titleParts = title.split(/[-|–—]/);
    if (titleParts.length > 1) {
      const possibleCompanyName = titleParts[titleParts.length - 1].trim();
      if (possibleCompanyName.length > name.length && possibleCompanyName.length < 50) {
        name = possibleCompanyName;
      }
    }

    // Capitalize first letter
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  extractBusinessIntelligence() {
    const content = document.body.innerText.toLowerCase();

    // Look for business model indicators
    const businessModels = {
      'saas': content.includes('software as a service') || content.includes('saas') || content.includes('subscription'),
      'ecommerce': content.includes('shop') || content.includes('buy now') || content.includes('add to cart'),
      'marketplace': content.includes('marketplace') || content.includes('sellers') || content.includes('vendors'),
      'consulting': content.includes('consulting') || content.includes('advisory') || content.includes('professional services'),
      'manufacturing': content.includes('manufacturing') || content.includes('production') || content.includes('factory'),
      'healthcare': content.includes('healthcare') || content.includes('medical') || content.includes('patient'),
      'fintech': content.includes('financial') || content.includes('banking') || content.includes('payments')
    };

    // Extract pain points and challenges mentioned
    const painPoints = this.extractPainPoints(content);

    // Look for growth indicators
    const growthIndicators = this.extractGrowthIndicators(content);

    return {
      businessModels: Object.entries(businessModels).filter(([key, value]) => value).map(([key]) => key),
      painPoints,
      growthIndicators,
      keyInitiatives: this.extractKeyInitiatives(content)
    };
  }

  extractPainPoints(content) {
    const painPointKeywords = [
      'challenge', 'problem', 'difficult', 'struggle', 'bottleneck', 'inefficient',
      'costly', 'time-consuming', 'manual', 'outdated', 'complex', 'scaling'
    ];

    return painPointKeywords.filter(keyword => content.includes(keyword));
  }

  extractGrowthIndicators(content) {
    const growthKeywords = [
      'growing', 'expanding', 'scaling', 'hiring', 'new markets', 'launch',
      'international', 'funding', 'investment', 'series', 'acquisition'
    ];

    return growthKeywords.filter(keyword => content.includes(keyword));
  }

  extractKeyInitiatives(content) {
    const initiativeKeywords = [
      'digital transformation', 'automation', 'ai', 'machine learning',
      'cloud migration', 'modernization', 'optimization', 'efficiency'
    ];

    return initiativeKeywords.filter(keyword => content.includes(keyword));
  }

  extractContactIntelligence() {
    // Look for contact information
    const emails = this.extractEmails();
    const phoneNumbers = this.extractPhoneNumbers();
    const socialLinks = this.extractSocialLinks();
    const teamInfo = this.extractTeamInfo();

    return {
      emails,
      phoneNumbers,
      socialLinks,
      teamInfo,
      hasContactForm: !!document.querySelector('form[action*="contact"], form[id*="contact"], form[class*="contact"]')
    };
  }

  extractEmails() {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const content = document.body.innerText;
    const emails = content.match(emailRegex) || [];

    // Filter out common non-business emails
    return emails.filter(email =>
      !email.includes('example.com') &&
      !email.includes('noreply') &&
      !email.includes('donotreply')
    ).slice(0, 5);
  }

  extractPhoneNumbers() {
    const phoneRegex = /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
    const content = document.body.innerText;
    return (content.match(phoneRegex) || []).slice(0, 3);
  }

  extractSocialLinks() {
    const socialPlatforms = ['linkedin', 'twitter', 'facebook', 'instagram', 'youtube'];
    const links = Array.from(document.querySelectorAll('a[href]'));

    return socialPlatforms.reduce((acc, platform) => {
      const platformLinks = links
        .map(link => link.href)
        .filter(href => href.includes(platform))
        .slice(0, 2);

      if (platformLinks.length > 0) {
        acc[platform] = platformLinks;
      }
      return acc;
    }, {});
  }

  extractTeamInfo() {
    // Look for team/about pages or employee mentions
    const teamKeywords = ['team', 'about', 'leadership', 'founders', 'employees'];
    const links = Array.from(document.querySelectorAll('a[href]'));

    const teamLinks = links.filter(link => {
      const text = link.innerText.toLowerCase();
      const href = link.href.toLowerCase();
      return teamKeywords.some(keyword => text.includes(keyword) || href.includes(keyword));
    }).map(link => ({
      text: link.innerText.trim(),
      url: link.href
    })).slice(0, 3);

    return { teamLinks };
  }

  extractCompanySizeHints(content) {
    const sizeHints = [];

    if (content.includes('startup') || content.includes('founded in 202') || content.includes('early stage')) {
      sizeHints.push('startup');
    }
    if (content.includes('enterprise') || content.includes('fortune') || content.includes('global')) {
      sizeHints.push('enterprise');
    }
    if (content.includes('scale') || content.includes('growing team') || content.includes('hiring')) {
      sizeHints.push('scaling');
    }

    return sizeHints;
  }

  extractIndustryHints(content, description) {
    const industries = {
      'technology': ['software', 'tech', 'ai', 'saas', 'app', 'platform'],
      'healthcare': ['health', 'medical', 'patient', 'clinical', 'healthcare'],
      'finance': ['financial', 'fintech', 'banking', 'investment', 'payment'],
      'retail': ['retail', 'ecommerce', 'shopping', 'consumer', 'brand'],
      'manufacturing': ['manufacturing', 'industrial', 'production', 'supply'],
      'education': ['education', 'learning', 'university', 'school', 'training'],
      'real estate': ['real estate', 'property', 'housing', 'construction']
    };

    const fullContent = (content + ' ' + description).toLowerCase();

    return Object.entries(industries)
      .filter(([industry, keywords]) =>
        keywords.some(keyword => fullContent.includes(keyword))
      )
      .map(([industry]) => industry);
  }

  extractTechStack() {
    // Look for technology mentions in the source and content
    const techKeywords = {
      'frontend': ['react', 'vue', 'angular', 'javascript', 'typescript'],
      'backend': ['node', 'python', 'java', 'ruby', 'php', 'golang'],
      'cloud': ['aws', 'azure', 'gcp', 'google cloud', 'cloud'],
      'databases': ['mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch'],
      'tools': ['docker', 'kubernetes', 'jenkins', 'github', 'gitlab']
    };

    const pageSource = document.documentElement.outerHTML.toLowerCase();
    const content = document.body.innerText.toLowerCase();
    const fullText = pageSource + ' ' + content;

    const detectedTech = {};

    Object.entries(techKeywords).forEach(([category, keywords]) => {
      const found = keywords.filter(keyword => fullText.includes(keyword));
      if (found.length > 0) {
        detectedTech[category] = found;
      }
    });

    return detectedTech;
  }

  createSalesWidget() {
    // Create the floating trigger button (like DevTools inspector icon)
    this.triggerButton = document.createElement('div');
    this.triggerButton.id = 'sales-intel-trigger';
    this.triggerButton.innerHTML = `
      <div class="devtools-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 19c-5 0-8-3-8-8s3-8 8-8 8 3 8 8"/>
          <path d="M17 14l3 3-3 3"/>
          <path d="M15 11l-4-4 4-4"/>
        </svg>
      </div>
      <div class="devtools-tooltip">Sales Intel DevTools</div>
    `;

    // Smart positioning to avoid conflicts with other chat widgets
    this.adjustPositionForConflicts();

    // Inject Flowbite CSS if not already present
    if (!document.querySelector('#flowbite-css')) {
      const flowbiteCSS = document.createElement('link');
      flowbiteCSS.id = 'flowbite-css';
      flowbiteCSS.rel = 'stylesheet';
      flowbiteCSS.href = 'https://cdn.jsdelivr.net/npm/flowbite@2.2.1/dist/flowbite.min.css';
      document.head.appendChild(flowbiteCSS);
    }

    // Create the chat panel with Flowbite styling
    this.devtoolsPanel = document.createElement('div');
    this.devtoolsPanel.id = 'sales-intel-devtools';
    this.devtoolsPanel.innerHTML = `
      <!-- Flowbite Chat Header - Light Mode -->
      <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-white rounded-t-2xl">
        <div class="flex items-center space-x-3">
          <div class="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
          </div>
          <div>
            <h3 class="font-semibold text-gray-800">Sales Intel AI</h3>
            <p class="text-sm text-gray-500">${this.prospectData.companyData.name} • ${this.prospectData.domain}</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <select id="ai-provider-dropdown" class="text-sm bg-gray-50 border border-gray-300 text-gray-700 rounded-lg focus:ring-blue-500 focus:border-blue-500 p-1.5">
            <option value="claude" selected>🤖 Claude</option>
            <option value="openai">💬 ChatGPT</option>
            <option value="gemini">✨ Gemini</option>
            <option value="perplexity">🔍 Perplexity</option>
          </select>
          <button class="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors devtools-close" title="Close Chat">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>

      <!-- Flowbite Chat Content -->
      <div class="flex flex-col h-full bg-white">
          <!-- Flowbite Chat Messages Area -->
          <div class="flex-1 p-4 overflow-y-auto min-h-0" id="console-messages">
            <!-- Welcome Message with Flowbite light styling -->
            <div class="console-welcome">
              <div class="flex items-start space-x-3 p-4 mb-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                <div class="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-white">
                  🎯
                </div>
                <div class="flex-1">
                  <h3 class="text-lg font-semibold text-gray-800 mb-2">Welcome to Sales Intel AI</h3>
                  <p class="text-gray-600">I've analyzed <strong class="text-blue-600">${this.prospectData.companyData.name}</strong> and extracted key sales insights. How can I help you today?</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Flowbite Input Area -->
          <div class="border-t border-gray-200 bg-white p-4 rounded-b-2xl flex-shrink-0 sticky bottom-0 z-10">
            <!-- Quick Action Buttons -->
            <div class="flex flex-wrap gap-2 mb-4">
              <button class="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-900 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:text-blue-700 transition-colors quick-cmd" data-cmd="research">
                <span class="mr-2">🔍</span>
                Research Company
              </button>
              <button class="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-900 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:text-blue-700 transition-colors quick-cmd" data-cmd="pain-points">
                <span class="mr-2">💡</span>
                Find Pain Points
              </button>
              <button class="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-900 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:text-blue-700 transition-colors quick-cmd" data-cmd="draft-email">
                <span class="mr-2">✉️</span>
                Draft Email
              </button>
              <button class="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-900 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:text-blue-700 transition-colors quick-cmd" data-cmd="contacts">
                <span class="mr-2">👥</span>
                Find Contacts
              </button>
            </div>

            <!-- Chat Input -->
            <div class="flex items-center space-x-3">
              <input
                type="text"
                id="console-input"
                placeholder="Ask me anything about this company..."
                class="flex-1 p-3 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              />
              <button
                id="console-submit"
                class="inline-flex items-center justify-center w-10 h-10 text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors console-submit">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Intel Tab -->
        <div class="devtools-panel" data-panel="elements">
          <div class="elements-tree" id="elements-tree">
            ${this.generateIntelTree()}
          </div>
        </div>

        <!-- Outbound Tab -->
        <div class="devtools-panel" data-panel="network">
          <div class="network-content">
            <div class="network-header">
              <h3>Generated Content</h3>
              <div class="network-filters">
                <button class="filter-btn active" data-filter="all">All</button>
                <button class="filter-btn" data-filter="email">Email</button>
                <button class="filter-btn" data-filter="linkedin">LinkedIn</button>
                <button class="filter-btn" data-filter="call">Call Scripts</button>
              </div>
            </div>
            <div class="network-requests" id="network-requests">
              <div class="empty-state">
                <span>No content generated yet. Ask AI to create emails, messages, or talking points.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Add to page
    document.body.appendChild(this.triggerButton);
    document.body.appendChild(this.devtoolsPanel);
  }

  generateIntelTree() {
    const { companyData, businessIntel, contactIntel, techStack } = this.prospectData;

    return `
      <div class="element-node">
        <div class="element-header" data-toggle="company">
          <span class="element-toggle">▶</span>
          <span class="element-tag">&lt;company&gt;</span>
          <span class="element-attribute">name="${companyData.name}"</span>
        </div>
        <div class="element-children" data-parent="company">
          <div class="element-property">
            <span class="property-name">domain:</span>
            <span class="property-value">"${this.prospectData.domain}"</span>
          </div>
          <div class="element-property">
            <span class="property-name">industry:</span>
            <span class="property-value">[${companyData.industryHints.map(i => `"${i}"`).join(', ')}]</span>
          </div>
          <div class="element-property">
            <span class="property-name">businessModel:</span>
            <span class="property-value">[${businessIntel.businessModels.map(b => `"${b}"`).join(', ')}]</span>
          </div>
          <div class="element-property">
            <span class="property-name">size:</span>
            <span class="property-value">[${companyData.sizeHints.map(s => `"${s}"`).join(', ')}]</span>
          </div>
        </div>
      </div>

      <div class="element-node">
        <div class="element-header" data-toggle="business-intel">
          <span class="element-toggle">▶</span>
          <span class="element-tag">&lt;businessIntel&gt;</span>
        </div>
        <div class="element-children" data-parent="business-intel">
          <div class="element-property">
            <span class="property-name">painPoints:</span>
            <span class="property-value">[${businessIntel.painPoints.map(p => `"${p}"`).join(', ')}]</span>
          </div>
          <div class="element-property">
            <span class="property-name">growthSignals:</span>
            <span class="property-value">[${businessIntel.growthIndicators.map(g => `"${g}"`).join(', ')}]</span>
          </div>
          <div class="element-property">
            <span class="property-name">initiatives:</span>
            <span class="property-value">[${businessIntel.keyInitiatives.map(k => `"${k}"`).join(', ')}]</span>
          </div>
        </div>
      </div>

      <div class="element-node">
        <div class="element-header" data-toggle="contacts">
          <span class="element-toggle">▶</span>
          <span class="element-tag">&lt;contactIntel&gt;</span>
        </div>
        <div class="element-children" data-parent="contacts">
          <div class="element-property">
            <span class="property-name">emails:</span>
            <span class="property-value">[${contactIntel.emails.map(e => `"${e}"`).join(', ')}]</span>
          </div>
          <div class="element-property">
            <span class="property-name">phones:</span>
            <span class="property-value">[${contactIntel.phoneNumbers.map(p => `"${p}"`).join(', ')}]</span>
          </div>
          <div class="element-property">
            <span class="property-name">socialMedia:</span>
            <span class="property-value">{${Object.entries(contactIntel.socialLinks).map(([platform, links]) => `${platform}: [${links.map(l => `"${l}"`).join(', ')}]`).join(', ')}}</span>
          </div>
          <div class="element-property">
            <span class="property-name">hasContactForm:</span>
            <span class="property-value">${contactIntel.hasContactForm}</span>
          </div>
        </div>
      </div>

      <div class="element-node">
        <div class="element-header" data-toggle="tech">
          <span class="element-toggle">▶</span>
          <span class="element-tag">&lt;techStack&gt;</span>
        </div>
        <div class="element-children" data-parent="tech">
          ${Object.entries(techStack).map(([category, technologies]) => `
            <div class="element-property">
              <span class="property-name">${category}:</span>
              <span class="property-value">[${technologies.map(t => `"${t}"`).join(', ')}]</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  setupEventListeners() {
    // Trigger button - open DevTools
    this.triggerButton.addEventListener('click', () => this.openDevTools());

    // Close DevTools
    const closeBtn = this.devtoolsPanel.querySelector('.devtools-close');
    closeBtn.addEventListener('click', () => this.closeDevTools());

    // Tab switching
    const tabs = this.devtoolsPanel.querySelectorAll('.devtools-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
    });

    // Console input
    const consoleSubmit = this.devtoolsPanel.querySelector('#console-submit');
    const consoleInput = this.devtoolsPanel.querySelector('#console-input');

    consoleSubmit.addEventListener('click', () => this.sendConsoleMessage());
    consoleInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.sendConsoleMessage();
    });

    // Quick commands
    const quickCmds = this.devtoolsPanel.querySelectorAll('.quick-cmd');
    quickCmds.forEach(btn => {
      btn.addEventListener('click', () => {
        const cmd = btn.dataset.cmd;
        this.executeQuickCommand(cmd);
      });
    });

    // Provider selector
    const providerDropdown = this.devtoolsPanel.querySelector('#ai-provider-dropdown');
    providerDropdown.addEventListener('change', (e) => {
      this.selectProvider(e.target.value);
    });

    // Elements tree toggles
    this.devtoolsPanel.addEventListener('click', (e) => {
      if (e.target.classList.contains('element-toggle') || e.target.closest('.element-header')) {
        this.toggleElementNode(e);
      }
    });

    // Prevent DevTools from interfering with page
    this.devtoolsPanel.addEventListener('click', (e) => e.stopPropagation());
  }

  openDevTools() {
    this.devtoolsPanel.classList.add('active');
    this.triggerButton.classList.add('hidden');

    // Focus console input
    setTimeout(() => {
      const input = this.devtoolsPanel.querySelector('#console-input');
      if (input) input.focus();
    }, 300);
  }

  closeDevTools() {
    this.devtoolsPanel.classList.remove('active');
    this.triggerButton.classList.remove('hidden');
  }

  switchTab(tabName) {
    // Update tab buttons
    const tabs = this.devtoolsPanel.querySelectorAll('.devtools-tab');
    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    // Update panels
    const panels = this.devtoolsPanel.querySelectorAll('.devtools-panel');
    panels.forEach(panel => {
      panel.classList.toggle('active', panel.dataset.panel === tabName);
    });
  }

  executeQuickCommand(cmd) {
    const commands = {
      'research': 'Research this company and provide key insights',
      'pain-points': 'What are the main pain points for this company?',
      'draft-email': 'Draft a personalized cold email for this prospect',
      'contacts': 'Find contact information and suggest outreach approach'
    };

    const message = commands[cmd];
    if (message) {
      this.sendConsoleMessage(message);
    }
  }

  selectProvider(providerId) {
    this.currentProvider = providerId;
    this.addConsoleLog('info', `Switched to ${this.getProviderInfo(providerId).name} AI`);
  }

  toggleElementNode(event) {
    const header = event.target.closest('.element-header');
    if (!header) return;

    const toggle = header.querySelector('.element-toggle');
    const toggleId = header.dataset.toggle;
    const children = this.devtoolsPanel.querySelector(`[data-parent="${toggleId}"]`);

    if (children) {
      const isExpanded = children.style.display !== 'none';
      children.style.display = isExpanded ? 'none' : 'block';
      toggle.textContent = isExpanded ? '▶' : '▼';
    }
  }

  openDrawer() {
    this.drawerOverlay.classList.add('active');
    this.drawer.classList.add('open');
    this.triggerButton.classList.add('hidden');

    // Focus input
    setTimeout(() => {
      const input = this.drawer.querySelector('#message-input');
      if (input) input.focus();
    }, 300);
  }

  closeDrawer() {
    this.drawerOverlay.classList.remove('active');
    this.drawer.classList.remove('open');
    this.triggerButton.classList.remove('hidden');
  }

  handleQuickAction(action) {
    const actionMessages = {
      'research': 'Research this company and give me key insights',
      'pain-points': 'What are their potential pain points?',
      'draft-email': 'Draft a cold email for this prospect',
      'contacts': 'Find contact information and suggest outreach methods'
    };

    const message = actionMessages[action];
    if (message) {
      this.sendMessage(message);
    }
  }

  toggleProviderDropdown() {
    const dropdown = this.drawer.querySelector('.provider-dropdown');
    dropdown.classList.toggle('active');
  }

  selectProvider(providerId) {
    const providerBtn = this.drawer.querySelector('.provider-btn');
    const dropdown = this.drawer.querySelector('.provider-dropdown');

    // Update button
    const providerInfo = this.getProviderInfo(providerId);
    providerBtn.innerHTML = `
      <span class="provider-icon">${providerInfo.icon}</span>
      <span class="provider-name">${providerInfo.name}</span>
    `;
    providerBtn.dataset.provider = providerId;

    // Close dropdown
    dropdown.classList.remove('active');

    // Add a message about switching providers
    this.addMessage('system', `Switched to ${providerInfo.name} AI`);
  }

  getProviderInfo(providerId) {
    const providers = {
      'claude': { name: 'Claude', icon: '🤖' },
      'openai': { name: 'ChatGPT', icon: '💬' },
      'gemini': { name: 'Gemini', icon: '✨' },
      'perplexity': { name: 'Perplexity', icon: '🔍' }
    };
    return providers[providerId] || providers['claude'];
  }

  toggleIntelSidebar() {
    const sidebar = this.drawer.querySelector('.intel-sidebar');
    const toggle = this.drawer.querySelector('.intel-toggle');

    sidebar.classList.toggle('collapsed');
    toggle.classList.toggle('rotated');
  }

  switchTab(tabName) {
    // Update tab buttons
    const tabs = this.devtoolsPanel.querySelectorAll('.devtools-tab');
    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    // Update panels
    const panels = this.devtoolsPanel.querySelectorAll('.devtools-panel');
    panels.forEach(panel => {
      panel.classList.toggle('active', panel.dataset.panel === tabName);
    });
  }

  updateIntelSummary() {
    const summaryDiv = this.chatContainer.querySelector('#intel-summary');
    if (!summaryDiv || !this.prospectData) return;

    const { companyData, businessIntel, contactIntel, techStack } = this.prospectData;

    summaryDiv.innerHTML = `
      <div class="intel-section">
        <h4>🏢 Company Overview</h4>
        <div class="intel-item"><strong>Name:</strong> ${companyData.name}</div>
        <div class="intel-item"><strong>Domain:</strong> ${companyData.domain}</div>
        <div class="intel-item"><strong>Industry:</strong> ${companyData.industryHints.join(', ') || 'Unknown'}</div>
        <div class="intel-item"><strong>Size:</strong> ${companyData.sizeHints.join(', ') || 'Unknown'}</div>
        ${companyData.description ? `<div class="intel-item"><strong>Description:</strong> ${companyData.description}</div>` : ''}
      </div>

      <div class="intel-section">
        <h4>💼 Business Model</h4>
        <div class="intel-tags">
          ${businessIntel.businessModels.map(model => `<span class="intel-tag">${model}</span>`).join('')}
        </div>
      </div>

      ${businessIntel.painPoints.length > 0 ? `
      <div class="intel-section">
        <h4>😤 Potential Pain Points</h4>
        <div class="intel-tags">
          ${businessIntel.painPoints.map(pain => `<span class="intel-tag pain">${pain}</span>`).join('')}
        </div>
      </div>
      ` : ''}

      ${businessIntel.growthIndicators.length > 0 ? `
      <div class="intel-section">
        <h4>📈 Growth Signals</h4>
        <div class="intel-tags">
          ${businessIntel.growthIndicators.map(growth => `<span class="intel-tag growth">${growth}</span>`).join('')}
        </div>
      </div>
      ` : ''}

      <div class="intel-section">
        <h4>📞 Contact Intelligence</h4>
        ${contactIntel.emails.length > 0 ? `
          <div class="intel-item"><strong>Emails:</strong> ${contactIntel.emails.join(', ')}</div>
        ` : ''}
        ${contactIntel.phoneNumbers.length > 0 ? `
          <div class="intel-item"><strong>Phones:</strong> ${contactIntel.phoneNumbers.join(', ')}</div>
        ` : ''}
        ${Object.keys(contactIntel.socialLinks).length > 0 ? `
          <div class="intel-item"><strong>Social:</strong> ${Object.keys(contactIntel.socialLinks).join(', ')}</div>
        ` : ''}
        <div class="intel-item"><strong>Contact Form:</strong> ${contactIntel.hasContactForm ? '✅ Available' : '❌ Not found'}</div>
      </div>

      ${Object.keys(techStack).length > 0 ? `
      <div class="intel-section">
        <h4>⚙️ Tech Stack</h4>
        ${Object.entries(techStack).map(([category, technologies]) => `
          <div class="intel-item">
            <strong>${category}:</strong> ${technologies.join(', ')}
          </div>
        `).join('')}
      </div>
      ` : ''}
    `;
  }

  toggleChat() {
    this.chatVisible = !this.chatVisible;
    this.chatContainer.style.display = this.chatVisible ? 'flex' : 'none';
    this.chatButton.style.display = this.chatVisible ? 'none' : 'flex';
  }

  async sendConsoleMessage(messageOverride = null) {
    const input = this.devtoolsPanel.querySelector('#console-input');
    const message = messageOverride || input.value.trim();

    if (!message) return;

    // Add user command to console
    this.addConsoleLog('command', `> ${message}`);
    if (!messageOverride) input.value = '';

    // Show processing indicator
    this.addConsoleLog('processing', 'Processing with AI...');

    try {
      // Send to AI service with prospect data
      const response = await this.callAI(message);

      // Remove processing indicator and add response
      this.removeProcessingIndicator();
      this.addConsoleLog('response', response);

      // If this was content generation, add to outbound tab
      if (message.toLowerCase().includes('draft') || message.toLowerCase().includes('write') || message.toLowerCase().includes('email')) {
        this.addToOutbound(response, this.detectContentType(message));
      }
    } catch (error) {
      this.removeProcessingIndicator();
      this.addConsoleLog('error', `Error: ${error.message}`);
      console.error('AI call failed:', error);
    }
  }

  adjustPositionForConflicts() {
    // Common chat widget selectors to detect conflicts
    const commonChatSelectors = [
      '[id*="intercom"]', '[class*="intercom"]',
      '[id*="zendesk"]', '[class*="zendesk"]',
      '[id*="drift"]', '[class*="drift"]',
      '[id*="crisp"]', '[class*="crisp"]',
      '[id*="tawk"]', '[class*="tawk"]',
      '[id*="freshchat"]', '[class*="freshchat"]',
      '[id*="helpscout"]', '[class*="helpscout"]',
      '[id*="chat"]', '[class*="chat-widget"]',
      '[class*="messenger"]', '[class*="support"]'
    ];

    const chatWidgets = [];
    commonChatSelectors.forEach(selector => {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          const style = window.getComputedStyle(el);
          if (style.position === 'fixed' &&
              (style.bottom !== 'auto' || style.right !== 'auto') &&
              style.display !== 'none' &&
              style.visibility !== 'hidden') {
            chatWidgets.push(el);
          }
        });
      } catch (e) {
        // Ignore selector errors
      }
    });

    if (chatWidgets.length > 0) {
      console.log('Sales Intel AI: Detected chat widgets, adjusting position...', chatWidgets);

      // Try different positions to avoid conflicts
      const positions = [
        { bottom: '20px', right: '90px' },   // Move left
        { bottom: '90px', right: '20px' },   // Move up
        { bottom: '20px', left: '20px' },    // Move to left side
        { bottom: '90px', right: '90px' }    // Move up and left
      ];

      for (const pos of positions) {
        let hasConflict = false;

        for (const widget of chatWidgets) {
          const rect = widget.getBoundingClientRect();
          const testArea = {
            left: pos.left ? parseInt(pos.left) : window.innerWidth - parseInt(pos.right) - 56,
            top: window.innerHeight - parseInt(pos.bottom) - 56,
            right: pos.left ? parseInt(pos.left) + 56 : window.innerWidth - parseInt(pos.right),
            bottom: window.innerHeight - parseInt(pos.bottom)
          };

          if (!(testArea.right < rect.left ||
                testArea.left > rect.right ||
                testArea.bottom < rect.top ||
                testArea.top > rect.bottom)) {
            hasConflict = true;
            break;
          }
        }

        if (!hasConflict) {
          // Apply the non-conflicting position
          Object.entries(pos).forEach(([key, value]) => {
            this.triggerButton.style.setProperty(key, value, 'important');
            if (this.devtoolsPanel) {
              this.devtoolsPanel.style.setProperty(key, value, 'important');
            }
          });
          console.log('Sales Intel AI: Positioned to avoid conflicts:', pos);
          break;
        }
      }
    }
  }

  addConsoleLog(type, message) {
    const console = this.devtoolsPanel.querySelector('#console-messages');
    const logElement = document.createElement('div');

    const timestamp = new Date().toLocaleTimeString();

    // Convert markdown to HTML for response messages
    let formattedMessage = message;
    if (type === 'response') {
      formattedMessage = this.convertMarkdownToHtml(message);
    }

    // Create Flowbite-style chat bubbles
    if (type === 'command') {
      // User message - right aligned
      logElement.className = 'flex justify-end mb-4 animate-slide-in';
      logElement.innerHTML = `
        <div class="flex items-start space-x-2 max-w-xs lg:max-w-md">
          <div class="px-4 py-2 bg-blue-600 text-white rounded-lg rounded-br-none shadow-lg">
            <p class="text-sm">${message.replace('> ', '')}</p>
          </div>
          <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            U
          </div>
        </div>
      `;
    } else if (type === 'response') {
      // AI response - left aligned
      logElement.className = 'flex justify-start mb-4 animate-slide-in';
      logElement.innerHTML = `
        <div class="flex items-start space-x-2 max-w-xs lg:max-w-md">
          <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            AI
          </div>
          <div class="px-4 py-2 bg-gray-50 text-gray-700 rounded-lg rounded-bl-none shadow-sm border border-gray-200">
            <div class="text-sm">${formattedMessage}</div>
            <p class="text-xs text-gray-400 mt-1">${timestamp}</p>
          </div>
        </div>
      `;
    } else if (type === 'processing') {
      // Processing indicator
      logElement.className = 'flex justify-start mb-4 animate-pulse';
      logElement.innerHTML = `
        <div class="flex items-start space-x-2">
          <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            AI
          </div>
          <div class="px-4 py-2 bg-gray-50 text-gray-600 rounded-lg rounded-bl-none shadow-sm border border-gray-200">
            <div class="flex items-center space-x-2">
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              <span class="text-sm">${message}</span>
            </div>
          </div>
        </div>
      `;
    } else {
      // Other message types (info, error, etc.)
      const colors = {
        info: 'bg-blue-100 text-blue-800 border-blue-200',
        success: 'bg-green-100 text-green-800 border-green-200',
        error: 'bg-red-100 text-red-800 border-red-200',
        warning: 'bg-yellow-100 text-yellow-800 border-yellow-200'
      };

      logElement.className = 'mb-4';
      logElement.innerHTML = `
        <div class="px-4 py-2 rounded-lg border ${colors[type] || colors.info} text-sm">
          ${formattedMessage}
        </div>
      `;
    }

    // Insert new messages at the top (after welcome message)
    const welcomeMessage = console.querySelector('.console-welcome');
    if (welcomeMessage) {
      // Insert after the welcome message
      welcomeMessage.insertAdjacentElement('afterend', logElement);
    } else {
      // If no welcome message, insert at the beginning
      console.insertBefore(logElement, console.firstChild);
    }
  }

  convertMarkdownToHtml(markdown) {
    return markdown
      // Bold text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Headers
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      // Lists
      .replace(/^\* (.*$)/gm, '<li>$1</li>')
      .replace(/^• (.*$)/gm, '<li>$1</li>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      // Wrap consecutive list items in ul
      .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
      // Line breaks
      .replace(/\n/g, '<br>');
  }

  removeProcessingIndicator() {
    const processingElements = this.devtoolsPanel.querySelectorAll('.console-line.processing');
    processingElements.forEach(el => el.remove());
  }

  detectContentType(message) {
    if (message.toLowerCase().includes('email')) return 'email';
    if (message.toLowerCase().includes('linkedin')) return 'linkedin';
    if (message.toLowerCase().includes('call') || message.toLowerCase().includes('phone')) return 'call';
    return 'general';
  }

  addToOutbound(content, type) {
    const networkRequests = this.devtoolsPanel.querySelector('#network-requests');

    // Remove empty state if it exists
    const emptyState = networkRequests.querySelector('.empty-state');
    if (emptyState) emptyState.remove();

    const requestElement = document.createElement('div');
    requestElement.className = 'network-request';
    requestElement.innerHTML = `
      <div class="request-header">
        <span class="request-method ${type}">${type.toUpperCase()}</span>
        <span class="request-url">${type}_content_${Date.now()}</span>
        <span class="request-time">${new Date().toLocaleTimeString()}</span>
        <button class="copy-content" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.textContent)">Copy</button>
      </div>
      <div class="request-body">${content}</div>
    `;

    networkRequests.appendChild(requestElement);
  }

  updateGeneratedContent(content) {
    const generatedDiv = this.chatContainer.querySelector('#generated-content');
    if (generatedDiv) {
      generatedDiv.innerHTML = `
        <div class="generated-item">
          <div class="generated-header">
            <span>Latest Generation</span>
            <button class="copy-btn" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.innerText)">Copy</button>
          </div>
          <div class="generated-text">${content.replace(/\n/g, '<br>')}</div>
        </div>
      `;
    }
  }

  // Legacy methods for compatibility
  addMessage(sender, content, isTyping = false) {
    // Redirect to console logging for DevTools interface
    if (sender === 'user') {
      this.addConsoleLog('command', `> ${content}`);
    } else if (sender === 'assistant') {
      if (isTyping) {
        this.addConsoleLog('processing', content);
      } else {
        this.addConsoleLog('response', content);
      }
    } else if (sender === 'system') {
      this.addConsoleLog('info', content);
    }
  }

  removeTypingIndicator() {
    this.removeProcessingIndicator();
  }

  async callAI(userMessage) {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'generateSalesResponse',
        message: userMessage,
        prospectData: this.prospectData
      });

      if (response.success) {
        return response.response;
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('AI call failed:', error);

      // Fallback to mock response if API fails
      if (error.message.includes('API key')) {
        return "Please configure your Claude API key in the extension popup (click the extension icon) to enable AI responses.";
      }

      return this.generateMockResponse(userMessage);
    }
  }

  generateMockResponse(userMessage) {
    // Mock sales responses based on prospect data
    const { companyData, businessIntel } = this.prospectData;

    if (userMessage.toLowerCase().includes('research') || userMessage.toLowerCase().includes('company')) {
      return `🏢 **${companyData.name} Company Research**\n\n**Industry:** ${companyData.industryHints.join(', ') || 'Technology'}\n**Business Model:** ${businessIntel.businessModels.join(', ') || 'Unknown'}\n**Size Indicators:** ${companyData.sizeHints.join(', ') || 'Mid-market'}\n\n**Key Insights:**\n• ${companyData.description.slice(0, 200)}...\n• Potential growth indicators detected\n• Multiple contact channels available\n\n*Configure Claude API for detailed AI analysis*`;
    }

    if (userMessage.toLowerCase().includes('pain') || userMessage.toLowerCase().includes('challenges')) {
      return `😤 **Potential Pain Points for ${companyData.name}**\n\nBased on website analysis:\n${businessIntel.painPoints.length > 0 ? businessIntel.painPoints.map(pain => `• ${pain} challenges`).join('\n') : '• Scaling operations\n• Process efficiency\n• Technology modernization'}\n\n**Recommended talking points:**\n• How we help with ${businessIntel.businessModels[0] || 'technology'} challenges\n• ROI optimization strategies\n• Industry-specific solutions\n\n*Configure Claude API for deeper pain point analysis*`;
    }

    if (userMessage.toLowerCase().includes('email') || userMessage.toLowerCase().includes('draft')) {
      return `📧 **Cold Email Draft for ${companyData.name}**\n\nSubject: Quick question about ${companyData.name}'s ${businessIntel.businessModels[0] || 'operations'}\n\nHi [Name],\n\nI noticed ${companyData.name} is in the ${companyData.industryHints[0] || 'technology'} space. Companies like yours often struggle with [specific challenge].\n\nQuick question: How are you currently handling [relevant process]?\n\nWe've helped similar companies achieve [specific result]. Worth a 15-minute conversation?\n\nBest regards,\n[Your name]\n\n*Configure Claude API for personalized, detailed email generation*`;
    }

    return `🎯 I can help you with sales intelligence for **${companyData.name}**. Try asking me to:\n\n• Research this company\n• Find pain points\n• Draft a cold email\n• Suggest talking points\n• Find contact information\n\n*Configure Claude API in the extension popup for full AI capabilities*`;
  }
}

// Initialize the assistant when the page is ready
let salesIntelInstance = null;

function initializeSalesIntel(contextAction = null) {
  if (!salesIntelInstance) {
    salesIntelInstance = new SalesIntelAI();

    // Expose globally for context menu access
    window.salesIntelAIInstance = salesIntelInstance;

    // Handle context menu initialization
    if (contextAction) {
      setTimeout(() => {
        salesIntelInstance.openDevTools();

        // Execute the context action
        setTimeout(() => {
          switch (contextAction.action) {
            case 'quickResearch':
              salesIntelInstance.executeQuickCommand('research');
              break;
            case 'quickEmail':
              salesIntelInstance.executeQuickCommand('draft-email');
              break;
            case 'quickPainPoints':
              salesIntelInstance.executeQuickCommand('pain-points');
              break;
          }
        }, 300);
      }, 100);
    }
  }

  return salesIntelInstance;
}

// Listen for context menu initialization events
window.addEventListener('initSalesIntel', (event) => {
  initializeSalesIntel(event.detail);
});

// Initialize normally
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initializeSalesIntel());
} else {
  initializeSalesIntel();
}