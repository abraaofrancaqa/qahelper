-- Atividades > Pontos de atenção
CREATE TABLE pontos_atencao (
    id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo              VARCHAR(160) NOT NULL,
    sistema_id          UUID         REFERENCES sistemas (id),
    versao_id           UUID         REFERENCES versoes (id),
    ambiente_id         UUID         REFERENCES ambientes (id),
    responsavel_id      BIGINT       REFERENCES membros_time (id),
    severidade          VARCHAR(10)  NOT NULL,
    status              VARCHAR(15)  NOT NULL,
    origem_atividade_id UUID         REFERENCES atividades (id),
    detalhes_md         TEXT         NOT NULL,
    criado_em           TIMESTAMPTZ  NOT NULL DEFAULT now(),
    atualizado_em       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_pontos_severidade CHECK (severidade IN ('ATENCAO', 'ALTA', 'CRITICA')),
    CONSTRAINT ck_pontos_status CHECK (status IN ('ABERTO', 'EM_TRATAMENTO', 'RESOLVIDO', 'DESCARTADO'))
);

CREATE INDEX ix_pontos_status_severidade ON pontos_atencao (status, severidade);
CREATE INDEX ix_pontos_sistema           ON pontos_atencao (sistema_id);
CREATE INDEX ix_pontos_versao            ON pontos_atencao (versao_id);
CREATE INDEX ix_pontos_ambiente          ON pontos_atencao (ambiente_id);
CREATE INDEX ix_pontos_responsavel       ON pontos_atencao (responsavel_id);
CREATE INDEX ix_pontos_origem_atividade  ON pontos_atencao (origem_atividade_id);
