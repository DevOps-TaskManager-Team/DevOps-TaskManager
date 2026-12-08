# DevOps Task Manager

A Task Manager REST API built with Node.js 24 and Express.

## Requirements

- Docker Desktop with Docker Compose
- Git

## Run with Docker Compose

Build and start the application:

```bash
docker compose up -d --build
```

Check container status and health:

```bash
docker compose ps
docker compose logs -f app
```

The API is available at:

- Application: http://localhost:3000
- Health check: http://localhost:3000/health

To use another host port, set `APP_PORT` before starting Compose:

PowerShell:
```powershell
$env:APP_PORT=3001
docker compose up -d --build
```

Stop the application:

```bash
docker compose down
```

## Build and run without Compose

```bash
docker build -t devops-taskmanager:local .
docker run --rm -p 3000:3000 devops-taskmanager:local
```

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Welcome message |
| GET | `/health` | Application health |
| GET | `/tasks` | List tasks |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

## Docker hardening and performance

- Multi-stage image: production dependencies are installed separately from the runtime image.
- BuildKit npm cache: avoids downloading unchanged packages on every build.
- `npm ci --omit=dev`: reproducible installation of production dependencies only.
- Non-root runtime user (`node`).
- Read-only container filesystem with a small temporary filesystem at `/tmp`.
- All Linux capabilities dropped and privilege escalation disabled.
- Container memory and CPU limits.
- Docker health check against `/health`.
- `.dockerignore` reduces the build context.

## Tests

Run the Node.js test suite locally:

```bash
npm ci
npm test
```

## Data note

Tasks are currently stored in memory. They are reset when the application restarts; persistent storage requires a database or volume-backed data layer.
