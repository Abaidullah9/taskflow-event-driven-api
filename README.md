# TaskFlow Event-Driven API

An event-driven **TypeScript, Express 5, and MongoDB** task and project management REST API designed around decoupled **Apache Kafka** domain consumers and **Redis** caching.

---

## Architecture & Engineering Highlights

- **Layered MVC + Service Architecture:** Clean separation across `routes/`, `controllers/`, `services/`, `models/`, and `utils/dtos/`.
- **Event-Driven Consumers:** Dedicated Kafka consumer workers (`consumers/`) for `task`, `user`, `project`, `section`, `comment`, and `label` events.
- **Auth & Security:** Stateless JWT authentication (`jsonwebtoken`), route-level authorization middleware (`middleware/authorizeMiddleware.ts`), and `bcrypt` / `bcryptjs` password hashing.
- **Centralized Error Handling & Formatting:** Async handler wrapper (`middleware/asyncHandler.ts`), shared response constants, and Prettier formatting rules.

---

## Tech Stack

| Category | Technologies |
|---|---|
| **Runtime & Language** | Node.js, TypeScript (`tsx`), ESM |
| **Web Framework** | Express 5 |
| **Database** | MongoDB, Mongoose 9 |
| **Event Streaming & Cache** | Apache Kafka (`kafkajs`), Redis (`redis`) |
| **Auth & Security** | JWT (`jsonwebtoken`), `bcrypt`, `bcryptjs` |

---

## Project Structure

```
├── server.ts                  # Express server entry point
├── config/                    # MongoDB, Kafka, and Redis connections
├── routes/                    # Domain routers (users, projects, sections, tasks, comments, labels)
├── controllers/               # Request parsing and HTTP responses
├── services/                  # Business logic and persistence orchestration
├── models/                    # Mongoose schemas
├── consumers/                 # Standalone Kafka event consumers per domain
├── middleware/                # Auth, authorization, asyncHandler, error middleware
├── scripts/                   # Maintenance scripts (cleanupLegacyCounters.ts)
└── utils/                     # DTOs, enums, and message constants
```

---

## Quick Start

```bash
npm install
```

Configure your local `.env` (MongoDB URI, Kafka brokers, Redis URL, JWT secret), then start the API and consumers:

```bash
npm run dev              # Start API server in watch mode
npm run consumer:task    # Start the task Kafka consumer
npm run consumer:user    # Start the user Kafka consumer
npm run format           # Format code with Prettier
```
