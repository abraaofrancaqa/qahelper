# QAHelper

## Subir o projeto
```bash
cp .env.example .env     # defina POSTGRES_PASSWORD
docker compose up -d --build
```
Acesse http://localhost:2711 (a API fica em /api, via proxy do nginx).

## Estrutura
- `backend/`  Spring Boot 3 / Java 21 / Hibernate / Flyway (`ddl-auto=validate`)
- `frontend/` React + TypeScript + Tailwind (Vite)
- Migrations novas: `backend/src/main/resources/db/migration/V<n>__descricao.sql`

## Front em desenvolvimento (yarn)
```bash
cd frontend
yarn install
yarn dev        # http://localhost:5173, com proxy de /api para o back
```
