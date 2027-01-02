# Nexus — Distributed Task Processing Platform

A production-oriented, fault-tolerant distributed task processing
platform built with Python, FastAPI, PostgreSQL and Redis Streams.

Nexus provides asynchronous job execution, automatic retries,
crash recovery, transactional event publishing, observability
and a secure operator dashboard.

![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql)
![Redis](https://img.shields.io/badge/Redis-Streams-DC382D?logo=redis)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)
![Tests](https://img.shields.io/badge/Tests-185%20Passed-brightgreen)
![CI](https://github.com/Kushalchavan/task_processing_platform/actions/workflows/ci.yml/badge.svg)

---

## Overview

Modern backend applications frequently need to execute
time-consuming operations outside the HTTP request lifecycle.

Examples include:

- Email and notification delivery
- Document processing
- AI inference workloads
- Report generation
- Data transformation
- Third-party API integrations

Executing these operations synchronously increases API latency,
reduces availability and makes failure recovery difficult.

Nexus addresses these challenges by decoupling job submission
from execution through a distributed, asynchronous processing
architecture.

The project focuses on practical backend engineering challenges:

- Reliable job submission
- Distributed worker coordination
- Database consistency
- Event-driven architecture
- Failure recovery
- Observability
- Containerized infrastructure
- Automated testing and delivery

The currently implemented task handler is `print_message`.
Additional workloads can be integrated through the task registry.

---

## Project Demonstration

An end-to-end demonstration of Nexus running locally,
showcasing asynchronous task processing, job management,
system health, observability and containerized infrastructure.



https://github.com/user-attachments/assets/627b9ef8-098d-475f-8a32-fe33ca86e3c6




## Key Features

### Asynchronous Task Processing

- REST API for submitting and retrieving jobs.
- Redis Streams for asynchronous message delivery.
- Consumer groups for distributed job consumption.
- Extensible task handler registry.
- Independent worker processes.
- Persistent job state in PostgreSQL.

### Reliability

- Transactional outbox pattern.
- Atomic job and outbox event persistence.
- Automatic retries with backoff.
- Delayed job scheduling.
- Worker crash recovery.
- Pending message recovery.
- Job execution leases.
- Fencing tokens to protect job state transitions.
- Terminal failure handling.

### API and Security

- API key authentication.
- Task-specific payload validation.
- Request body size limits.
- Paginated job retrieval.
- Nginx reverse proxy.
- Operator dashboard authentication.
- Origin-based CSRF protection.
- Request rate limiting.
- Non-root backend containers.

### Observability

- Liveness and readiness endpoints.
- Prometheus metrics.
- Grafana dashboards.
- Job processing latency monitoring.
- Job execution and failure metrics.
- Infrastructure health monitoring.

### Developer Experience

- Docker Compose orchestration.
- Automated database migrations.
- React and TypeScript dashboard.
- Automated unit and integration tests.
- GitHub Actions CI/CD.
- Automated container image publishing.
- Locust performance testing.

---

## System Architecture

```mermaid
flowchart TD
    Client[Operator / API Client]

    subgraph Gateway["Presentation and Gateway"]
        Nginx[Nginx Reverse Proxy]
        UI[React Dashboard]
    end

    subgraph Application["Application Layer"]
        API[FastAPI]
        Service[Job Service]
        Registry[Task Registry]
    end

    subgraph Persistence["Persistence Layer"]
        PG[(PostgreSQL)]
        Jobs[Jobs Table]
        Outbox[Outbox Events Table]
    end

    subgraph Messaging["Messaging Layer"]
        Redis[(Redis)]
        Stream[Redis Streams]
        Delayed[Delayed Job Queue]
    end

    subgraph Processing["Background Processing"]
        OD[Outbox Dispatcher]
        DD[Delayed Job Dispatcher]
        Worker[Task Worker]
    end

    subgraph Monitoring["Observability"]
        Prometheus[Prometheus]
        Grafana[Grafana]
    end

    Client --> Nginx
    Nginx --> UI
    Nginx --> API

    API --> Service
    Service --> PG

    PG --- Jobs
    PG --- Outbox

    OD --> Outbox
    OD --> Stream
    OD --> Delayed

    Redis --- Stream
    Redis --- Delayed

    DD --> Delayed
    DD --> Stream

    Stream --> Worker
    Worker --> Registry
    Worker --> PG
    Worker --> Delayed

    Prometheus -->|Scrape API metrics| API
    Grafana -->|Query metrics| Prometheus
```

### Architectural Components

| Component | Responsibility |
|---|---|
| FastAPI | HTTP API, validation and job submission |
| PostgreSQL | Durable job state and transactional outbox |
| Redis Streams | Asynchronous message delivery |
| Task Worker | Background job execution |
| Outbox Dispatcher | Reliable event publication |
| Delayed Dispatcher | Dispatching scheduled retry jobs |
| Nginx | Reverse proxy, authentication and rate limiting |
| React Dashboard | Operator interface |
| Prometheus | Metrics collection |
| Grafana | Metrics visualization |

---

## Technology Stack

| Category | Technologies |
|---|---|
| Languages | Python, TypeScript |
| Backend | FastAPI, Pydantic, Uvicorn |
| Frontend | React, Vite, TypeScript |
| UI | Tailwind CSS, shadcn/ui |
| Server State | TanStack Query |
| Database | PostgreSQL 17 |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Messaging | Redis Streams |
| Containerization | Docker, Docker Compose |
| Reverse Proxy | Nginx |
| Monitoring | Prometheus, Grafana |
| Testing | pytest |
| Load Testing | Locust |
| CI/CD | GitHub Actions |
| Container Registry | GitHub Container Registry |
| Package Management | uv, pnpm |

---

## Job Processing Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: Job submitted
    Pending --> Processing: Worker acquires job
    Processing --> Completed: Execution succeeds
    Processing --> Pending: Retry scheduled
    Processing --> Pending: Expired lease recovery
    Processing --> Failed: Retry limit reached
    Completed --> [*]
    Failed --> [*]
```

### Execution Flow

1. A client submits a job through the REST API.
2. FastAPI validates the task type and payload.
3. PostgreSQL stores the job and its outbox event
   within the same database transaction.
4. The API returns HTTP 201 Created.
5. The outbox dispatcher publishes the event to Redis Streams.
6. A worker consumes the message through a consumer group.
7. The worker acquires an execution lease.
8. The registered task handler executes the job.
9. The worker persists the resulting job state.
10. The message is acknowledged according to the processing flow.
11. Failed jobs are retried or marked as permanently failed.

### Job States

| State | Description |
|---|---|
| `pending` | Waiting for execution or a scheduled retry |
| `processing` | Currently being processed |
| `completed` | Successfully executed |
| `failed` | Permanently failed after exhausting retries |

---

## Security

Nexus implements multiple layers of security suitable
for a private operator dashboard.

| Security Control | Implementation |
|---|---|
| API authentication | X-API-Key header |
| Secret comparison | Constant-time comparison |
| Dashboard authentication | Nginx HTTP Basic Authentication |
| Password storage | bcrypt password hash |
| CSRF protection | Origin validation for state-changing requests |
| Rate limiting | Nginx request rate limits |
| Payload validation | Pydantic schemas |
| Request size limit | 64 KiB |
| Container privileges | Non-root backend processes |
| Network exposure | Loopback-bound service ports |
| Security headers | Nginx response headers |
| Secret management | Environment variables and ignored secret files |

### Security Design

- Backend API keys are not embedded in the React bundle.
- Nginx injects the backend API key when proxying requests.
- PostgreSQL and Redis are not exposed publicly.
- Prometheus and Grafana remain locally accessible.
- Sensitive configuration files are excluded from Git.
- Task types and their payloads are validated before execution.

The dashboard is designed for trusted operators rather than
multi-tenant public access.

HTTPS must be configured before exposing the dashboard
over an untrusted network.

---

## Project Structure

```text
task_processing_platform/
├── app/
│   ├── api/
│   │   └── routes/
│   ├── core/
│   ├── database/
│   ├── domain/
│   ├── models/
│   ├── monitoring/
│   ├── queue/
│   ├── repositories/
│   ├── schemas/
│   ├── services/
│   └── workers/
│
├── frontend/
│   ├── nginx/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── lib/
│   │   ├── pages/
│   │   └── types/
│   ├── Dockerfile
│   └── package.json
│
├── migrations/
├── monitoring/
│   └── prometheus/
├── load_tests/
├── tests/
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── main.py
├── run_worker.py
├── run_dispatcher.py
├── run_outbox_dispatcher.py
├── alembic.ini
├── docker-compose.yml
├── Dockerfile
├── pyproject.toml
├── uv.lock
├── .env.example
└── README.md
```

The backend follows a layered architecture that separates
HTTP handling, business logic, domain models, persistence
and background processing.

---

## Getting Started

### Prerequisites

- Git
- Docker
- Docker Compose v2

For local development and testing:

- Python 3.14
- uv
- Node.js 24
- pnpm

### 1. Clone the Repository

```bash
git clone https://github.com/Kushalchavan/task_processing_platform.git

cd task_processing_platform
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Configure the following variables in `.env`:

```env
POSTGRES_USER=nexus
POSTGRES_PASSWORD=replace_with_secure_password
POSTGRES_DB=task_processing_db

DATABASE_URL=postgresql+psycopg://nexus:replace_with_secure_password@localhost:5433/task_processing_db

TEST_DATABASE_URL=postgresql+psycopg://nexus:replace_with_secure_password@localhost:5433/task_processing_test_db

REDIS_URL=redis://localhost:6379/0
TEST_REDIS_URL=redis://localhost:6379/1

NEXUS_API_KEY=replace_with_secure_api_key

GRAFANA_ADMIN_USER=admin
GRAFANA_ADMIN_PASSWORD=replace_with_secure_password

NEXUS_ALLOWED_ORIGIN=http://localhost:8080
```

Generate a secure API key:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Replace all placeholder credentials before starting the platform.

Use a URL-safe database password or properly encode credentials
when constructing database connection URLs.

Never commit `.env` or secret files to version control.

### 3. Configure Dashboard Authentication

Create the secrets directory:

```bash
mkdir -p secrets
```

Generate a bcrypt password hash:

```bash
docker run --rm -it \
  --entrypoint htpasswd \
  httpd:2.4-alpine \
  -nB -C 12 admin
```

Save the generated `admin:password_hash` entry in:

```text
secrets/.htpasswd
```

Ensure the Nginx container can read this file.

The secrets directory must not be committed to Git.

### 4. Start the Platform

```bash
docker compose up -d --build
```

Docker Compose starts the infrastructure and runs
database migrations before starting application services.

### 5. Verify Container Status

```bash
docker compose ps
```

The platform includes:

| Service | Purpose |
|---|---|
| `api` | FastAPI application |
| `worker` | Background task execution |
| `outbox-dispatcher` | Reliable event publishing |
| `delayed-dispatcher` | Scheduled retry dispatching |
| `postgres` | Persistent database |
| `redis` | Messaging infrastructure |
| `frontend` | React dashboard and Nginx |
| `prometheus` | Metrics collection |
| `grafana` | Metrics visualization |
| `migrate` | One-time database migrations |

The migration container exits after successfully
applying database migrations.

### 6. Access the Application

| Service | URL |
|---|---|
| Operator Dashboard | http://localhost:8080 |
| FastAPI | http://localhost:8000 |
| Swagger Documentation | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| Liveness | http://localhost:8000/health/live |
| Readiness | http://localhost:8000/health/ready |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

Use the configured dashboard credentials to access
the operator interface.

### 7. Verify Application Health

```bash
curl http://localhost:8000/health/live
```

Expected response:

```json
{
  "status": "alive"
}
```

```bash
curl http://localhost:8000/health/ready
```

Expected response:

```json
{
  "status": "ready",
  "postgres": "healthy",
  "redis": "healthy"
}
```

### 8. Stop the Platform

```bash
docker compose down
```

Persistent volumes are retained.

To remove containers and persistent data completely:

```bash
docker compose down -v
```

Warning: the second command permanently deletes
the associated database and Redis volume data.

---

## API Reference

### Authentication

Job endpoints require the following header:

```http
X-API-Key: YOUR_API_KEY
```

Set a shell variable containing your configured API key
before running the following examples.

### Create Job

```http
POST /jobs
```

```bash
curl -X POST http://localhost:8000/jobs \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $API_KEY" \
  -d '{
    "task_type": "print_message",
    "payload": {
      "message": "Hello from Nexus"
    }
  }'
```

Example response — HTTP 201 Created:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "task_type": "print_message",
  "payload": {
    "message": "Hello from Nexus"
  },
  "status": "pending",
  "attempts": 0,
  "created_at": "2027-01-01T10:00:00Z"
}
```

The response confirms that the job has been persisted,
not that execution has already completed.

### List Jobs

```http
GET /jobs?limit=20&offset=0
```

```bash
curl "http://localhost:8000/jobs?limit=20&offset=0" \
  -H "X-API-Key: $API_KEY"
```

Example response:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "task_type": "print_message",
      "payload": {
        "message": "Hello from Nexus"
      },
      "status": "completed",
      "attempts": 1,
      "created_at": "2027-01-01T10:00:00Z"
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0,
  "has_more": false
}
```

Pagination parameters:

| Parameter | Default | Constraint |
|---|---:|---|
| `limit` | 20 | 1–100 |
| `offset` | 0 | Non-negative |

Jobs are ordered by creation timestamp and job ID
to provide deterministic ordering.

### Retrieve Job

```http
GET /jobs/{job_id}
```

```bash
curl "http://localhost:8000/jobs/$JOB_ID" \
  -H "X-API-Key: $API_KEY"
```

Returns the current job state, payload, execution attempts
and creation timestamp.

### Health Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health/live` | Application liveness |
| GET | `/health/ready` | Dependency readiness |
| GET | `/metrics` | Prometheus metrics |


## Operator Dashboard

The frontend provides an authenticated interface for
interacting with the task processing platform.

Built with:

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Axios

### Frontend Build Optimization

Route-level lazy loading reduced the initial JavaScript
bundle size during local production builds.

| Metric | Before | After |
|---|---:|---:|
| Initial JS bundle | 520.79 kB | 357.33 kB |
| Gzipped bundle | 168.54 kB | 114.20 kB |

Initial JavaScript bundle reduction: approximately 31.4%.

These measurements represent build output sizes,
not measured browser page-load latency.

---

## Observability

Observability is a core part of the platform's design.

### Prometheus

Prometheus collects application metrics exposed through
the FastAPI metrics endpoint.

Metrics support monitoring of:

- Job submissions.
- Job execution activity.
- Processing failures.
- Job processing duration.
- Application behavior under load.

### Grafana

Grafana provides visualization of collected metrics.

Prometheus is available internally to Grafana at:

```text
http://prometheus:9090
```

### Health Checks

Nexus separates liveness from readiness.

#### Liveness

Determines whether the application process is running.

```http
GET /health/live
```

#### Readiness

Checks whether PostgreSQL and Redis are available.

```http
GET /health/ready
```

Example response during a Redis outage:

```json
{
  "status": "not_ready",
  "postgres": "healthy",
  "redis": "unhealthy"
}
```

HTTP status: `503 Service Unavailable`.

The readiness endpoint reports degraded dependency health
even though the transactional outbox allows job submission
to continue while PostgreSQL remains available.

Docker health checks use readiness to identify
unhealthy application containers.

---

## Performance Benchmarks

Performance testing was conducted locally using Locust
against the containerized FastAPI backend.

### Benchmark Environment

- Local development machine.
- Docker Compose infrastructure.
- PostgreSQL and Redis.
- Asynchronous task worker.
- `print_message` workload.
- Simulated concurrent Locust users.

### Historical Load Test Results

| Concurrent Users | Jobs Submitted | Completion Observations |
|---:|---:|---:|
| 10 | 280 | 280 |
| 25 | 1,428 | 1,423 |
| 50 | 2,889 | 2,881 |
| 100 | 6,124 | 6,104 |

### Historical 100-User Benchmark

| Metric | Result |
|---|---:|
| Simulated concurrent users | 100 |
| Jobs submitted | 6,124 |
| Completion observations | 6,104 |
| Average API latency | 67.65 ms |
| p95 API latency | 130 ms |
| p99 API latency | 180 ms |
| Average observed completion latency | 330.54 ms |
| p95 observed completion latency | 600 ms |
| p99 observed completion latency | 640 ms |

Completion latency measures the observed interval after
job acceptance, including client polling overhead.

Completion observations may exclude jobs that were still
pending when the test ended. They should not be interpreted
as a definitive job success rate.

### Authenticated API Smoke Benchmark

A subsequent local smoke test was conducted after
introducing API key authentication.

| Metric | Result |
|---|---:|
| Simulated users | 10 |
| Duration | 1 minute |
| POST requests | 275 |
| GET requests | 547 |
| Job completion observations | 275 |
| p95 POST latency | 73 ms |
| p95 GET latency | 22 ms |
| p95 observed completion latency | 550 ms |

### Benchmark Limitations

These are historical local development benchmarks.

They are not cloud deployment benchmarks, production SLAs
or measurements of CPU-intensive workloads.

The historical results predate the final job submission
outbox implementation. A new benchmark is required to
measure the current architecture.

### Reproduce Load Testing

Install project dependencies:

```bash
uv sync --all-groups
```

Ensure the Docker Compose stack is running and the
API key is configured in the root `.env` file.

Run a small load test:

```bash
uv run locust \
  -f load_tests/locustfile.py \
  --headless \
  -u 10 \
  -r 2 \
  -t 1m \
  --stop-timeout 35 \
  --host http://localhost:8000
```

Run a larger local benchmark:

```bash
uv run locust \
  -f load_tests/locustfile.py \
  --headless \
  -u 100 \
  -r 10 \
  -t 2m \
  --stop-timeout 35 \
  --host http://localhost:8000 \
  --csv nexus_benchmark
```

Only perform load tests against infrastructure that
you own or are authorized to test.

---

## Failure Recovery

Nexus was manually tested against a Redis outage to
validate the transactional outbox implementation.

### Failure Scenario

1. Start the complete Docker Compose stack.
2. Verify that PostgreSQL and Redis are healthy.
3. Stop the Redis container.
4. Confirm readiness returns HTTP 503.
5. Confirm liveness continues returning HTTP 200.
6. Submit a job directly to the authenticated FastAPI API.
7. Confirm the job is accepted with HTTP 201.
8. Restore Redis.
9. Verify automatic outbox publication.
10. Verify the job reaches the completed state.

### Observed Results

| Verification | Result |
|---|---|
| API remains alive during Redis outage | Passed |
| Readiness detects Redis failure | Passed |
| Job accepted while Redis is unavailable | Passed |
| Outbox publication retries | Passed |
| Automatic recovery after Redis restart | Passed |
| Job execution without manual resubmission | Passed |
| Final job status | Completed |
| Observed job execution attempts | 1 |
| Recorded outbox publishing failures | 2 |

This experiment demonstrates that an accepted job can
survive a temporary Redis outage and be processed
after the messaging infrastructure recovers.

It does not establish exactly-once execution guarantees.

### Reproduce Redis Failure

```bash
docker compose stop redis
```

Check application health:

```bash
curl -i http://localhost:8000/health/live

curl -i http://localhost:8000/health/ready
```

Submit a job while Redis is unavailable:

```bash
curl -X POST http://localhost:8000/jobs \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $API_KEY" \
  -d '{
    "task_type": "print_message",
    "payload": {
      "message": "Redis outage recovery test"
    }
  }'
```

Save the returned job ID.

Restore Redis:

```bash
docker compose start redis
```

Inspect recovery:

```bash
docker compose logs --tail=100 outbox-dispatcher

docker compose logs --tail=100 worker
```

Retrieve the job:

```bash
curl "http://localhost:8000/jobs/$JOB_ID" \
  -H "X-API-Key: $API_KEY"
```

Allow time for Redis startup and outbox claim recovery.

---

## Engineering Trade-offs

### PostgreSQL as the Source of Truth

PostgreSQL stores durable job state and outbox events.

Redis handles asynchronous message delivery rather than
being the sole source of job execution state.

This provides transactional consistency at the cost of
additional database operations.

### Transactional Outbox vs Direct Publishing

Direct publishing is simpler and can reduce submission
to execution latency.

However, database and broker operations cannot be
committed atomically through a normal database transaction.

The transactional outbox improves initial job submission
reliability at the cost of dispatcher complexity and
additional publication latency.

### Redis Streams vs Redis Pub/Sub

Redis Streams supports consumer groups, message retention
and pending message recovery.

Redis Pub/Sub is simpler but does not provide equivalent
durable message consumption behavior.

### At-Least-Once vs Exactly-Once

Exactly-once execution across distributed components
is difficult, especially when external side effects
are involved.

Nexus adopts at-least-once delivery and uses job state
coordination, leases and fencing to protect state transitions.

External task side effects require additional idempotency
mechanisms.

### Offset vs Cursor Pagination

Offset pagination provides a straightforward API and
supports page-based dashboard navigation.

Large offsets can become inefficient, and concurrent
inserts may shift page boundaries.

Cursor pagination is a potential future improvement.

### Polling vs WebSockets

The dashboard uses periodic polling for job state updates.

Polling simplifies implementation and deployment,
but introduces additional HTTP requests and update latency.

Server-Sent Events or WebSockets could improve
real-time updates in future versions.

### Docker Compose vs Kubernetes

Docker Compose provides reproducible multi-service
deployment with lower operational complexity.

Kubernetes would provide more advanced orchestration
capabilities but introduce additional infrastructure
and operational overhead.

For the current project scope, Docker Compose is sufficient.

### Shared API Key vs Multi-Tenant Authentication

A shared API key and authenticated operator dashboard
provide a simple security model for trusted operators.

A public multi-tenant platform would require individual
identities, authorization, tenant isolation and more
advanced abuse prevention.

---


## Engineering Concepts Demonstrated

This project demonstrates practical experience with:

- Backend system design
- REST API development
- Distributed systems fundamentals
- Event-driven architecture
- Asynchronous task processing
- Database transactions
- Transactional outbox pattern
- Message broker consumer groups
- Distributed worker coordination
- Concurrency control
- Row-level database locking
- Execution leases and fencing
- Retry and backoff strategies
- Fault tolerance
- Application security
- Reverse proxy configuration
- Containerized infrastructure
- Application observability
- Performance engineering
- Automated testing
- Continuous integration
- Container image delivery

---

## Author

**Kushal Chavan**

Software Engineer focused on Backend Engineering,
Distributed Systems, Cloud Infrastructure and AI Engineering.

- GitHub: [Kushalchavan](https://github.com/Kushalchavan)

---
