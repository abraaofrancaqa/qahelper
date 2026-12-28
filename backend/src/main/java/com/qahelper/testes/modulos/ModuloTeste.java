package com.qahelper.testes.modulos;

import com.qahelper.extras.sistemas.Sistema;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "testes_modulos")
public class ModuloTeste {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sistema_id", nullable = false)
    private Sistema sistema;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pai_id")
    private ModuloTeste pai;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(nullable = false, length = 16)
    private String sigla;

    @Column(name = "sequencia_ct", nullable = false)
    private Long sequenciaCt = 0L;

    @Column(name = "descricao_md", columnDefinition = "TEXT")
    private String descricaoMd;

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
        if (this.sequenciaCt == null) this.sequenciaCt = 0L;
        if (this.ativo == null) this.ativo = true;
    }

    @PreUpdate
    void onUpdate() {
        this.atualizadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public ModuloTeste getPai() { return pai; }
    public void setPai(ModuloTeste pai) { this.pai = pai; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getSigla() { return sigla; }
    public void setSigla(String sigla) { this.sigla = sigla; }
    public Long getSequenciaCt() { return sequenciaCt; }
    public void setSequenciaCt(Long sequenciaCt) { this.sequenciaCt = sequenciaCt; }
    public String getDescricaoMd() { return descricaoMd; }
    public void setDescricaoMd(String descricaoMd) { this.descricaoMd = descricaoMd; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}