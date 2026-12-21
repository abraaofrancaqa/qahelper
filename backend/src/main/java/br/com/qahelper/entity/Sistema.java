package br.com.qahelper.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sistemas")
public class Sistema {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(nullable = false, length = 10)
    private String sigla;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_aplicacao", nullable = false, length = 20)
    private TipoAplicacao tipoAplicacao;

    @Column(name = "repositorio_url", length = 500)
    private String repositorioUrl;

    @Column(name = "descricao_md", columnDefinition = "text")
    private String descricaoMd;

    @Column(nullable = false)
    private boolean ativo = true;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    void antesDeCriar() {
        criadoEm = Instant.now();
        atualizadoEm = criadoEm;
    }

    @PreUpdate
    void antesDeAtualizar() {
        atualizadoEm = Instant.now();
    }

    public UUID getId() { return id; }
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
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
    public Instant getCriadoEm() { return criadoEm; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
