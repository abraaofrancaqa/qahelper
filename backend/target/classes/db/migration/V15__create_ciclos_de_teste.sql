CREATE TABLE IF NOT EXISTS ciclos_de_teste (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(32) NOT NULL UNIQUE,
    nome VARCHAR(180) NOT NULL,
    sistema_id BIGINT NOT NULL REFERENCES sistemas(id) ON DELETE RESTRICT,
    versao_id BIGINT NOT NULL REFERENCES versoes(id) ON DELETE RESTRICT,
    ambiente_id BIGINT NOT NULL REFERENCES ambientes(id) ON DELETE RESTRICT,
    suite_id BIGINT,
    origem VARCHAR(20) NOT NULL DEFAULT 'MANUAL',
    status VARCHAR(24) NOT NULL DEFAULT 'RASCUNHO',
    external_run_id VARCHAR(120),
    resumo_md TEXT,
    motivo_falha VARCHAR(400),
    iniciado_em TIMESTAMPTZ,
    finalizado_em TIMESTAMPTZ,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_ciclos_teste_external_run_id
    ON ciclos_de_teste(external_run_id)
    WHERE external_run_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_ciclos_teste_filtros
    ON ciclos_de_teste(sistema_id, versao_id, ambiente_id, status);

CREATE TABLE IF NOT EXISTS ciclos_teste_sequencias (
    ano INT PRIMARY KEY,
    ultimo_numero BIGINT NOT NULL DEFAULT 0,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);