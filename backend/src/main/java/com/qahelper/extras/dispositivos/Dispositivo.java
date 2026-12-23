package com.qahelper.extras.dispositivos;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "dispositivos")
public class Dispositivo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TipoDispositivo tipo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PlataformaDispositivo plataforma;

    @Column(name = "versao_so", length = 80)
    private String versaoSo;

    @Column(length = 160)
    private String identificador;

    @Column(name = "observacoes_md", columnDefinition = "TEXT")
    private String observacoesMd;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.criadoEm = now;
        this.atualizadoEm = now;
        if (this.ativo == null) this.ativo = true;
    }

    @PreUpdate
    void onUpdate() {
        this.atualizadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public TipoDispositivo getTipo() { return tipo; }
    public void setTipo(TipoDispositivo tipo) { this.tipo = tipo; }
    public PlataformaDispositivo getPlataforma() { return plataforma; }
    public void setPlataforma(PlataformaDispositivo plataforma) { this.plataforma = plataforma; }
    public String getVersaoSo() { return versaoSo; }
    public void setVersaoSo(String versaoSo) { this.versaoSo = versaoSo; }
    public String getIdentificador() { return identificador; }
    public void setIdentificador(String identificador) { this.identificador = identificador; }
    public String getObservacoesMd() { return observacoesMd; }
    public void setObservacoesMd(String observacoesMd) { this.observacoesMd = observacoesMd; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Instant getCriadoEm() { return criadoEm; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
