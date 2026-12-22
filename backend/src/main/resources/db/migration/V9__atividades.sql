-- Atividades > Minhas Atividades
CREATE TABLE atividades (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo         VARCHAR(160) NOT NULL,
    membro_id      BIGINT       NOT NULL REFERENCES membros_time (id),
    sistema_id     UUID         REFERENCES sistemas (id),
    versao_id      UUID         REFERENCES versoes (id),
    status         VARCHAR(20)  NOT NULL,
    prioridade     VARCHAR(10)  NOT NULL,
    descricao_md   TEXT,
    data_conclusao TIMESTAMPTZ,
    criado_em      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    atualizado_em  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_atividades_status CHECK (status IN ('A_FAZER', 'EM_ANDAMENTO', 'BLOQUEADA', 'FINALIZADA')),
    CONSTRAINT ck_atividades_prioridade CHECK (prioridade IN ('BAIXA', 'MEDIA', 'ALTA', 'CRITICA')),
    -- data_conclusao existe se, e somente se, a atividade está FINALIZADA
    CONSTRAINT ck_atividades_conclusao CHECK ((status = 'FINALIZADA') = (data_conclusao IS NOT NULL))
);

CREATE INDEX ix_atividades_membro     ON atividades (membro_id);
CREATE INDEX ix_atividades_sistema    ON atividades (sistema_id);
CREATE INDEX ix_atividades_versao     ON atividades (versao_id);
CREATE INDEX ix_atividades_conclusao  ON atividades (status, data_conclusao DESC);
