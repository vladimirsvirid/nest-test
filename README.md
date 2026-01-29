# NestJS Microservices Demo (gRPC + Kafka + GraphQL + CQRS + Postgres + Redis)

Monorepo with three services:

- **Auth Service** (`apps/auth`): HTTP (register/login) + **gRPC** `ValidateUser(token)` for other services, **PostgreSQL** (users table), **Redis** (token sessions).
- **Tickets Service** (`apps/tickets`): **GraphQL** API + **CQRS** (ticket reservation), **PostgreSQL** (events, tickets tables), **Redis** cache for `tickets(eventId)` query, **Kafka** producer `ticket.reserved`.
- **Notifications Service** (`apps/notifications`): **Kafka** consumer `ticket.reserved`, **Redis** email cache, fetches email via **Auth gRPC** and logs: `Email sent to user <email> for ticket <id>.`

## Prerequisites

- Node.js 20+
- Docker + Docker Compose

## Run Infrastructure (Postgres/Redis/Kafka)

```bash
docker compose up -d
```

Optional: Kafka UI available at `http://localhost:8080`

## Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your database credentials if needed. Default values work with Docker Compose setup.

## Install Dependencies

```bash
npm install
```

## Run Database Migrations

```bash
npm run migration:run:auth
npm run migration:run:tickets
```

## Run Services (3 terminals)

**Terminal 1 - Auth Service:**
```bash
npm run start:auth:dev
```

**Terminal 2 - Tickets Service:**
```bash
npm run start:tickets:dev
```

**Terminal 3 - Notifications Service:**
```bash
npm run start:notifications:dev
```

## Demo Flow

### 1) Register + Login (Auth HTTP)

```bash
curl -s -X POST http://localhost:3001/auth/register \
  -H 'content-type: application/json' \
  -d '{"email":"user@example.com","password":"password"}'
```

```bash
TOKEN=$(curl -s -X POST http://localhost:3001/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"user@example.com","password":"password"}' | node -p "JSON.parse(require('fs').readFileSync(0,'utf8')).token")
echo "$TOKEN"
```

### 2) Create Event (Tickets GraphQL helper)

```bash
curl -s http://localhost:3002/graphql \
  -H 'content-type: application/json' \
  -d '{"query":"mutation { createEvent(name:\"Concert\", date:\"2030-01-01T20:00:00.000Z\") { id name date } }"}'
```

Copy the `eventId` from the response.

### 3) Reserve Ticket (Tickets GraphQL + Auth gRPC + CQRS + Kafka)

```bash
curl -s http://localhost:3002/graphql \
  -H "authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' \
  -d '{"query":"mutation { reserveTicket(eventId:\"<EVENT_ID>\", seat: 1) { id eventId seat status userId } }"}'
```

### 4) Observe Notification

In the `apps/notifications` logs, you should see:

```
Email sent to user user@example.com for ticket <id>.
```

### 5) Query Tickets (cached in Redis)

```bash
curl -s http://localhost:3002/graphql \
  -H 'content-type: application/json' \
  -d '{"query":"query { tickets(eventId:\"<EVENT_ID>\") { id seat status userId } }"}'
```

## Notes

- Kafka topic: `ticket.reserved`
- gRPC proto: `libs/contracts/grpc/auth.proto`
- Databases in Postgres container: `auth`, `tickets` (created automatically by init script)
- Redis: Use `localhost:6379` for local Redis, or `localhost:6380` for Docker Redis (see docker-compose.yml)

## Project Structure

```
apps/
  auth/          # Auth service (HTTP + gRPC)
  tickets/       # Tickets service (GraphQL + CQRS)
  notifications/ # Notifications service (Kafka consumer)
libs/
  contracts/     # Shared contracts (Kafka topics, gRPC proto)
```
