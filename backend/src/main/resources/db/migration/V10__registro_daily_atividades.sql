-- Registros de Daily <-> Atividades inseridas pelo botão "Atividades"
CREATE TABLE registro_daily_atividades (
    registro_id  UUID NOT NULL REFERENCES registros_daily (id) ON DELETE CASCADE,
    atividade_id UUID NOT NULL REFERENCES atividades (id),
    PRIMARY KEY (registro_id, atividade_id)
);

CREATE INDEX ix_daily_atividades_atividade ON registro_daily_atividades (atividade_id);
