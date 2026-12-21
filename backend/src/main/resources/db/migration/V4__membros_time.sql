-- Extras > Membros do Time
-- id numérico crescente: a daily lista os membros ativos por id crescente (ordem de cadastro).
CREATE TABLE membros_time (
    id             BIGSERIAL    PRIMARY KEY,
    nome           VARCHAR(120) NOT NULL,
    email          VARCHAR(160),
    papel          VARCHAR(20)  NOT NULL,
    frente_atuacao VARCHAR(80),
    observacoes_md TEXT,
    ativo          BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    atualizado_em  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_membros_papel CHECK (papel IN ('QA', 'QA_AUTOMATION', 'DEV', 'TECH_LEAD', 'PO_PM', 'STAKEHOLDER'))
);

-- Unicidade apenas entre membros ativos
CREATE UNIQUE INDEX uq_membros_email_ativo ON membros_time (lower(email)) WHERE ativo AND email IS NOT NULL;
CREATE UNIQUE INDEX uq_membros_nome_papel_ativo ON membros_time (lower(nome), papel) WHERE ativo;
