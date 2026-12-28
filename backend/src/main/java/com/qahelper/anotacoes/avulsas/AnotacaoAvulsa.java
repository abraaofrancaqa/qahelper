package com.qahelper.anotacoes.avulsas;

import com.qahelper.extras.sistemas.Sistema;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "anotacoes_avulsas")
public class AnotacaoAvulsa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String titulo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sistema_id")
    private Sistema sistema;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "tags_json", columnDefinition = "jsonb", nullable = false)
    private List<String> tagsJson = new ArrayList<>();

    @Column(name = "conteudo_md", columnDefinition = "TEXT", nullable = false)
    private String conteudoMd;

    @Column(nullable = false)
    private boolean fixada = false;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    @PreUpdate
    void touch() {
        this.atualizadoEm = Instant.now();
        if (this.tagsJson == null) {
            this.tagsJson = new ArrayList<>();
        }
    }

    public Long getId() { return id; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public List<String> getTagsJson() { return tagsJson; }
    public void setTagsJson(List<String> tagsJson) { this.tagsJson = tagsJson; }
    public String getConteudoMd() { return conteudoMd; }
    public void setConteudoMd(String conteudoMd) { this.conteudoMd = conteudoMd; }
    public boolean isFixada() { return fixada; }
    public void setFixada(boolean fixada) { this.fixada = fixada; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}