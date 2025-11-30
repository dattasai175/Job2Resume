# Job2Resume 🚀

**One-line pitch:** Paste any job posting URL → instantly get 5 perfectly tailored resumes (ATS, Tech, Design, One-Page, Startup) + a custom cover letter for that exact role.

## Features

- 🎯 **5 Resume Variants**: ATS Monster, Tech Heavy, Design/Creative, One-Page Minimal, Startup Vibes
- 📝 **Custom Cover Letter**: Tailored to the exact job posting
- 🎨 **Cyberpunk Aesthetic**: Dark mode with glassmorphism and neon effects
- 📄 **Multiple Export Formats**: PDF, Markdown, LaTeX, and ZIP downloads
- ⚡ **Fast & Free**: Uses free-tier LLM APIs (DeepSeek, Grok, or HuggingFace)
- 📱 **Mobile Responsive**: Perfect experience on all devices

## Tech Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Framer Motion for animations
- React Hook Form + Zod
- DeepSeek Chat / Grok-3 / HuggingFace Inference
- Cheerio for web scraping
- @react-pdf/renderer for PDF generation
- JSZip for ZIP downloads

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Add your LLM API key:
```
DEEPSEEK_API_KEY=your_key_here
# OR
GROK_API_KEY=your_key_here
# OR
HUGGINGFACE_API_KEY=your_key_here
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## License

MIT

