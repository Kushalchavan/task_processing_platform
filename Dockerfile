FROM ghcr.io/astral-sh/uv:python3.14-bookworm-slim

WORKDIR /app

# Python environment configuration
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PATH="/app/.venv/bin:$PATH"

# Create an unprivileged application user
RUN groupadd --gid 10001 nexus \
    && useradd --uid 10001 \
       --gid nexus \
       --create-home \
       --shell /usr/sbin/nologin \
       nexus

# Install production dependencies
COPY pyproject.toml uv.lock ./

RUN uv sync --frozen --no-dev --no-install-project

# Copy application source
COPY app/ ./app/
COPY migrations/ ./migrations/
COPY alembic.ini ./

COPY main.py \
     run_worker.py \
     run_dispatcher.py \
     run_outbox_dispatcher.py \
     ./

# Run application as a non-root user
USER nexus

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]