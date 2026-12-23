package com.qahelper.extras.sistemas;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "sistemas")
public class Sistema {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, length = 20)
    private String sigla;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_aplicacao", nullable = false, length = 20)
    private TipoAplicacao tipoAplicacao;

    @Column(name = "repositorio_url", length = 500)
    private String repositorioUrl;

    @Column(name = "descricao_md", columnDefinition = "TEXT")
    private String descricaoMd;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.ativo == null) this.ativo = true;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getSigla() { return sigla; }
    public void setSigla(String sigla) { this.sigla = sigla; }
    public TipoAplicacao getTipoAplicacao() { return tipoAplicacao; }
    public void setTipoAplicacao(TipoAplicacao tipoAplicacao) { this.tipoAplicacao = tipoAplicacao; }
    public String getRepositorioUrl() { return repositorioUrl; }
    public void setRepositorioUrl(String repositorioUrl) { this.repositorioUrl = repositorioUrl; }
    public String getDescricaoMd() { return descricaoMd; }
    public void setDescricaoMd(String descricaoMd) { this.descricaoMd = descricaoMd; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
