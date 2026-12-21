-- Extras > Versões
CREATE TABLE versoes (
    id                    UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    sistema_id            UUID         NOT NULL REFERENCES sistemas (id),
    codigo_versao         VARCHAR(60)  NOT NULL,
    nome                  VARCHAR(120),
    status                VARCHAR(20)  NOT NULL,
    data_prevista_release DATE,
    data_liberacao        DATE,
    notas_md              TEXT,
    ativo                 BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em             TIMESTAMPTZ  NOT NULL DEFAULT now(),
    atualizado_em         TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_versoes_status CHECK (status IN ('PLANEJADA', 'EM_TESTE', 'LIBERADA', 'ARQUIVADA'))
);

CREATE INDEX ix_versoes_sistema ON versoes (sistema_id);

-- Unicidade do código apenas entre versões ativas do mesmo sistema
CREATE UNIQUE INDEX uq_versoes_codigo_ativo ON versoes (sistema_id, lower(codigo_versao)) WHERE ativo;
