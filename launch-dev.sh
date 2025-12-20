#!/bin/bash

echo "🚀 Sales Intel AI - Quick Development Launch"
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first:"
    echo "   brew install node"
    exit 1
fi

echo "✅ Node.js found"

# Make sure we're in the right directory
if [ ! -f "manifest.json" ]; then
    echo "❌ Please run this script from the extension directory"
    exit 1
fi

echo "✅ Extension directory confirmed"

# Create Chrome launch command
CHROME_CMD=""
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    CHROME_CMD="/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    CHROME_CMD="google-chrome"
elif [[ "$OSTYPE" == "msys" ]]; then
    # Windows
    CHROME_CMD="chrome.exe"
fi

echo "🌐 Opening Chrome extensions page..."

# Open Chrome to extensions page
if [[ "$OSTYPE" == "darwin"* ]]; then
    open -a "Google Chrome" "chrome://extensions/"
else
    $CHROME_CMD "chrome://extensions/" &
fi

# Wait a moment for Chrome to open
sleep 2

echo "📝 Next Steps:"
echo "1. Enable 'Developer mode' (toggle in top-right)"
echo "2. Click 'Load unpacked'"
echo "3. Select this folder: $(pwd)"
echo ""

echo "🔥 Starting development server with hot reload..."
echo "Edit any file and it will auto-reload in Chrome!"
echo ""

# Start the development server
node dev-setup.js