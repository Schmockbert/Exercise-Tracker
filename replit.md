# Exercise Tracker

## Overview

A self-hosted exercise tracking web application with Material Design inspired UI. Track workouts with flexible metric types: count (reps), duration (seconds), or interval+duration (e.g. plank sets).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React + Vite + TailwindCSS
- **Charts**: Recharts
- **State management**: TanStack React Query
- **Routing**: Wouter
- **Build**: esbuild (CJS bundle for server), Vite (static frontend)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (serves static frontend in prod)
│   └── exercise-tracker/   # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── Dockerfile              # Multi-stage Docker build
├── docker-compose.yml      # Docker Compose with PostgreSQL for self-hosting
├── docker-entrypoint.sh    # Container startup script (runs migrations)
└── scripts/                # Utility scripts
```

## Features

- **Home screen**: Grid of all exercise types with metric type badges
- **Exercise detail**: Bar chart of daily aggregated stats + recent log list
- **Metric types**: 
  - `count` - track reps (pushups, squats, pull-ups)
  - `duration` - track duration in seconds (running, holds)
  - `interval_duration` - track both sets and duration per set (planks)
- **Create exercises**: Define custom exercises with any metric type
- **Log workouts**: Log reps, duration, notes, and date/time
- **Delete logs**: Remove individual log entries
- **Delete exercises**: Remove exercises and all their history

## API Endpoints

All routes under `/api`:
- `GET /api/exercises` — list all exercises
- `POST /api/exercises` — create exercise
- `GET /api/exercises/:id` — get exercise
- `DELETE /api/exercises/:id` — delete exercise
- `GET /api/exercises/:id/logs` — list logs (last 100)
- `POST /api/exercises/:id/logs` — log a workout
- `GET /api/exercises/:id/daily-stats` — aggregated daily stats for chart
- `DELETE /api/logs/:logId` — delete a log entry

## Database Schema

### exercises
- `id` serial PK
- `name` text
- `description` text nullable
- `metric_type` enum: count|duration|interval_duration
- `unit` text nullable (display label, e.g. "reps")
- `created_at` timestamp

### exercise_logs
- `id` serial PK
- `exercise_id` FK → exercises (cascade delete)
- `count` integer nullable (reps/sets)
- `duration_seconds` integer nullable
- `note` text nullable
- `logged_at` timestamp

## Docker Self-Hosting

Build and run with Docker Compose (includes persistent PostgreSQL):

```bash
docker-compose up -d
```

The app will be available at `http://localhost:3000`.

Data is persisted in a named Docker volume `postgres_data`.

To rebuild after changes:
```bash
docker-compose up -d --build
```

## Development

```bash
pnpm install
pnpm --filter @workspace/db run push    # Set up DB schema
pnpm --filter @workspace/api-spec run codegen  # Generate API client
# Start services:
# API server starts automatically via workflow
# Frontend starts automatically via workflow
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- Run `pnpm run typecheck` for full check across all packages
- `pnpm run typecheck:libs` runs `tsc --build` for the composite libs

## Default Exercises (Seeded)

- Push-ups (count, reps)
- Squats (count, reps)
- Pull-ups (count, reps)
- Plank (interval_duration)
- Running (duration, seconds)
