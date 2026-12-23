package com.qahelper.extras.membros;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "membros_time")
public class MembroTime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(length = 180)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PapelMembro papel;

    @Column(name = "frente_atuacao", length = 120)
    private String frenteAtuacao;

    @Column(name = "observacoes_md", columnDefinition = "TEXT")
    private String observacoesMd;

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
        if (this.ativo == null) {
            this.ativo = true;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public PapelMembro getPapel() { return papel; }
    public void setPapel(PapelMembro papel) { this.papel = papel; }
    public String getFrenteAtuacao() { return frenteAtuacao; }
    public void setFrenteAtuacao(String frenteAtuacao) { this.frenteAtuacao = frenteAtuacao; }
    public String getObservacoesMd() { return observacoesMd; }
    public void setObservacoesMd(String observacoesMd) { this.observacoesMd = observacoesMd; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
