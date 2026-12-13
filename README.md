# MVC Todoist in TypeScript

A TypeScript Express + Mongoose REST API implementing a Todoist-style task manager with Kafka event consumers and Redis caching.

## Stack
- **Runtime:** Node.js + TypeScript (`tsx`)
- **Framework:** Express 5
- **Database:** MongoDB (Mongoose 9)
- **Messaging / Cache:** Apache Kafka (`kafkajs`), Redis (`redis`)
- **Auth:** JWT (`jsonwebtoken`) + `bcrypt` / `bcryptjs`

## Project Structure
- `server.ts` — Express server entry point
- `config/` — Database, Kafka, and Redis configuration
- `models/` — Mongoose schemas
- `controllers/` — Request handlers
- `services/` — Business logic
- `routes/` — API route definitions
- `middleware/` — Auth and request middleware
- `consumers/` — Kafka consumers (`task`, `user`, `project`, `section`, `comment`, `label`)
- `scripts/` — Maintenance scripts (`cleanupLegacyCounters.ts`)
- `utils/` — Shared helpers

## Scripts
```bash
npm install
npm run dev          # Start API server in watch mode
npm start            # Start API server
npm run consumer     # Start task Kafka consumer
npm run format       # Format codebase with Prettier
```

Configure environment variables in `.env` (not tracked in Git) before running.
