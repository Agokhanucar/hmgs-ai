-- Database-per-service: each service gets its own database and its own role.
-- A service role can only reach its own database, so cross-service queries are impossible.
-- These credentials are for LOCAL DEVELOPMENT ONLY.
-- This script runs once, when the postgres volume is empty (docker compose down -v to re-run).

CREATE ROLE auth_service     LOGIN PASSWORD 'auth_service_dev';
CREATE ROLE content_service  LOGIN PASSWORD 'content_service_dev';
CREATE ROLE ai_service       LOGIN PASSWORD 'ai_service_dev';
CREATE ROLE progress_service LOGIN PASSWORD 'progress_service_dev';

-- CREATEDB lets Prisma Migrate create its temporary shadow database
ALTER ROLE auth_service     CREATEDB;
ALTER ROLE content_service  CREATEDB;
ALTER ROLE ai_service       CREATEDB;
ALTER ROLE progress_service CREATEDB;

CREATE DATABASE hmgs_auth     OWNER auth_service;
CREATE DATABASE hmgs_content  OWNER content_service;
CREATE DATABASE hmgs_ai       OWNER ai_service;
CREATE DATABASE hmgs_progress OWNER progress_service;

REVOKE ALL ON DATABASE hmgs_auth     FROM PUBLIC;
REVOKE ALL ON DATABASE hmgs_content  FROM PUBLIC;
REVOKE ALL ON DATABASE hmgs_ai       FROM PUBLIC;
REVOKE ALL ON DATABASE hmgs_progress FROM PUBLIC;

-- pgvector is only needed by ai-service (RAG embeddings). Creating an extension needs superuser.
\connect hmgs_ai
CREATE EXTENSION IF NOT EXISTS vector;
