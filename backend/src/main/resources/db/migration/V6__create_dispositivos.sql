CREATE TABLE IF NOT EXISTS dispositivos (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    tipo VARCHAR(30) NOT NULL,
    plataforma VARCHAR(20) NOT NULL,
    versao_so VARCHAR(80),
    identificador VARCHAR(160),
    observacoes_md TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_dispositivos_tipo CHECK (tipo IN ('MOBILE_FISICO', 'EMULADOR_AVD', 'WEB_BROWSER')),
    CONSTRAINT chk_dispositivos_plataforma CHECK (plataforma IN ('ANDROID', 'IOS', 'WINDOWS', 'MACOS', 'LINUX'))
);

CREATE INDEX IF NOT EXISTS idx_dispositivos_tipo ON dispositivos(tipo);
CREATE INDEX IF NOT EXISTS idx_dispositivos_plataforma ON dispositivos(plataforma);
CREATE UNIQUE INDEX IF NOT EXISTS uq_dispositivos_nome_tipo_plat_ativo
    ON dispositivos(LOWER(nome), tipo, plataforma)
    WHERE ativo = TRUE;
