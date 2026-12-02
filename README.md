# Fitness Partner Finder

A web app for finding a workout partner. Users fill in a fitness profile, get a ranked list of compatible people nearby, swipe to like or skip, chat in real time after a mutual match, and organise group activities. An AI coach built on OpenAI generates personal workout and nutrition plans.

**Stack:** Go · Gin · GORM · PostgreSQL · Redis · WebSocket · OpenAI API · React 19 · Vite · Tailwind CSS

## Features

- **Auth**: email + password, JWT access tokens and refresh tokens, email verification codes sent via Resend.
- **Profiles**: age, city, fitness level, sports, availability, weight/height, goal; avatar upload to Cloudinary with face-centred cropping.
- **Matching**: candidates are scored on fitness level (35%), shared sports (35%), age gap (15%) and availability (15%), limited to the user's city, with skipped users excluded. Optional filters by gender, age range and sport; results are cached in Redis and paginated.
- **Likes and matches**: swipe cards; a mutual like creates a match and sends a notification.
- **Real-time chat**: WebSocket messaging between matched users, with chat history and online status kept in Redis.
- **Activities**: create a group workout (sport, place, time, player limit), join it or leave it.
- **Notifications**: for matches, messages and activity updates.
- **AI coach**: workout plan, nutrition plan and free-form chat, all personalised from the user's profile. Rate-limited to 10 requests per 5 minutes per user through Redis.

## Architecture

```
cmd/api/            entry point: config, DI wiring, routes, graceful shutdown
internal/
  config/           environment-based configuration
  domain/           GORM models
  repository/       data access layer (interfaces + Postgres implementations)
  service/          business logic: auth, matching, chat, AI, email, uploads
  handler/          HTTP and WebSocket handlers
  middleware/       JWT auth, CORS, Redis rate limiter
pkg/
  database/         Postgres connection pool, auto-migrations, indexes
  cache/            Redis client
frontend/           React SPA (feature-sliced: app / pages / widgets / features / shared)
```

The backend follows a layered design (handler → service → repository) and depends on interfaces, so each layer can be swapped or mocked.

## Running locally

### Requirements
- Go 1.25+
- Node.js 20+
- Docker (for Postgres and Redis)

### 1. Start Postgres and Redis
```bash
docker compose up -d
```
Postgres is exposed on port `5433` and Redis on `6379`.

### 2. Configure the backend
Create a `.env` file in the project root:
```env
APP_PORT=8080
DB_HOST=localhost
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=fitness_app
REDIS_ADDR=localhost:6379

JWT_SECRET=replace-with-a-long-random-string
ALLOWED_ORIGINS=http://localhost:5173

# Optional integrations
OPENAI_API_KEY=          # AI coach
OPENAI_MODEL=gpt-4o-mini
CLOUDINARY_CLOUD_NAME=   # avatar uploads
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
RESEND_API_KEY=          # verification emails
```

### 3. Run the backend
```bash
go run ./cmd/api
```
Database tables are created automatically on start. Check the backend with `curl localhost:8080/health`.

### 4. Run the frontend
```bash
cd frontend
echo "VITE_API_URL=http://localhost:8080/api/v1" > .env
npm install
npm run dev
```
Open http://localhost:5173.

> **Note:** the WebSocket URL in `frontend/src/shared/hooks/useWebSocket.js` is hardcoded to the old production server. To use chat locally, change it to `ws://localhost:8080/api/v1/ws/chat`.

## API overview

All routes are under `/api/v1`. Everything except `/auth/*` requires an `Authorization: Bearer <token>` header.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/send-verification`, `/auth/verify-email` |
| Profile | `POST/PUT /profile`, `GET /profile/me`, `GET /profile/:user_id`, `POST /profile/avatar`, `GET /users/search` |
| Matching | `GET /match/suggestions`, `POST /likes/:user_id`, `POST /skip/:user_id`, `GET /matches`, `DELETE /matches/:match_id` |
| Chat | `GET /ws/chat?token=…` (WebSocket), `GET /chat/history/:user_id`, `GET /users/:user_id/online` |
| Activities | `POST/GET /activities`, `GET /activities/:id`, `GET /activities/my`, `GET /activities/joined`, `POST /activities/:id/join`, `DELETE /activities/:id/leave` |
| Notifications | `GET /notifications`, `PUT /notifications/:id/read`, `PUT /notifications/read-all` |
| AI | `GET /ai/workout-plan`, `GET /ai/nutrition-plan`, `POST /ai/chat` |

## Deployment

The backend ran on Railway (with managed Postgres and Redis) and the frontend on Vercel. Both deployments are currently offline.

## Authors

- [Dorkhan1](https://github.com/Dorkhan1)
- [Yerzhan1212](https://github.com/Yerzhan1212)
