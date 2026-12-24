CREATE TABLE IF NOT EXISTS configuracoes (
    id BIGSERIAL PRIMARY KEY,
    chave VARCHAR(120) NOT NULL,
    escopo VARCHAR(30) NOT NULL,
    sistema_id BIGINT REFERENCES sistemas(id),
    valor_json TEXT NOT NULL,
    observacoes_md TEXT,
    atualizado_por VARCHAR(100) NOT NULL DEFAULT 'qa-user',
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_configuracoes_escopo ON configuracoes(escopo);
CREATE INDEX IF NOT EXISTS idx_configuracoes_sistema ON configuracoes(sistema_id);
