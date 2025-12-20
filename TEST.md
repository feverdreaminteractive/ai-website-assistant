# 🧪 Easy Testing Guide - Sales Intel AI Extension

## 🚀 **Quick Setup (2 minutes)**

### 1. **Load Extension**
```bash
# Open Chrome and go to:
chrome://extensions/

# Enable "Developer mode" (top-right toggle)
# Click "Load unpacked"
# Select folder: /Users/feverdream/ai-website-assistant
```

### 2. **Test Without API Key (Demo Mode)**
The extension works in **full demo mode** - no API key needed for testing!

---

## 🎯 **Test Scenarios**

### **Test Site 1: Stripe.com**
1. Visit `https://stripe.com`
2. Click the floating Sales Intel AI button (bottom-right)
3. Try these commands:
   - Click **"🔍 Research Company"**
   - Click **"💡 Find Pain Points"**
   - Click **"✉️ Draft Email"**
   - Type: *"What does Stripe do?"*
   - Type: *"Draft a cold email for the CEO"*

**Expected:** Rich mock responses with Stripe-specific data

### **Test Site 2: HubSpot.com**
1. Visit `https://hubspot.com`
2. Open Sales Intel AI
3. Test the tabs:
   - **AI Assistant**: Ask questions
   - **Company Profile**: View extracted data
   - **Generated Content**: See drafted emails/content

**Expected:** HubSpot company data extracted and displayed

### **Test Site 3: Any B2B Website**
Try any company website like:
- `shopify.com`
- `salesforce.com`
- `monday.com`
- `zoom.us`

---

## ✅ **What to Test**

### **Core Functionality**
- [ ] Extension loads on any website
- [ ] Floating button appears (bottom-right)
- [ ] Panel slides up from bottom (DevTools style)
- [ ] Three tabs work: AI Assistant, Company Profile, Generated Content

### **AI Assistant Tab**
- [ ] Welcome message appears with company name
- [ ] Quick action buttons work
- [ ] Text input accepts questions
- [ ] Mock responses appear in conversation style
- [ ] Generated content appears in "Generated Content" tab

### **Company Profile Tab**
- [ ] Company data extracted from website
- [ ] Business model, industry, pain points detected
- [ ] Contact information found (emails, phones, social)
- [ ] Tech stack analysis shows detected technologies

### **Generated Content Tab**
- [ ] Email drafts appear after asking AI to "draft email"
- [ ] Content is copyable
- [ ] Different content types (email, linkedin, etc.)

### **UI/UX**
- [ ] Interface feels business-friendly (not developer-focused)
- [ ] Text is readable and properly sized
- [ ] Buttons have hover effects
- [ ] Responsive on different screen sizes

---

## 🔧 **Troubleshooting**

### **Extension Won't Load**
- Make sure you selected the correct folder: `/Users/feverdream/ai-website-assistant`
- Check Chrome extensions page for any error messages
- Try refreshing the extensions page and reload

### **Button Not Visible**
- Check bottom-right corner of webpage
- Try scrolling to see if it's off-screen
- Refresh the page

### **Panel Won't Open**
- Click the floating button
- Check browser console (F12) for errors
- Try different website

### **No Company Data**
- The extension extracts data from page content
- Some sites may have limited extractable data
- Try sites with clear company information

---

## 🎪 **Demo Script**

Perfect for showing to others:

1. **Open Stripe.com**
2. **Click Sales Intel AI button**
3. **Say:** *"This analyzes any company website for sales intelligence"*
4. **Click "Research Company"** → Shows company analysis
5. **Click "Draft Email"** → Generates cold email
6. **Switch to Company Profile tab** → Shows extracted data
7. **Switch to Generated Content tab** → Shows all drafts
8. **Say:** *"Works on any B2B website with real AI or demo mode"*

---

## 🚀 **With Real API Key**

To test with real Claude AI:
1. **Click extension icon** in Chrome toolbar
2. **Enter Claude API key** (from console.anthropic.com)
3. **Get real AI responses** instead of mock ones

---

## 📊 **Expected Test Results**

### ✅ **Good Results:**
- Company name extracted correctly
- Industry and business model detected
- Contact info found (if available on site)
- Natural AI responses to questions
- Professional email drafts generated
- Clean, business-friendly interface

### ❌ **Issues to Report:**
- Extension doesn't load
- Button not visible or not working
- Panel doesn't open
- Tabs don't switch
- No company data extracted
- Mock responses don't appear
- Interface looks broken or hard to read

Perfect for testing the full sales intelligence workflow on any company website!