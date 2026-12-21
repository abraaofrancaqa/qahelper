-- Extras > Ambientes
CREATE TABLE ambientes (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    sistema_id    UUID         NOT NULL REFERENCES sistemas (id),
    nome          VARCHAR(120) NOT NULL,
    codigo        VARCHAR(10)  NOT NULL,
    tipo          VARCHAR(20)  NOT NULL,
    base_url      VARCHAR(500),
    descricao_md  TEXT,
    ativo         BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_ambientes_tipo CHECK (tipo IN ('DEV', 'HMG', 'SANDBOX', 'PRD')),
    CONSTRAINT ck_ambientes_codigo CHECK (codigo ~ '^[A-Z0-9][A-Z0-9_-]{1,9}$')
);

CREATE INDEX ix_ambientes_sistema ON ambientes (sistema_id);

-- Unicidade do código apenas entre ambientes ativos do mesmo sistema
CREATE UNIQUE INDEX uq_ambientes_codigo_ativo ON ambientes (sistema_id, codigo) WHERE ativo;
