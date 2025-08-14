#!/usr/bin/env bash
set -e
export PORT="${WORKER_PORT:-8000}"
uvicorn main:app --host 0.0.0.0 --port "$PORT"
