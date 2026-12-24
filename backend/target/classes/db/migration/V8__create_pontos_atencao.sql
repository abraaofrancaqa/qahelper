CREATE TABLE IF NOT EXISTS pontos_atencao (
    id BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(180) NOT NULL,
    sistema_id BIGINT REFERENCES sistemas(id) ON DELETE SET NULL,
    versao_id BIGINT REFERENCES versoes(id) ON DELETE SET NULL,
    ambiente_id BIGINT REFERENCES ambientes(id) ON DELETE SET NULL,
    responsavel_id BIGINT REFERENCES membros_time(id) ON DELETE SET NULL,
    severidade VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ABERTO',
    origem_atividade_id BIGINT,
    detalhes_md TEXT NOT NULL,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pontos_atencao_status_severidade
    ON pontos_atencao(status, severidade);

CREATE INDEX IF NOT EXISTS idx_pontos_atencao_contexto
    ON pontos_atencao(sistema_id, versao_id, ambiente_id);
