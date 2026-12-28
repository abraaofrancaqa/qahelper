CREATE TABLE IF NOT EXISTS registros_daily (
    id BIGSERIAL PRIMARY KEY,
    data_referencia DATE NOT NULL UNIQUE,
    sistema_id BIGINT REFERENCES sistemas(id) ON DELETE SET NULL,
    versao_id BIGINT REFERENCES versoes(id) ON DELETE SET NULL,
    conteudo_md TEXT NOT NULL,
    atividades_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    pontos_atencao_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    bugs_reportados_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_registros_daily_data_desc
    ON registros_daily(data_referencia DESC);

CREATE INDEX IF NOT EXISTS idx_registros_daily_filtros
    ON registros_daily(sistema_id, versao_id);