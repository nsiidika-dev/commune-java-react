# Commune

A community management platform built with Spring Boot (Java 21) and React (TypeScript).

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Java | 21+ | [Download](https://adoptium.net/) |
| Maven | 3.9+ | Bundled via `./mvnw` wrapper |
| Node.js | 18+ | [Download](https://nodejs.org/) |
| PostgreSQL | 16+ | Or Docker (see below) |

---

## First-time setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd commune-java-react
```

### 2. Create the database

**Option A — Docker (recommended, no PostgreSQL install needed)**

```bash
docker compose up postgres -d
```

This starts a PostgreSQL 16 container with:
- Host: `localhost:5432`
- Database: `commune`
- User: `commune`
- Password: `commune`

Data is persisted in the `postgres_data` Docker volume between restarts.

**Option B — Local PostgreSQL**

```sql
-- Run in psql as a superuser (e.g. postgres) using Kingsley@76
CREATE USER commune WITH PASSWORD 'commune';
CREATE DATABASE commune OWNER commune;
```

### 3. Configure environment variables

Copy the example env file and edit it:

```bash
cp .env.example .env
```

Open `.env` and set at minimum:

```dotenv
DB_URL=jdbc:postgresql://localhost:5432/commune
DB_USER=commune
DB_PASS=commune

# Generate a secure random string (minimum 32 characters)
JWT_SECRET=replaceWithAtLeast256BitRandomSecret

CORS_ORIGINS=http://localhost:5173
APP_BASE_URL=http://localhost:8080
```

> **JWT_SECRET** must be at least 256 bits (32 characters). You can generate one with:
> ```bash
> openssl rand -hex 32
> ```

### 4. Run database migrations

The backend uses **Liquibase** and runs migrations automatically on startup. No manual SQL is needed — just make sure the database is reachable before starting the backend.

### 5. Start the backend

```bash
cd backend
./mvnw spring-boot:run
```

On Windows:
```bash
cd backend
mvnw.cmd spring-boot:run
```

The backend starts on **http://localhost:8080**. On first run, Liquibase will create all tables and indexes automatically.

To confirm it's healthy:
```
http://localhost:8080/actuator/health
```

### 6. Install frontend dependencies

```bash
cd frontend
npm install
```

### 7. Start the frontend

```bash
npm run dev
```

The frontend starts on **http://localhost:5173** and proxies all `/api` requests to the backend.

### 8. Open the app

Navigate to **http://localhost:5173** and create an account.

---

## Running subsequently

Once everything is set up, starting the app is three commands (from the project root):

**Terminal 1 — Database** (skip if already running)
```bash
docker compose up postgres -d
```

**Terminal 2 — Backend**
```bash
cd backend && ./mvnw spring-boot:run
```

**Terminal 3 — Frontend**
```bash
cd frontend && npm run dev
```

---

## Running with Docker (full stack)

To run the backend and database together in Docker:

```bash
docker compose up --build
```

Then start the frontend locally as usual (`npm run dev` in `frontend/`), since Vite's hot-reload works best outside of Docker.

To stop everything:
```bash
docker compose down
```

To also delete the database volume (full reset):
```bash
docker compose down -v
```

---

## Running the frontend tests

```bash
cd frontend
npx vitest run
```

---

## Project structure

```
commune-java-react/
├── backend/                  # Spring Boot API
│   ├── src/main/java/        # Application source
│   └── src/main/resources/
│       ├── application.yml   # App configuration
│       └── db/changelog/     # Liquibase migrations
├── frontend/                 # React + TypeScript
│   ├── src/
│   │   ├── api/              # Axios API clients
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # Auth context
│   │   ├── hooks/            # Custom hooks
│   │   └── pages/            # Page components
│   └── vitest.config.ts      # Test configuration
├── docker-compose.yml        # PostgreSQL + backend services
└── .env.example              # Environment variable template
```

---

## Default ports

| Service | Port |
|---------|------|
| Frontend (Vite) | 5173 |
| Backend (Spring Boot) | 8080 |
| PostgreSQL | 5432 |
