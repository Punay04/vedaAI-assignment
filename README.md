# VedaAI — AI Assessment Creator

VedaAI is a full-stack AI assessment generation platform designed for teachers. It allows educators to create assignments, configure question-paper requirements, upload reference material, generate AI-powered assessments, track generation progress in real time, and download the completed paper as a PDF.

This repository contains both the frontend and backend implementation for the assignment submission.

## Table of Contents

- [Highlights](#highlights)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick Start with Docker](#quick-start-with-docker)
- [Manual Local Setup](#manual-local-setup)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Overview](#api-overview)
- [WebSocket Events](#websocket-events)
- [Design Implementation](#design-implementation)
- [Validation](#validation)
- [Troubleshooting](#troubleshooting)

## Highlights

- AI-generated question papers using Google Gemini.
- Multi-step assignment creation workflow.
- Configurable question types, question counts, marks, and difficulty distribution.
- Optional upload of reference material up to 10MB.
- Real-time generation progress through WebSockets.
- Background job processing with BullMQ and Redis.
- MongoDB persistence for assignments and generated papers.
- Redis cache for generated-paper retrieval.
- PDF export for completed assessments.

## Tech Stack

| Layer            | Technology                                             |
| ---------------- | ------------------------------------------------------ |
| Frontend         | Next.js 16, React 19, TypeScript, Tailwind CSS v4      |
| State Management | Zustand                                                |
| Backend          | Node.js, Express, TypeScript                           |
| Database         | MongoDB, Mongoose                                      |
| Queue and Cache  | Redis, BullMQ, ioredis                                 |
| AI Provider      | Google Gemini via `@google/generative-ai`              |
| Realtime         | WebSocket server using `ws` (optional Pusher Channels) |
| File Uploads     | Multer                                                 |
| PDF Generation   | Puppeteer                                              |
| Local Testing    | Docker Compose                                         |

## Architecture

```mermaid
flowchart TD
    A[Teacher in Next.js UI] --> B[Express REST API]
    A --> C[WebSocket Client]
    B --> D[(MongoDB)]
    B --> E[Redis / BullMQ Queue]
    E --> F[Generation Worker]
    F --> G[Google Gemini]
    F --> D
    F --> H[(Redis Cache)]
    F --> I[WebSocket Broadcast]
    I --> C
    B --> J[Puppeteer PDF Service]
    J --> A
```

## Project Structure

```text
veda-ai-assignment/
├── backend/                  # Express API, queue worker, WebSocket server
│   ├── src/
│   │   ├── config/           # Environment, MongoDB, Redis configuration
│   │   ├── controllers/      # Request handlers
│   │   ├── middleware/       # Error handling
│   │   ├── models/           # Mongoose models
│   │   ├── routes/           # Express routes
│   │   ├── services/         # AI, queue, PDF services
│   │   ├── websocket/        # WebSocket setup and broadcasts
│   │   └── workers/          # BullMQ generation worker
│   ├── Dockerfile
│   └── README.md
├── frontend/                 # Next.js frontend
│   ├── src/app/              # App Router pages
│   ├── src/components/       # Layout, dashboard, create, output, UI components
│   ├── src/hooks/            # Data and WebSocket hooks
│   ├── src/lib/              # API and WebSocket clients
│   ├── src/store/            # Zustand store
│   ├── src/styles/           # Global styles
├── docker-compose.yml        # Local full-stack environment
├── package.json              # Root scripts
└── README.md
```

## Prerequisites

For Docker setup:

- Docker Desktop or Docker Engine with Docker Compose
- Google Gemini API key

For manual setup:

- Node.js 20+
- npm
- MongoDB
- Redis
- Google Gemini API key

## Quick Start with Docker

Docker Compose starts the full local stack:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5050`
- WebSocket: `ws://localhost:5050/ws`
- MongoDB: internal Compose service `mongo:27017`
- Redis: internal Compose service `redis:6379`

### 1. Provide the Gemini API key

Docker Compose reads variables from your shell or a root `.env` file.

Create `.env` in the repository root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Start the stack

```bash
docker compose up --build
```

Open the app at:

```text
http://localhost:3000
```

### 3. Stop the stack

```bash
docker compose down
```

To remove MongoDB and Redis volumes as well:

```bash
docker compose down -v
```

## Manual Local Setup

### 1. Install dependencies

```bash
npm run install:all
```

Or install each app individually:

```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Configure backend environment

Create `backend/.env`:

```env
PORT=5050
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/veda-ai
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=your_gemini_api_key_here
PUSHER_APP_ID=your_pusher_app_id
PUSHER_KEY=your_pusher_key
PUSHER_SECRET=your_pusher_secret
PUSHER_CLUSTER=your_pusher_cluster
```

### 3. Configure frontend environment

Optional `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5050
NEXT_PUBLIC_WS_URL=ws://localhost:5050
NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_pusher_cluster
```

The frontend already defaults to these values.

### 4. Start MongoDB and Redis

Use your local services, or run only the infrastructure with Docker:

```bash
docker compose up mongo redis
```

If you want to connect to these services from tools on your host machine, temporarily expose their ports in `docker-compose.yml`.

```yaml
mongo:
  ports:
    - "27017:27017"
redis:
  ports:
    - "6379:6379"
```

### 5. Start the application

From the repository root:

```bash
npm run dev
```

## Environment Variables

### Backend

| Variable         | Required | Default                             | Description                         |
| ---------------- | -------- | ----------------------------------- | ----------------------------------- |
| `PORT`           | No       | `5050`                              | Backend HTTP/WebSocket port         |
| `NODE_ENV`       | No       | `development`                       | Runtime environment                 |
| `MONGODB_URI`    | No       | `mongodb://localhost:27017/veda-ai` | MongoDB connection string           |
| `REDIS_URL`      | No       | `redis://localhost:6379`            | Redis connection string             |
| `GEMINI_API_KEY` | Yes      | —                                   | Google Gemini API key               |
| `PUSHER_APP_ID`  | No       | —                                   | Pusher app ID for realtime updates  |
| `PUSHER_KEY`     | No       | —                                   | Pusher key for realtime updates     |
| `PUSHER_SECRET`  | No       | —                                   | Pusher secret for realtime updates  |
| `PUSHER_CLUSTER` | No       | —                                   | Pusher cluster for realtime updates |

### Frontend

| Variable                     | Required | Default                 | Description                         |
| ---------------------------- | -------- | ----------------------- | ----------------------------------- |
| `NEXT_PUBLIC_API_URL`        | No       | `http://localhost:5050` | Backend REST API URL                |
| `NEXT_PUBLIC_WS_URL`         | No       | `ws://localhost:5050`   | Backend WebSocket URL               |
| `NEXT_PUBLIC_PUSHER_KEY`     | No       | —                       | Pusher key for realtime updates     |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | No       | —                       | Pusher cluster for realtime updates |

## Available Scripts

Root scripts:

```bash
npm run dev             # Run frontend and backend together
npm run dev:frontend    # Run frontend only
npm run dev:backend     # Run backend only
npm run build           # Build frontend and backend
npm run install:all     # Install dependencies for both apps
```

Frontend scripts:

```bash
npm --prefix frontend run dev
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run start
```

Backend scripts:

```bash
npm --prefix backend run dev
npm --prefix backend run build
npm --prefix backend run start
```

## API Overview

Base URL: `http://localhost:5050`

| Method   | Endpoint                          | Description                                  |
| -------- | --------------------------------- | -------------------------------------------- |
| `GET`    | `/api/health`                     | Health check                                 |
| `GET`    | `/api/assignments`                | List assignments                             |
| `GET`    | `/api/assignments/:id`            | Get assignment and generated paper           |
| `POST`   | `/api/assignments`                | Create assignment and start generation       |
| `POST`   | `/api/assignments/:id/regenerate` | Regenerate a paper                           |
| `DELETE` | `/api/assignments/:id`            | Delete assignment                            |
| `POST`   | `/api/assignments/upload`         | Upload reference file with form field `file` |
| `GET`    | `/api/assignments/:id/pdf`        | Download generated paper as PDF              |

## WebSocket Events

The frontend connects to:

```text
ws://localhost:5050/ws
```

The client subscribes to an assignment ID and receives generation lifecycle updates:

- `generation:started`
- `generation:progress`
- `generation:completed`
- `generation:failed`

## Design Implementation

- Desktop empty dashboard
- Desktop assignment grid
- Desktop create-assignment form
- Desktop generated output page
- Mobile empty/list/create/output states

Most of the visual matching is implemented in:

```text
frontend/src/styles/globals.css
```

## Validation

The following commands have been run successfully:

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix backend run build
```

A Next.js warning may appear about multiple lockfiles because both the repository root and `frontend/` contain lockfiles. The build still completes successfully.

## Troubleshooting

### Docker Compose fails with `GEMINI_API_KEY` error

Create a root `.env` file with:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

or export it in your shell before running Compose.

### Frontend cannot connect to backend

Confirm the backend is reachable at `http://localhost:5050` and that `NEXT_PUBLIC_API_URL` points to the same URL.

### Generation does not progress

Check Redis and backend worker logs:

```bash
docker compose logs -f redis backend
```

### MongoDB data should be reset

```bash
docker compose down -v
```

This removes Docker volumes, including MongoDB and Redis data.

## Submission Notes

This repository includes:

- Full-stack implementation.
- Backend API, queue worker, WebSocket updates, and PDF generation.
- Docker Compose for reproducible local testing.
- Project-level and app-level documentation.
