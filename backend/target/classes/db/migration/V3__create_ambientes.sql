-- Módulo 10 (Extras): Ambientes
-- Nota: caso a tabela 'sistemas' ainda não exista, este script cria apenas o índice lógico por sistema_id.
-- Quando o módulo Sistemas for aplicado, adicione a FK formal via migration incremental.
CREATE TABLE IF NOT EXISTS ambientes (
    id BIGSERIAL PRIMARY KEY,
    sistema_id BIGINT NOT NULL,
    nome VARCHAR(120) NOT NULL,
    codigo VARCHAR(20) NOT NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('DEV', 'HMG', 'SANDBOX', 'PRD')),
    base_url VARCHAR(500),
    descricao_md TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Unicidade: impede dois ambientes ativos com o mesmo codigo dentro do mesmo sistema_id
CREATE UNIQUE INDEX IF NOT EXISTS uk_ambientes_sistema_codigo_ativo
    ON ambientes (sistema_id, UPPER(BTRIM(codigo)))
    WHERE ativo = TRUE;

CREATE INDEX IF NOT EXISTS idx_ambientes_sistema_ativo
    ON ambientes (sistema_id, ativo, id);
