-- Migração inicial da base QA Helper
-- Extensão para geração de UUID caso necessário nos módulos futuros
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabela mínima de metadados de inicialização para validar o schema/Flyway
CREATE TABLE IF NOT EXISTS system_metadata (
    id BIGSERIAL PRIMARY KEY,
    key_name VARCHAR(100) NOT NULL UNIQUE,
    value_text VARCHAR(255) NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO system_metadata (key_name, value_text)
VALUES ('schema_version', '0.1.0-base')
ON CONFLICT (key_name) DO NOTHING;
