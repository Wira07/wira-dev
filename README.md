# Wira Sukma Saputra — Portfolio (`wira-dev`)

Personal software engineering, mobile, IoT, and applied AI portfolio built with Astro, Tailwind CSS v4, and TypeScript.

## Stack

- **Framework:** Astro 5 (`@astrojs/mdx`)
- **Styling:** Tailwind CSS v4
- **Validation & Testing:** `@astrojs/check`, TypeScript, Playwright
- **Runtime:** Node.js 20+

## Project Structure

```text
wira-dev/
├── public/            # Static assets (fonts, active images, PDFs, favicon, _headers)
├── scripts/           # Content & build verification scripts
├── src/
│   ├── components/    # Reusable Astro UI components
│   ├── content/       # Case studies and portfolio data (JSON / MDX)
│   ├── layouts/       # Page layouts & SEO metadata
│   ├── pages/         # Routes (/, /work, /about, /contact, /og, etc.)
│   └── styles/        # Design tokens & global Tailwind CSS
├── tests/             # Playwright acceptance tests
├── astro.config.mjs
├── package.json
└── vercel.json
```

## Local Development

```bash
npm ci
npm run dev
```

## Build & Verification

```bash
npm run build
npm run check:content
```

- `npm run build` runs `astro check && astro build` and outputs static files to `dist/`.
- `npm run check:content` runs `node scripts/verify-criteria.mjs` against `dist/`.

## Hosting / Deployment

Configured for static deployment (Vercel, Netlify, or Cloudflare Pages):

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node.js version:** `20` (`.nvmrc` & `package.json` `engines`)
- **Headers:** Security & cache headers are provided in `vercel.json` and `public/_headers`.
