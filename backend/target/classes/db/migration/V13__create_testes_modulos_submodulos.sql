CREATE TABLE IF NOT EXISTS testes_modulos (
    id BIGSERIAL PRIMARY KEY,
    sistema_id BIGINT NOT NULL REFERENCES sistemas(id) ON DELETE RESTRICT,
    pai_id BIGINT REFERENCES testes_modulos(id) ON DELETE RESTRICT,
    nome VARCHAR(120) NOT NULL,
    sigla VARCHAR(16) NOT NULL,
    sequencia_ct BIGINT NOT NULL DEFAULT 0,
    descricao_md TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_testes_modulos_sigla_upper CHECK (sigla = UPPER(TRIM(sigla)) AND LENGTH(TRIM(sigla)) >= 2)
);

CREATE INDEX IF NOT EXISTS idx_testes_modulos_sistema_pai
    ON testes_modulos(sistema_id, pai_id);

-- Unicidade de sigla em módulos raiz ativos (pai_id IS NULL) por sistema
CREATE UNIQUE INDEX IF NOT EXISTS uq_testes_modulos_raiz_sigla_ativo
    ON testes_modulos(sistema_id, sigla)
    WHERE pai_id IS NULL AND ativo = TRUE;

-- Unicidade de sigla em submódulos ativos (pai_id IS NOT NULL) por módulo pai
CREATE UNIQUE INDEX IF NOT EXISTS uq_testes_modulos_sub_sigla_ativo
    ON testes_modulos(pai_id, sigla)
    WHERE pai_id IS NOT NULL AND ativo = TRUE;

-- Tabela de controle transacional por escopo (sistema_id, modulo_id, submodulo_id)
CREATE TABLE IF NOT EXISTS testes_ct_sequencias (
    sistema_id BIGINT NOT NULL REFERENCES sistemas(id) ON DELETE RESTRICT,
    modulo_id BIGINT NOT NULL REFERENCES testes_modulos(id) ON DELETE RESTRICT,
    submodulo_id BIGINT NOT NULL REFERENCES testes_modulos(id) ON DELETE RESTRICT,
    ultimo_numero BIGINT NOT NULL DEFAULT 0,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (sistema_id, modulo_id, submodulo_id)
);