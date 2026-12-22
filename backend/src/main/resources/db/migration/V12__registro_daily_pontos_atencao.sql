-- Registros de Daily <-> Pontos de atenção inseridos ou criados na daily
CREATE TABLE registro_daily_pontos_atencao (
    registro_id UUID NOT NULL REFERENCES registros_daily (id) ON DELETE CASCADE,
    ponto_id    UUID NOT NULL REFERENCES pontos_atencao (id),
    PRIMARY KEY (registro_id, ponto_id)
);

CREATE INDEX ix_daily_pontos_ponto ON registro_daily_pontos_atencao (ponto_id);
