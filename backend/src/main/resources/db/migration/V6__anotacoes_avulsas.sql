-- Anotações > Anotações Avulsas
CREATE TABLE anotacoes_avulsas (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo        VARCHAR(160) NOT NULL,
    sistema_id    UUID         REFERENCES sistemas (id),
    tags_json     JSONB        NOT NULL DEFAULT '[]'::jsonb,
    conteudo_md   TEXT         NOT NULL,
    fixada        BOOLEAN      NOT NULL DEFAULT FALSE,
    criado_em     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_anotacoes_avulsas_tags CHECK (jsonb_typeof(tags_json) = 'array')
);

CREATE INDEX ix_anotacoes_avulsas_sistema ON anotacoes_avulsas (sistema_id);
CREATE INDEX ix_anotacoes_avulsas_ordem ON anotacoes_avulsas (fixada DESC, atualizado_em DESC);
