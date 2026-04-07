# Promo Codes REST API

REST API for promo code management system with activation tracking.

## Tech Stack

- **Node.js** v22+ / TypeScript
- **Express** - HTTP server
- **PostgreSQL** - Database
- **Drizzle ORM** - Type-safe queries
- **Zod** - Request validation
- **Docker Compose** - Local PostgreSQL

## Features

- Create promo codes with discount %, activation limits, expiration dates
- List all promo codes with current activation counts
- Activate promo codes by email (once per email per code)
- Atomic activation with race condition protection (row-level locking)
- Validation: expiry, limits, duplicates, format constraints

## Prerequisites

- Node.js 22.x+
- Docker & Docker Compose
- npm

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Start PostgreSQL
docker-compose up -d

# Run migrations
npm run db:migrate

# Start development server
npm run dev
```

Server runs on `http://localhost:3000`

## API Documentation

### 1. Create Promo Code

```http
POST /promocodes
Content-Type: application/json

{
  "code": "SUMMER2026",
  "discount": 15,
  "max_activations": 100,
  "expires_at": "2026-12-31T23:59:59.000Z"
}
```

**Response 201:**

```json
{
  "id": 1,
  "code": "SUMMER2026",
  "discount": 15,
  "max_activations": 100,
  "current_activations": 0,
  "expires_at": "2026-12-31T23:59:59.000Z",
  "created_at": "2026-04-07T10:00:00.000Z"
}
```

**Validation:**

- `code`: 1-50 uppercase alphanumeric
- `discount`: 0-100 integer
- `max_activations`: positive integer or null (unlimited)
- `expires_at`: ISO 8601, future date

**Error 400:**

```json
{
  "error": "Validation failed",
  "details": [
    { "path": ["discount"], "message": "Too big: expected number to be <=100" }
  ]
}
```

### 2. List Promo Codes

```http
GET /promocodes
```

**Response 200:**

```json
[
  {
    "id": 1,
    "code": "SUMMER2026",
    "discount": 15,
    "max_activations": 100,
    "current_activations": 23,
    "expires_at": "2026-12-31T23:59:59.000Z",
    "created_at": "2026-04-07T10:00:00.000Z"
  }
]
```

Ordered by creation date (newest first).

### 3. Activate Promo Code

```http
POST /activations
Content-Type: application/json

{
  "code": "SUMMER2026",
  "email": "user@example.com"
}
```

**Response 200:**

```json
{
  "activation": {
    "id": 1,
    "promocode_id": 1,
    "email": "user@example.com",
    "activated_at": "2026-04-07T10:15:00.000Z"
  },
  "discount": 15
}
```

**Rules:**

- Promo code must exist
- Must not be expired
- Activation limit not exceeded (if set)
- Email can activate each code only once

**Errors:**

- `404`: "Promo code not found"
- `400`: "Email already used this promo code"
- `400`: "Activation limit reached"
- `400`: "Promo code has expired"

## Database Schema

### `promocodes`

| Column              | Type        | Constraints             |
| ------------------- | ----------- | ----------------------- |
| id                  | serial      | PRIMARY KEY             |
| code                | varchar(50) | UNIQUE, NOT NULL        |
| discount            | integer     | NOT NULL                |
| max_activations     | integer     | nullable                |
| current_activations | integer     | DEFAULT 0, NOT NULL     |
| expires_at          | timestamp   | NOT NULL                |
| created_at          | timestamp   | DEFAULT now(), NOT NULL |

### `activations`

| Column       | Type         | Constraints             |
| ------------ | ------------ | ----------------------- |
| id           | serial       | PRIMARY KEY             |
| promocode_id | integer      | FK → promocodes(id)     |
| email        | varchar(255) | NOT NULL                |
| activated_at | timestamp    | DEFAULT now(), NOT NULL |

**Constraint:** `UNIQUE(promocode_id, email)` prevents duplicate activations.

## Implementation Notes

### Concurrency Protection

Activation uses `SELECT ... FOR UPDATE` within a transaction to prevent race conditions.
When multiple users compete for the last activation slot, exactly one succeeds.

### Error Handling

- **Validation errors (Zod)**: 400 with field details
- **Not found**: 404
- **Unexpected**: 500

All errors return `{ error: "message" }` format.

## Project Structure

```
src/
├── db/
│   ├── schema.ts          - Drizzle schema
│   ├── connection.ts      - DB client
│   └── migrate.ts         - Migration runner
├── services/              - Business logic
├── routes/                - HTTP endpoints
├── validators/            - Zod schemas
├── lib/env/               - Env validation
└── index.ts               - App entry
```

## Scripts

```bash
npm run dev          # Start dev server with auto-reload
npm run db:generate  # Generate migration from schema
npm run db:migrate   # Apply pending migrations
```

## Testing Examples

```bash
# Create promo code
curl -X POST http://localhost:3000/promocodes \
  -H "Content-Type: application/json" \
  -d '{
    "code": "WELCOME10",
    "discount": 10,
    "max_activations": 100,
    "expires_at": "2027-12-31T23:59:59.000Z"
  }'

# List all
curl http://localhost:3000/promocodes | jq

# Activate
curl -X POST http://localhost:3000/activations \
  -H "Content-Type: application/json" \
  -d '{"code": "WELCOME10", "email": "user@example.com"}'

# Test duplicate (should fail)
curl -X POST http://localhost:3000/activations \
  -H "Content-Type: application/json" \
  -d '{"code": "WELCOME10", "email": "user@example.com"}'
```

## Environment Variables

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/promo_codes
PORT=3000
```

## Design Decisions & Simplifications

This is a test task with a 3-day timeline. Several simplifications were made appropriate for scope:

**Not Implemented (per task requirements or scope):**

- Authentication/authorization (excluded from requirements)
- Automated tests (manually tested all edge cases)
- Pagination (returns all promo codes)
- Rate limiting
- Advanced logging (console only)

**Production Additions:**

_Infrastructure:_

- Cache for popular promo codes
- Health check endpoints

_Code Quality:_

- Comprehensive test coverage
- Custom error classes with codes
- Structured logging
- Error tracking
- API versioning
- OpenAPI/Swagger docs

_Security:_

- JWT authentication
- Rate limiting (per IP/user)
- CORS configuration

_Features:_

- Promo code deactivation
- Admin analytics dashboard
- Bulk operations
- Usage reporting
- Webhooks for events

The current implementation prioritizes correctness (race condition handling, validation, atomic operations) while maintaining simple architecture suitable for extension.

## Cleanup

```bash
# Stop dev server
Ctrl+C

# Stop PostgreSQL
docker-compose down

# Remove all data (fresh start)
docker-compose down -v
```
