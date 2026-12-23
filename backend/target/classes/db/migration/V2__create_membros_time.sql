-- Módulo 10 (Extras): Membros do Time
CREATE TABLE IF NOT EXISTS membros_time (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(180),
    papel VARCHAR(30) NOT NULL CHECK (papel IN ('QA', 'QA_AUTOMATION', 'DEV', 'TECH_LEAD', 'PO_PM', 'STAKEHOLDER')),
    frente_atuacao VARCHAR(120),
    observacoes_md TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Unicidade de e-mail entre membros ativos (quando informado)
CREATE UNIQUE INDEX IF NOT EXISTS uk_membros_time_email_ativo
    ON membros_time (LOWER(email))
    WHERE ativo = TRUE AND email IS NOT NULL AND BTRIM(email) <> '';

-- Unicidade de nome + papel entre membros ativos
CREATE UNIQUE INDEX IF NOT EXISTS uk_membros_time_nome_papel_ativo
    ON membros_time (LOWER(BTRIM(nome)), papel)
    WHERE ativo = TRUE;

CREATE INDEX IF NOT EXISTS idx_membros_time_ativo_id
    ON membros_time (ativo, id);
