# Job2Resume Setup Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Set up environment variables:**
   Create a `.env.local` file in the root directory:
   ```env
   # Choose one LLM provider (DeepSeek recommended - free unlimited)
   DEEPSEEK_API_KEY=your_deepseek_api_key_here
   
   # OR
   GROK_API_KEY=your_grok_api_key_here
   
   # OR
   HUGGINGFACE_API_KEY=your_huggingface_api_key_here
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Getting API Keys

### DeepSeek (Recommended - Free Unlimited)
1. Visit [https://platform.deepseek.com](https://platform.deepseek.com)
2. Sign up for a free account
3. Navigate to API keys section
4. Create a new API key
5. Copy and paste into `.env.local`

### Grok-3 (Free Tier)
1. Visit [https://x.ai](https://x.ai)
2. Sign up for API access
3. Get your API key from the dashboard
4. Copy and paste into `.env.local`

### HuggingFace Inference (Free)
1. Visit [https://huggingface.co](https://huggingface.co)
2. Create an account
3. Go to Settings > Access Tokens
4. Create a new token
5. Copy and paste into `.env.local`

## Features

- ✅ 5 Resume Variants (ATS, Tech, Design, One-Page, Startup)
- ✅ Custom Cover Letter Generation
- ✅ PDF, Markdown, and LaTeX Export
- ✅ ZIP Download for All Files
- ✅ Cyberpunk Glassmorphism UI
- ✅ Animated Terminal Loading Screen
- ✅ Magnetic Cursor (Desktop)
- ✅ Particle Background
- ✅ 3D Tilt Effects
- ✅ Mobile Responsive

## Troubleshooting

### PDF Generation Not Working
- Ensure `@react-pdf/renderer` is installed correctly
- Check browser console for errors
- Try refreshing the page

### Scraping Fails
- Some job sites block scraping
- Use the manual paste feature instead
- Paste the full job description directly

### LLM Not Responding
- Check your API key is correct
- Verify you have credits/quota remaining
- Check network connectivity
- The app will use mock data if no API key is provided

## Building for Production

```bash
npm run build
npm start
```

## Deployment

The app is ready to deploy on Vercel:

1. Push your code to GitHub
2. Import the repository on Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy!

## Notes

- The app works without an API key but will use mock data
- Scraping may fail on some sites due to anti-bot measures
- Manual paste is always available as a fallback
- All features work offline except LLM generation

