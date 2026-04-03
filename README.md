# DataPulse AI

Full-stack CSV analytics app: upload a spreadsheet, view auto-generated charts, and run streaming Gemini-powered analysis and follow-up chat.

## Stack

- **Frontend:** React 18, Vite, Chart.js, Framer Motion, pure CSS
- **Backend:** Node.js, Express, MySQL (mysql2), Multer, `compression`
- **AI:** Google Gemini via `@google/generative-ai` (`GEMINI_API_KEY`)

## Prerequisites

- Node.js 18+
- MySQL (e.g. XAMPP) running locally
- A [Google AI Studio](https://aistudio.google.com/apikey) API key

## Setup

### 1. Database

Create the schema (once):

```bash
cd server
cp .env.example .env
# Edit .env with your MySQL password if needed
node setupDB.js
```

### 2. Server

```bash
cd server
npm install
# Ensure .env has GEMINI_API_KEY and DB_* settings
npm run dev
```

Server default: `http://localhost:3001`  
Health check: `GET http://localhost:3001/api/health`

### 3. Client

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` (Vite proxies `/api` to the server).

## Environment variables (server)

| Variable         | Description                                        |
|-----------------|----------------------------------------------------|
| `GEMINI_API_KEY` | Required. Google Generative Language API key.      |
| `GEMINI_MODEL`   | Optional. Default `gemini-2.0-flash`.              |
| `PORT`           | Optional. Default `3001`.                          |
| `DB_*`           | MySQL connection (see `.env.example`).             |

**Note:** The model name `gemini-1.5-flash` (unversioned) is often rejected by the API with 404. Use the default or set `GEMINI_MODEL` to a model listed in the [official models doc](https://ai.google.dev/gemini-api/docs/models).

## API overview

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/upload` | Multipart field `csv` — parse CSV, return session + charts |
| `GET`  | `/api/analyse?sessionId=` | SSE stream of full analysis |
| `POST` | `/api/chat` | JSON `{ sessionId, question }` — SSE chat stream |
| `GET`  | `/api/history/:sessionId` | Chat messages for a session |
| `GET`  | `/api/sessions?limit=` | Recent sessions from MySQL |
| `GET`  | `/api/health` | Health check |

## What to test first

1. `GET /api/health` while the server is running.
2. Upload a small CSV; confirm preview, column type badges, and charts.
3. **Analyse Data** — streaming report without Gemini 404 (valid `GEMINI_API_KEY` and model).
4. Ask a follow-up question; confirm chat streams and history persists.
5. **Report** — download `.txt` after an assistant reply.
6. `GET /api/sessions` returns rows after uploads.

## Scripts

| Location | Command | Purpose |
|----------|---------|---------|
| `server` | `npm run dev` | Nodemon API server |
| `server` | `npm start` | Production-style server |
| `server` | `node setupDB.js` | Create DB + tables |
| `client` | `npm run dev` | Vite dev server |
| `client` | `npm run build` | Production build |

## License

MIT (adjust as needed for your project).
