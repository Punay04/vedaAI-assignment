# VedaAI Frontend

This directory contains the Next.js frontend for VedaAI, an AI-powered assessment generation platform for teachers.

## Responsibilities

- Render the assignment dashboard.
- Provide the multi-step assignment creation flow.
- Upload optional reference material.
- Connect to the backend REST API.
- Subscribe to WebSocket generation progress events.
- Display generated question papers and trigger PDF downloads.

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS v4
- Zustand

## Directory Overview

```text
frontend/src/
├── app/                 # Next.js routes
│   ├── page.tsx         # Dashboard
│   ├── create/          # Create assignment page
│   └── assignment/[id]/ # Generated output and progress page
├── components/
│   ├── create/          # Create-flow components
│   ├── dashboard/       # Dashboard cards and empty state
│   ├── layout/          # App shell, sidebar, mobile nav/chrome
│   ├── output/          # Generated paper view
│   └── ui/              # Reusable UI primitives
├── hooks/               # API and WebSocket hooks
├── lib/                 # API/WebSocket clients
├── store/               # Zustand store
├── styles/              # Global CSS styling
└── types/               # TypeScript models
```

## Environment Variables

Optional `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5050
NEXT_PUBLIC_WS_URL=ws://localhost:5050
NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_pusher_cluster
```

If the file is not present, the frontend defaults to the same local backend URLs.

## Local Development

From `frontend/`:

```bash
npm install
npm run dev
```

The app runs at:

```text
http://localhost:3000
```

## Docker Development

The recommended Docker workflow is from the repository root:

```bash
docker compose up --build
```

This starts the frontend, backend, MongoDB, and Redis together. The frontend is available at `http://localhost:3000`.

## Scripts

```bash
npm run dev      # Start development server
npm run lint     # Run ESLint
npm run build    # Create production build
npm run start    # Start production server after build
```

## Routes

| Route              | Purpose                                        |
| ------------------ | ---------------------------------------------- |
| `/`                | Dashboard with empty/filled assignment states  |
| `/create`          | Assignment setup and generation configuration  |
| `/assignment/[id]` | Generation progress and completed paper output |

## Backend Integration

REST client: `src/lib/api.ts`

WebSocket client: `src/lib/websocket.ts`
Pusher client: `src/lib/pusher.ts`

Default connections:

```text
API:       http://localhost:5050
WebSocket: ws://localhost:5050/ws
```

## UI Implementation Notes

The Figma-specific styling is concentrated in `src/styles/globals.css`, especially under:

```css

```

The implementation intentionally keeps page logic and visual styling separated as much as possible. When updating the UI, prefer reusing the existing component structure and class names.

## Validation

Run before submission:

```bash
npm run lint
npm run build
```
