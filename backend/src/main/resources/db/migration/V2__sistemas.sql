-- Extras > Sistemas
CREATE TABLE sistemas (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    nome            VARCHAR(120) NOT NULL,
    sigla           VARCHAR(10)  NOT NULL,
    tipo_aplicacao  VARCHAR(20)  NOT NULL,
    repositorio_url VARCHAR(500),
    descricao_md    TEXT,
    ativo           BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    atualizado_em   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_sistemas_tipo CHECK (tipo_aplicacao IN ('WEB', 'MOBILE', 'API', 'DESKTOP', 'INTEGRACAO')),
    CONSTRAINT ck_sistemas_sigla CHECK (sigla ~ '^[A-Z0-9]{2,10}$')
);

-- Unicidade apenas entre sistemas ativos (inativos preservam o histórico)
CREATE UNIQUE INDEX uq_sistemas_nome_ativo  ON sistemas (lower(nome)) WHERE ativo;
CREATE UNIQUE INDEX uq_sistemas_sigla_ativo ON sistemas (sigla)       WHERE ativo;
