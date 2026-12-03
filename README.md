# To'ychiyev Otabek — Bilingual 3D Personal Website

A production-ready, bilingual (Uzbek and English) 3D-enhanced personal website for **To'ychiyev Otabek** (Korean Support Teacher & Fullstack Developer trainee), featuring About Me, Resume, Cover Letter, interactive social/contact links, Light/Dark theme controls, WebGL / Three.js + CSS 3D visual effects, and server-enforced owner-only PDF downloads.

## Requirements

- Node.js 24+ and npm
- Python 3 (only if re-extracting assets; extracted portrait and private PDFs are already in place)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Install Playwright Chromium browser for end-to-end tests:
   ```bash
   npx playwright install chromium
   ```
3. Optional environment configuration (copy `.env.example` to `.env`):
   - `PORT` — Production server port (default: `3000`). In development (`npm run dev`), the API server runs on `--port 3001` and Vite dev server runs on `5173` proxying `/api` to `http://localhost:3001`.
   - `OWNER_PASSWORD` — Owner password used to unlock Resume and Cover Letter PDF downloads.
   - `OWNER_PIN` — Alternative owner PIN environment variable (checked if `OWNER_PASSWORD` is unset).
   - Default credential fallback: When neither `OWNER_PASSWORD` nor `OWNER_PIN` is set in the environment, the owner credential defaults to `otabek2026`.
   - `SESSION_SECRET` — Secret key for HMAC-SHA256 signing of `HttpOnly` `owner_session` cookies (if unset, a cryptographically random per-process secret is generated at startup).

## Private Document Storage

- Source PDF files (`resume.pdf` and `cover-letter.pdf`) are stored strictly in `server/private_assets/` and are never exposed in `client/public/` or `dist/client/`.
- Unauthenticated visitors can read the profile, resume, and cover letter content on screen, while PDF file downloads require owner authentication through `/api/auth/login` and `/api/documents/:docId/download`.

## Available Scripts

- `npm run dev` — Start both the Express API server (`tsx watch server/index.ts --port 3001`) and Vite frontend (`5173`) concurrently.
- `npm run build` — Compile the backend TypeScript (`dist/server/`) and build the Vite frontend (`dist/client/`).
- `npm start` — Run the compiled production server (`node dist/server/index.js`).
- `npm test` — Run backend unit and API tests (`node --test --experimental-strip-types tests/server/*.test.ts`).
- `npm run test:e2e` — Run Playwright end-to-end tests against the application.
