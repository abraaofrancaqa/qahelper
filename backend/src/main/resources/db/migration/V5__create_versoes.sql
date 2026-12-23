CREATE TABLE IF NOT EXISTS versoes (
    id BIGSERIAL PRIMARY KEY,
    sistema_id BIGINT NOT NULL REFERENCES sistemas(id),
    codigo_versao VARCHAR(60) NOT NULL,
    nome VARCHAR(120),
    status VARCHAR(20) NOT NULL DEFAULT 'PLANEJADA',
    data_prevista_release DATE,
    data_liberacao DATE,
    notas_md TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_versoes_status CHECK (status IN ('PLANEJADA', 'EM_TESTE', 'LIBERADA', 'ARQUIVADA'))
);

CREATE INDEX IF NOT EXISTS idx_versoes_sistema_id ON versoes(sistema_id);
CREATE INDEX IF NOT EXISTS idx_versoes_status ON versoes(status);
CREATE UNIQUE INDEX IF NOT EXISTS uq_versoes_sistema_codigo_ativo
    ON versoes(sistema_id, UPPER(codigo_versao))
    WHERE ativo = TRUE;
