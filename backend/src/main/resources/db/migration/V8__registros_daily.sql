-- Anotações > Registros de Daily
CREATE TABLE registros_daily (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    data_referencia DATE        NOT NULL,
    sistema_id      UUID        REFERENCES sistemas (id),
    versao_id       UUID        REFERENCES versoes (id),
    conteudo_md     TEXT        NOT NULL,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX ix_registros_daily_data    ON registros_daily (data_referencia DESC);
CREATE INDEX ix_registros_daily_sistema ON registros_daily (sistema_id);
CREATE INDEX ix_registros_daily_versao  ON registros_daily (versao_id);
