# HF Competitor — MVP Scaffold
Minimal two-service scaffold to start building a Hugging Face–style platform.

- api/ (Node + Express): model registry + inference proxy
- worker/ (Python + FastAPI): runs inference jobs (stubbed)
- docker-compose.yml
- data/ (local storage)

Quick start:
1) copy .env.example to .env
2) docker compose up --build
