# ⚡ Turbo PDF

> Merge PDFs in your browser — no installs, no uploads, no internet required.

Most companies block executable installs. Most PDF tools require uploading your files to a random server. Turbo PDF solves both problems.

It runs entirely in the browser as a **Progressive Web App (PWA)** — no `.exe`, no setup, nothing to install through IT. Just open the URL and go. Files are processed locally using the Web APIs built into your browser, so sensitive documents never leave your machine.

## Features

- 🚫 **No install required** — runs in any modern browser, no `.exe` or admin rights needed
- 🔒 **100% private** — files never leave your device, no uploads to any server
- 📴 **Works offline** — once loaded, no internet connection needed
- ⚡ **Fast** — merges PDFs in seconds using [pdf-lib](https://pdf-lib.js.org/)
- 🖱️ **Drag & drop** — drop your files, reorder them, hit merge
- 📱 **Responsive** — works on desktop and mobile

## Usage

1. Open the app in your browser
2. Drop or select your PDF files
3. Reorder them if needed
4. Click **Merge** — the merged PDF downloads automatically

No account. No upload. No trace.

## Running Locally

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build and preview as PWA
pnpm pwa

# Generate PWA icons (requires public/logo.svg)
pnpm generate-pwa-assets
```

## Tech Stack

- [Vue 3](https://vuejs.org/) + TypeScript
- [Vite](https://vitejs.dev/) + [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)
- [pdf-lib](https://pdf-lib.js.org/) for in-browser PDF processing
- [Tailwind CSS v4](https://tailwindcss.com/)

## Why?

Built for people working in environments where installing software is blocked by IT policy — but who still need a quick, trustworthy way to merge PDFs without uploading confidential documents to a random website. Since it's a PWA, it can even be bookmarked and used offline after the first visit.