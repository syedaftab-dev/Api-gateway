# Obsidian Gateway

Obsidian Gateway is a full-stack API gateway that centralizes traffic management for backend services. Developers register upstream servers and API routes through a dashboard, receive a gateway API key, and configure caching, rate limiting, and load balancing without changing their upstream applications.

The platform also provides request logs and traffic analytics, with developer-level visibility and administrator-level monitoring across all users.

## Features

- **API management** with a dashboard for creating, updating, and deleting gateway configurations.
- **API key authentication** for client requests using the `x-api-key` header.
- **Two-level rate limiting** with a global per-key limit and configurable per-route limits.
- **Response caching** in Redis with configurable expiration times per route.
- **Load balancing** across healthy upstream servers using round-robin selection.
- **Periodic health checks** that identify available backend targets.
- **Observability** with request status, response time, cache hits and misses, selected backends, and errors.
- **Role-based access** through JWT-authenticated developer and administrator dashboards.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router, Recharts, Lucide |
| Backend | Node.js, Express 5, Axios |
| Database | MongoDB, Mongoose |
| Caching and rate limiting | Upstash Redis, ioredis |
| Asynchronous logging | Upstash QStash |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Deployment | Render, with separate frontend and backend web services |

## System architecture

```mermaid
flowchart LR
    User[Developer / Admin] --> UI[React dashboard]
    UI --> Frontend[Frontend Express server]
    Frontend -->|Management API and logs| Management
    Client[API client] -->|Request + x-api-key| Gateway

    subgraph Backend[Backend Express server]
        Management[Management API]
        Gateway[Gateway proxy]
        Ingest[Log ingestion endpoint]
        Health[Scheduled health checker]
    end

    Management --> Mongo[(MongoDB)]
    Gateway -->|Gateway configuration| Mongo
    Gateway -->|Limits, cache, target selection| Redis[(Upstash Redis)]
    Gateway -->|Forward request| Targets[Upstream API servers]
    Targets -->|Response| Gateway
    Gateway -->|Publish request log| QStash[Upstash QStash]
    QStash -->|Signed webhook| Ingest
    Ingest --> Mongo

    Health -->|GET target URL| Targets
    Health -->|Health status| Redis
```

The backend exposes two main interfaces.

- **Management API** (`/auth`, `/dev`, `/logs`) handles user accounts, gateway configuration, and analytics. Protected management endpoints require a JWT.
- **Gateway proxy** (`/gateway/*`) accepts application traffic, validates the API key, applies route policies, and forwards the request to a registered backend.

MongoDB stores users, configurations, and persisted request logs. Redis holds rate-limit counters, cached responses, target health status, and load-balancing state. QStash delivers log events asynchronously to the signed ingestion webhook.

### Request lifecycle

```mermaid
flowchart TD
    Start[Incoming gateway request] --> Key{Valid API key?}
    Key -->|No| RejectKey[400 or 401]
    Key -->|Yes| Route{Configured path?}
    Route -->|No| RejectRoute[404]
    Route -->|Yes| Limit{Both rate limits satisfied?}
    Limit -->|No| RejectLimit[429]
    Limit -->|Yes| Cache{Cache enabled and hit?}
    Cache -->|Yes| Cached[Prepare cached response]
    Cache -->|No| Healthy{Healthy target available?}
    Healthy -->|No| Unavailable[503]
    Healthy -->|Yes| Forward[Forward to selected upstream]
    Forward -->|Success| Store[Cache response if enabled]
    Forward -->|Failure| Error[500]
    Store --> Response[Prepare upstream response]
    RejectKey & RejectRoute & RejectLimit & Unavailable & Error & Cached & Response --> Log[Publish request log]
    Log --> Send[Send HTTP response]
```

1. Resolve the incoming API key to its configuration in MongoDB.
2. Match the request path exactly against the gateway's configured routes.
3. Apply the global limit of **50 requests per minute per API key**, followed by the configured per-route limit. Both counters use a 60-second window.
4. Return a cached response when available and caching is enabled.
5. On a cache miss, select a healthy upstream using a Redis-backed round-robin counter.
6. Forward the HTTP method, query parameters, body, and request headers to the selected backend. The `Host` and `x-api-key` headers are removed before forwarding.
7. Cache successful responses when enabled and publish a request log. Rejected and failed requests also generate logs.

## Getting started

### Prerequisites

- Node.js 20.19 or later (Node.js 22 or 24 recommended) and npm.
- MongoDB or a MongoDB Atlas connection URI.
- An Upstash Redis instance and QStash credentials.
- A publicly reachable backend URL for end-to-end QStash log delivery.

### 1. Configure the backend

Create `Backend/.env` with your own credentials. The backend loads this file at startup.

```dotenv
PORT=3000
MONGO_URI=mongodb://localhost:27017/obsidian_gateway
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin@example.com
UPSTASH_REDIS_REST_URL=https://your-redis-host.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-credential
QSTASH_TOKEN=your-qstash-token
QSTASH_CURRENT_SIGNING_KEY=your-current-signing-key
QSTASH_NEXT_SIGNING_KEY=your-next-signing-key
BACKEND_URL=https://your-public-backend-url
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:8080
```

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend listening port (default `3000`). |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret for signing and verifying JWTs. |
| `ADMIN_EMAIL` | Email assigned the administrator role at signup. |
| `UPSTASH_REDIS_REST_URL` | URL used to extract the Redis hostname. |
| `UPSTASH_REDIS_REST_TOKEN` | Credential passed as the password for the TLS Redis connection. Use a credential compatible with your Redis instance. |
| `QSTASH_TOKEN` | Authorizes publishing log messages. |
| `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY` | Verify signed log ingestion requests. |
| `QSTASH_URL` | Optional custom QStash service URL. |
| `BACKEND_URL` | Public backend base URL for the `/logs/ingest` webhook. |
| `ALLOWED_ORIGINS` | Comma-separated frontend origins allowed by CORS. |

Local gateway requests can use `localhost`. Use a reachable deployment or a development tunnel for QStash to deliver logs to your backend.

Keep actual credentials out of Git. The root `.env.example` belongs to the earlier pipeline. Add `Backend/.env` to `.git/info/exclude` locally before staging changes, as the current ignore rules leave it eligible for tracking.

### 2. Start the backend

From the repository root, run the following in a terminal.

```bash
cd Backend
npm ci
npm start
```

The backend listens at `http://localhost:3000` by default. Check that its HTTP server responds.

```bash
curl http://localhost:3000/health
```

Expected response

```json
{ "status": "ok" }
```

Wait for the MongoDB connection and initial health checks to finish before using the gateway.

### 3. Start the frontend

The frontend server serves the React application and forwards management requests to the backend. Run the following from the repository root in a second terminal.

```bash
cd frontend
npm ci
npm run build
BACKEND_URL=http://localhost:3000 npm start
```

In Windows PowerShell, use `$env:BACKEND_URL = 'http://localhost:3000'` followed by `npm.cmd start`. If PowerShell blocks npm scripts, use `npm.cmd` for the other npm commands as well.

Open [http://localhost:8080](http://localhost:8080) and sign up for a developer account.

For frontend hot reload, run `npm run dev` and open `http://localhost:5173`. The existing [Vite proxy configuration](frontend/vite.config.js) points to a hosted backend. Set its proxy targets to `http://localhost:3000` for local backend development.

## API reference

All endpoints are relative to the backend base URL (for example, `http://localhost:3000`).

### Authentication

| Method | Endpoint | Request body | Description |
| --- | --- | --- | --- |
| POST | `/auth/signup` | `email`, `password` | Create a user account. |
| POST | `/auth/signin` | `email`, `password` | Return a JWT, user ID, and role. |

Protected management endpoints require the following header. Tokens expire after seven days.

```http
Authorization: Bearer <jwt>
```

### Gateway configuration

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/dev/apis` | List gateway configurations owned by the signed-in user. |
| GET | `/dev/apis/all` | List configurations across all users (admin only). |
| POST | `/dev/api` | Create a gateway and return its generated `apikey`. |
| GET | `/dev/api/:apikey` | Retrieve one gateway configuration. |
| PUT | `/dev/api/:apikey` | Replace its targets and route configuration. |
| DELETE | `/dev/api/:apikey` | Delete a gateway configuration. |

Developers can retrieve, update, and delete their own configurations. Administrators can also retrieve, update, and delete configurations across users.

#### Example gateway configuration

Use the following JSON body when creating or updating a gateway.

```json
{
  "targets": ["http://localhost:5004", "http://localhost:5005", "http://localhost:5006"],
  "routes": [
    { "path": "/users", "cache": true, "cacheTTL": 60, "rateLimit": 10 },
    { "path": "/health", "cache": false, "rateLimit": 20 }
  ]
}
```

| Field | Description |
| --- | --- |
| `targets` | One or more upstream server base URLs. |
| `routes[].path` | Exact request path after the `/gateway` prefix. |
| `routes[].cache` | Enable response caching (API default `false`). |
| `routes[].cacheTTL` | Cache expiration in seconds (default `60`). |
| `routes[].rateLimit` | Maximum requests per minute for the route (default `100`, subject to the global limit of `50`). |

The creation response contains `message` and `apikey`. Save the returned API key to make gateway requests.

### Gateway proxy

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| Any | `/gateway/{path}` | `x-api-key: <apikey>` | Apply configured route policies and forward the request. |

Example request for the `/users` route configured above.

```bash
curl http://localhost:3000/gateway/users \
  -H "x-api-key: YOUR_GENERATED_API_KEY"
```

The selected backend receives `/users`, with the `/gateway` prefix removed. Query parameters and the request body are passed through on cache misses.

| HTTP status | Meaning |
| --- | --- |
| `200` | Successful upstream or cached response. Other successful upstream statuses are returned on cache misses. |
| `400` | Missing API key. |
| `401` | Invalid API key. |
| `404` | Request path is absent from the gateway configuration. |
| `429` | Global or per-route rate limit exceeded. |
| `503` | No registered upstream target is marked healthy. |
| `500` | The forwarding request or gateway operation failed. |

### Logs, analytics, and health

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/logs` | JWT | Return up to 50 newest logs, scoped to the developer or across users for an admin. |
| GET | `/logs/stats` | JWT | Return `total`, `errors`, `cacheHits`, and `cacheMiss` counts for the caller's scope. |
| GET | `/logs/users` | Admin JWT | Return a directory of user IDs and email addresses. |
| POST | `/logs/ingest` | Signed QStash webhook | Verify `upstash-signature` and persist the delivered log. |
| GET | `/health` | Public | Return HTTP liveness status. |

## Try the gateway locally

The repository includes mock upstream servers for testing caching and load balancing without a separate application. With backend dependencies installed, start them in another terminal.

```bash
cd Backend
node src/dummy.js
```

1. Sign up and sign in through the dashboard, then create a gateway using the three dummy targets in the example configuration.
2. Restart the backend to run health checks immediately, or wait for the next 15-minute check. Targets become eligible for traffic once marked `UP`.
3. Copy the generated API key and call `/gateway/users` twice. With caching enabled, the second request should return the cached response during its TTL.
4. To observe load balancing, disable caching and repeat requests to see responses from different healthy mock servers.
5. Exceed the configured per-route limit within one minute to observe a `429` response.
6. With QStash logging configured, inspect the gateway's traffic and cache statistics after log events are delivered.

## Data storage and observability

| MongoDB model | Stored information |
| --- | --- |
| `User` | Email, bcrypt password hash, and `dev` or `admin` role. |
| `ApiConfig` | API key, owner ID, upstream targets, and route policies. |
| `Log` | API key, user ID, path, method, status, cache status, selected backend, response time, IP, timestamp, and error details. |

| Redis key pattern | Purpose |
| --- | --- |
| `ratelimit:<apikey>` | Global per-key request counter. |
| `ratelimit:<apikey>:<path>` | Per-route request counter. |
| `cache:<apikey>:<path>` | Cached response body with route-specific TTL. |
| `health:<apikey>:<target>` | Latest upstream health status. |
| `lb:<apikey>` | Round-robin counter for target selection. |

The dashboard visualizes request totals, errors, cache performance, and recent traffic. Developers can inspect individual gateways. Administrators can inspect global logs, user-level traffic, and the user directory.

## Project structure

```text
.
├── Backend/
│   ├── src/
│   │   ├── index.js           Backend entry point and route mounting
│   │   ├── routes/            Authentication, gateway, API management, logs
│   │   ├── middleware/        JWT verification, caching, rate limits
│   │   ├── models/            MongoDB schemas
│   │   ├── config/            MongoDB and Redis connections
│   │   ├── utils/             Health checks, load balancing, config normalization
│   │   ├── kafka/             QStash publisher and signed webhook consumer
│   │   └── dummy.js           Mock upstream servers
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/             Developer and administrator dashboards
│   │   ├── components/        Gateway wizard, charts, logs, shared UI
│   │   ├── context/           Authentication state
│   │   ├── services/          REST API client and local storage
│   │   └── App.jsx            Application routing
│   ├── server.js              Static server and management API proxy
│   ├── vite.config.js         Frontend development server
│   └── package.json
├── render.yaml                Render deployment blueprint
├── PROJECT_KNOWLEDGE_BASE.md  Extended project design notes
└── README.md
```

The `kafka/` directory retains its original name, though the current publisher and consumer use Upstash QStash. The root `src/`, `scripts/`, and `data/` directories contain earlier chatbot pipeline scaffolding and are outside the running gateway application.

## Deployment

The [Render blueprint](render.yaml) defines two Node.js web services.

| Service | Root directory | Build command | Start command |
| --- | --- | --- | --- |
| `api-gateway-backend` | `Backend` | `npm install` | `node src/index.js` |
| `api-gateway-frontend` | `frontend` | `npm install && npx vite build` | `node server.js` |

1. Provision MongoDB, Upstash Redis, and QStash credentials.
2. Create both Render services using `render.yaml` and populate the backend environment variables.
3. Set the backend service's `BACKEND_URL` to its own public URL so QStash can deliver events to `/logs/ingest`. The blueprint wires `BACKEND_URL` to the frontend automatically, and the backend also requires its own value.
4. Set `ALLOWED_ORIGINS` to the deployed frontend's origin.
5. Confirm `/health` responds, then test signup, gateway creation, a proxied request, and log delivery.

Clients should send gateway traffic directly to the backend service's `/gateway` route. The production frontend server proxies `/auth`, `/dev`, and `/logs` for dashboard requests.

## Implementation notes

- Health checks send `GET` to each target base URL at startup and every 15 minutes. A target becomes healthy on HTTP 200. Newly registered targets may return `503` until a check succeeds.
- Responses are cached by API key and exact path, with cache hits returned as HTTP 200. Enable caching for responses that are safe to share for the entire route, such as public GET endpoints. Query parameters, HTTP methods, and user-specific authorization are absent from the cache key.
- The global 50-request limit applies even when a configured route limit is higher.
- Axios forwarding failures are currently mapped to HTTP 500. Log events arrive asynchronously, and the dashboard's log queries return at most 50 recent results.
- The repository includes a mock upstream for manual verification. The backend package's test script is a placeholder.

For extended design background, see [PROJECT_KNOWLEDGE_BASE.md](PROJECT_KNOWLEDGE_BASE.md).
