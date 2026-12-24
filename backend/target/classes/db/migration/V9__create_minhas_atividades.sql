CREATE TABLE IF NOT EXISTS minhas_atividades (
    id BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(180) NOT NULL,
    membro_id BIGINT REFERENCES membros_time(id) ON DELETE SET NULL,
    sistema_id BIGINT REFERENCES sistemas(id) ON DELETE SET NULL,
    versao_id BIGINT REFERENCES versoes(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'A_FAZER',
    prioridade VARCHAR(20) NOT NULL DEFAULT 'MEDIA',
    descricao_md TEXT,
    data_conclusao TIMESTAMPTZ,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_minhas_atividades_daily
    ON minhas_atividades(status, data_conclusao DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_minhas_atividades_filtros
    ON minhas_atividades(membro_id, sistema_id, versao_id, prioridade);

ALTER TABLE minhas_atividades
ALTER COLUMN membro_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_minhas_atividades_membro_id
    ON minhas_atividades(membro_id);