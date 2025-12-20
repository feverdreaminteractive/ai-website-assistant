# AI Website Assistant 🤖

A Chrome extension that adds conversational AI to any website you visit. Chat with your browser using Claude AI to understand, analyze, and interact with web content naturally.

## ✨ Features

### 🤖 **AI-Powered Website Analysis**
- **Natural Language Interface**: Ask anything about the current website
- **Claude AI Integration**: Advanced AI understands page content and context
- **Smart Context Extraction**: Automatically analyzes page structure, content, and purpose
- **Conversational Experience**: Chat naturally about what you're looking at

### 💬 **Floating Chat Widget**
- **Non-intrusive Design**: Elegant floating button that doesn't interfere with websites
- **Responsive UI**: Works on desktop and mobile browsers
- **Modern Interface**: Clean, professional chat experience
- **Persistent Context**: Remembers the current page context throughout your conversation

### 🎯 **Website Intelligence**
- **Content Summarization**: "What is this page about?"
- **Information Extraction**: "Find the contact information"
- **Navigation Help**: "How do I use this website?"
- **Feature Discovery**: "What are the key features here?"
- **Comparison Analysis**: "How does this compare to competitors?"

## 🚀 Getting Started

### Prerequisites
- Chrome browser (or Chromium-based browser)
- Claude API key from [Anthropic](https://console.anthropic.com/)

### Installation

1. **Download the Extension**
   ```bash
   git clone https://github.com/your-username/ai-website-assistant.git
   cd ai-website-assistant
   ```

2. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top-right toggle)
   - Click "Load unpacked" and select the extension folder
   - The 🤖 icon should appear in your extensions toolbar

3. **Configure API Key**
   - Click the extension icon in your toolbar
   - Enter your Claude API key
   - Click "Save"

4. **Start Chatting**
   - Visit any website
   - Click the floating 🤖 button (bottom-right corner)
   - Ask questions about the page content!

### Get API Key

Get your free Claude API key:
1. Visit [console.anthropic.com](https://console.anthropic.com/)
2. Create an account or sign in
3. Navigate to "API Keys"
4. Generate a new key
5. Copy and paste into the extension

## 💡 Example Conversations

### General Understanding
- **"What is this website about?"**
  > "This appears to be Stripe's homepage, a payment processing platform for online businesses. The main focus is on helping companies accept payments..."

### Content Analysis
- **"Summarize the key features"**
  > "Based on the page content, the main features include: 1) Online payments processing, 2) International support for 135+ currencies, 3) Developer-friendly APIs..."

### Navigation Help
- **"How do I get started here?"**
  > "Looking at the page structure, you can get started by clicking the 'Start now' button in the hero section, which leads to account creation..."

### Information Extraction
- **"Find pricing information"**
  > "I can see pricing information in the main navigation. There's a 'Pricing' link that shows 2.9% + 30¢ for online transactions..."

### Specific Queries
- **"What technologies does this company use?"**
  > "Based on the content, I can see mentions of REST APIs, webhooks, and support for various programming languages including Python, Node.js..."

## 🛠 Technical Details

### Architecture
- **Content Script**: Injected into every webpage for UI and context extraction
- **Background Service Worker**: Handles Claude API communication and data persistence
- **Popup Interface**: Extension configuration and settings
- **Manifest V3**: Latest Chrome extension standards

### Context Extraction
The extension intelligently extracts:
- Page title and meta description
- Main content sections and text
- Heading structure (H1, H2, H3)
- URL and domain information
- Key page elements and purpose

### AI Integration
- **Claude 3 Haiku**: Fast, cost-effective model for real-time conversations
- **Smart Prompting**: Context-aware system prompts for accurate responses
- **Error Handling**: Graceful fallbacks when API is unavailable
- **Privacy Focused**: Content sent only when you ask questions

## 🔐 Privacy & Security

- **On-Demand Processing**: Website content is only sent to Claude when you ask a question
- **API Key Storage**: Stored locally in Chrome's secure storage
- **No Data Collection**: The extension doesn't collect or store your browsing data
- **Secure Communication**: All API calls use HTTPS encryption

## 📱 Browser Support

- ✅ Chrome (recommended)
- ✅ Edge (Chromium-based)
- ✅ Brave
- ✅ Opera
- ❓ Firefox (manual installation required)

## 🎨 Customization

### Styling
Modify `content.css` to customize the appearance:
- Change colors in the gradient backgrounds
- Adjust chat widget size and position
- Modify fonts and spacing

### AI Behavior
Edit the system prompt in `background.js` to:
- Change the AI's personality or expertise
- Add specific instructions for certain website types
- Customize response format and style

## 🐛 Troubleshooting

### Common Issues

**Extension not visible on websites**
- Check that the extension is enabled in `chrome://extensions/`
- Refresh the page after installation
- Check browser console for error messages

**AI responses not working**
- Verify API key is correctly entered in extension popup
- Check that your Claude API key has available credits
- Try refreshing the page and asking again

**Chat widget looks broken**
- Some websites might have CSS conflicts
- Try disabling other extensions temporarily
- Check the browser console for style conflicts

### Debug Mode
Enable debug logging by opening browser console and looking for messages starting with "AI Website Assistant:"

## 🔄 Development

### File Structure
```
ai-website-assistant/
├── manifest.json          # Extension configuration
├── content.js             # Website integration script
├── content.css            # Chat widget styles
├── background.js          # AI service and API handling
├── popup.html            # Extension settings interface
├── popup.css             # Settings popup styles
├── popup.js              # Settings functionality
├── icons/                # Extension icons
└── README.md             # This file
```

### Building from Source
```bash
# Clone the repository
git clone https://github.com/your-username/ai-website-assistant.git
cd ai-website-assistant

# Load in Chrome
# 1. Go to chrome://extensions/
# 2. Enable Developer mode
# 3. Click "Load unpacked"
# 4. Select this folder
```

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on multiple websites
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/your-username/ai-website-assistant/issues)
- **Feature Requests**: [GitHub Discussions](https://github.com/your-username/ai-website-assistant/discussions)
- **API Documentation**: [Anthropic Claude API](https://docs.anthropic.com/)

---

**Made with ❤️ for curious web users who want to understand everything they see online.**