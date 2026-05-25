# VedaAI Backend

This directory contains the Express/TypeScript backend for VedaAI. The backend is responsible for assignment persistence, file uploads, AI generation, background queue processing, WebSocket progress updates, Redis caching, and PDF export.

## Responsibilities

- Expose REST APIs for assignment management.
- Store assignments and generated papers in MongoDB.
- Upload and validate optional source files.
- Enqueue AI generation jobs with BullMQ.
- Generate question papers through Google Gemini.
- Broadcast progress updates through WebSockets.
- Cache generated papers in Redis.
- Export generated papers as PDFs using Puppeteer.

## Tech Stack

- Node.js
- Express
- TypeScript
- MongoDB + Mongoose
- Redis + BullMQ
- Google Gemini via `@google/generative-ai`
- WebSockets using `ws`
- Multer for file uploads
- Puppeteer for PDF generation

## Directory Overview

```text
backend/src/
├── config/              # Environment, MongoDB, and Redis setup
├── controllers/         # Assignment request handlers
├── middleware/          # Error handling middleware
├── models/              # Mongoose schemas
├── routes/              # Express routers
├── services/            # AI, queue, and PDF services
├── types/               # Backend TypeScript types
├── websocket/           # WebSocket setup and broadcast helpers
├── workers/             # BullMQ generation worker
└── server.ts            # Application bootstrap
```

## Environment Variables

Create `backend/.env` for manual local development:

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

| Variable         | Required | Default                             | Description                         |
| ---------------- | -------- | ----------------------------------- | ----------------------------------- |
| `PORT`           | No       | `5050`                              | HTTP and WebSocket port             |
| `NODE_ENV`       | No       | `development`                       | Runtime environment                 |
| `MONGODB_URI`    | No       | `mongodb://localhost:27017/veda-ai` | MongoDB connection string           |
| `REDIS_URL`      | No       | `redis://localhost:6379`            | Redis connection string             |
| `GEMINI_API_KEY` | Yes      | —                                   | Google Gemini API key               |
| `PUSHER_APP_ID`  | No       | —                                   | Pusher app ID for realtime updates  |
| `PUSHER_KEY`     | No       | —                                   | Pusher key for realtime updates     |
| `PUSHER_SECRET`  | No       | —                                   | Pusher secret for realtime updates  |
| `PUSHER_CLUSTER` | No       | —                                   | Pusher cluster for realtime updates |

## Local Development

Start MongoDB and Redis, then run:

```bash
npm install
npm run dev
```

The backend runs at:

```text
HTTP:      http://localhost:5050
WebSocket: ws://localhost:5050/ws
```

## Docker Development

The recommended Docker workflow is from the repository root:

```bash
docker compose up --build
```

Docker Compose provides:

- Backend API on `http://localhost:5050`
- WebSocket server on `ws://localhost:5050/ws`
- MongoDB as internal Compose service `mongo:27017`
- Redis as internal Compose service `redis:6379`

Before starting Compose, create a root `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

## Scripts

```bash
npm run dev      # Start backend with tsx watch
npm run build    # Compile TypeScript into dist/
npm run start    # Run compiled backend from dist/server.js
```

## API Endpoints

Base URL: `http://localhost:5050`

| Method   | Endpoint                          | Description                                               |
| -------- | --------------------------------- | --------------------------------------------------------- |
| `GET`    | `/api/health`                     | Health check with status, timestamp, and uptime           |
| `GET`    | `/api/assignments`                | List assignments without generated paper body             |
| `GET`    | `/api/assignments/:id`            | Fetch assignment, using Redis cached paper when available |
| `POST`   | `/api/assignments`                | Create assignment and enqueue generation job              |
| `POST`   | `/api/assignments/:id/regenerate` | Clear previous paper/cache and regenerate                 |
| `DELETE` | `/api/assignments/:id`            | Delete assignment and cache entry                         |
| `POST`   | `/api/assignments/upload`         | Upload source file with form field `file`                 |
| `GET`    | `/api/assignments/:id/pdf`        | Download generated paper as PDF                           |

## File Uploads

Maximum file size: `10MB`.

Accepted MIME types:

- `application/pdf`
- `image/png`
- `image/jpeg`
- `image/jpg`
- `application/msword`
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- `text/plain`

Uploaded files are stored in `backend/uploads/` during runtime.

## Generation Flow

```mermaid
sequenceDiagram
    participant UI as Frontend
    participant API as Express API
    participant DB as MongoDB
    participant Q as BullMQ / Redis
    participant W as Worker
    participant AI as Gemini
    participant WS as WebSocket

    UI->>API: POST /api/assignments
    API->>DB: Create assignment
    API->>Q: Enqueue generation job
    API-->>UI: Created assignment
    W->>Q: Process job
    W->>WS: Broadcast progress
    W->>AI: Generate paper
    AI-->>W: Generated content
    W->>DB: Save generated paper
    W->>Q: Cache paper in Redis
    W->>WS: Broadcast completed
```

## WebSocket Protocol

Endpoint:

```text
ws://localhost:5050/ws
```

Subscribe to an assignment:

```json
{ "type": "subscribe", "assignmentId": "assignment-id" }
```

Unsubscribe:

```json
{ "type": "unsubscribe", "assignmentId": "assignment-id" }
```

Generation events:

- `generation:started`
- `generation:progress`
- `generation:completed`
- `generation:failed`

## Validation

Run before submission:

```bash
npm run build
```

## Troubleshooting

### `GEMINI_API_KEY` is missing

Add the key to `backend/.env` for manual development or root `.env` for Docker Compose.

### Redis is unavailable

BullMQ requires Redis for generation jobs. Start Redis or verify `REDIS_URL`.

### MongoDB connection fails

Start MongoDB or update `MONGODB_URI` to point to a reachable instance.

### CORS error

The backend currently allows `http://localhost:3000` and `http://127.0.0.1:3000`. Update `src/server.ts` if using another frontend origin.
