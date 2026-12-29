CREATE TABLE IF NOT EXISTS casos_de_teste (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(48) NOT NULL UNIQUE,
    sistema_id BIGINT NOT NULL REFERENCES sistemas(id) ON DELETE RESTRICT,
    modulo_id BIGINT NOT NULL REFERENCES testes_modulos(id) ON DELETE RESTRICT,
    submodulo_id BIGINT NOT NULL REFERENCES testes_modulos(id) ON DELETE RESTRICT,
    titulo VARCHAR(200) NOT NULL,
    tipo VARCHAR(24) NOT NULL,
    tipo_execucao VARCHAR(24) NOT NULL,
    prioridade VARCHAR(16) NOT NULL,
    pre_condicoes_md TEXT,
    passos_md TEXT NOT NULL,
    resultado_esperado_md TEXT NOT NULL,
    payload_ref_id BIGINT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_casos_teste_sistema_mod_sub
    ON casos_de_teste(sistema_id, modulo_id, submodulo_id);

CREATE INDEX IF NOT EXISTS idx_casos_teste_filtros
    ON casos_de_teste(tipo, prioridade, ativo);