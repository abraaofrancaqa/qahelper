CREATE TABLE IF NOT EXISTS sistemas (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    sigla VARCHAR(20) NOT NULL,
    tipo_aplicacao VARCHAR(20) NOT NULL CHECK (tipo_aplicacao IN ('WEB', 'MOBILE', 'API', 'DESKTOP', 'INTEGRACAO')),
    repositorio_url VARCHAR(500),
    descricao_md TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uk_sistemas_nome_ativo ON sistemas (LOWER(BTRIM(nome))) WHERE ativo = TRUE;
CREATE UNIQUE INDEX IF NOT EXISTS uk_sistemas_sigla_ativo ON sistemas (UPPER(BTRIM(sigla))) WHERE ativo = TRUE;
CREATE INDEX IF NOT EXISTS idx_sistemas_ativo_id ON sistemas (ativo, id);
