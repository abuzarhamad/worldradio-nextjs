# WorldRadio Live — Next.js + TypeScript

A dark, responsive global radio discovery website built with the Next.js App Router.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000.

## Included
- Next.js App Router and TypeScript
- Server API routes for station and country discovery
- Radio Browser directory integration
- Search, country browsing, genre browsing and popular stations
- Browser-local favorites
- Live audio player with play/pause and volume
- Responsive dark premium UI

## Deploy free
Push this folder to a GitHub repository, import it into Vercel, and deploy using the default Next.js settings. No database or environment variables are required for the starter.

## Important notes
- The Radio Browser directory and broadcaster streams are community/broadcaster supplied; availability and stream formats vary.
- This app links listeners directly to station-provided streams. It does not host or re-broadcast audio.
- Confirm licensing and permissions before recording, re-streaming, or commercially exploiting any audio.
- Favorites currently live in the visitor's browser. Add authentication and a database (for example, Supabase) if favorites must sync across devices.
