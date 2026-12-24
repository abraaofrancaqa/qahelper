package com.qahelper.extras.configuracoes;

import com.qahelper.extras.sistemas.Sistema;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "configuracoes")
public class Configuracao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String chave;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private EscopoConfiguracao escopo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sistema_id")
    private Sistema sistema;

    @Column(name = "valor_json", nullable = false, columnDefinition = "TEXT")
    private String valorJson;

    @Column(name = "observacoes_md", columnDefinition = "TEXT")
    private String observacoesMd;

    @Column(name = "atualizado_por", nullable = false, length = 100)
    private String atualizadoPor = "qa-user";

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    @PreUpdate
    void touch() {
        this.atualizadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public String getChave() { return chave; }
    public void setChave(String chave) { this.chave = chave; }
    public EscopoConfiguracao getEscopo() { return escopo; }
    public void setEscopo(EscopoConfiguracao escopo) { this.escopo = escopo; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public String getValorJson() { return valorJson; }
    public void setValorJson(String valorJson) { this.valorJson = valorJson; }
    public String getObservacoesMd() { return observacoesMd; }
    public void setObservacoesMd(String observacoesMd) { this.observacoesMd = observacoesMd; }
    public String getAtualizadoPor() { return atualizadoPor; }
    public void setAtualizadoPor(String atualizadoPor) { this.atualizadoPor = atualizadoPor; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
