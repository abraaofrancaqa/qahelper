CREATE TABLE IF NOT EXISTS anotacoes_avulsas (
    id BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(180) NOT NULL,
    sistema_id BIGINT REFERENCES sistemas(id) ON DELETE SET NULL,
    tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    conteudo_md TEXT NOT NULL,
    fixada BOOLEAN NOT NULL DEFAULT FALSE,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_anotacoes_fixada_atualizado
    ON anotacoes_avulsas(fixada DESC, atualizado_em DESC);

CREATE INDEX IF NOT EXISTS idx_anotacoes_sistema
    ON anotacoes_avulsas(sistema_id);

CREATE INDEX IF NOT EXISTS idx_anotacoes_tags_gin
    ON anotacoes_avulsas USING GIN (tags_json);