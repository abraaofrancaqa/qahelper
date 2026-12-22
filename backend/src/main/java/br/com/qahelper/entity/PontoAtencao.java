package br.com.qahelper.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "pontos_atencao")
public class PontoAtencao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 160)
    private String titulo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sistema_id")
    private Sistema sistema;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "versao_id")
    private Versao versao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ambiente_id")
    private Ambiente ambiente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responsavel_id")
    private MembroTime responsavel;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private SeveridadePonto severidade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private StatusPonto status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "origem_atividade_id")
    private Atividade origemAtividade;

    @Column(name = "detalhes_md", nullable = false, columnDefinition = "text")
    private String detalhesMd;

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
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public Versao getVersao() { return versao; }
    public void setVersao(Versao versao) { this.versao = versao; }
    public Ambiente getAmbiente() { return ambiente; }
    public void setAmbiente(Ambiente ambiente) { this.ambiente = ambiente; }
    public MembroTime getResponsavel() { return responsavel; }
    public void setResponsavel(MembroTime responsavel) { this.responsavel = responsavel; }
    public SeveridadePonto getSeveridade() { return severidade; }
    public void setSeveridade(SeveridadePonto severidade) { this.severidade = severidade; }
    public StatusPonto getStatus() { return status; }
    public void setStatus(StatusPonto status) { this.status = status; }
    public Atividade getOrigemAtividade() { return origemAtividade; }
    public void setOrigemAtividade(Atividade origemAtividade) { this.origemAtividade = origemAtividade; }
    public String getDetalhesMd() { return detalhesMd; }
    public void setDetalhesMd(String detalhesMd) { this.detalhesMd = detalhesMd; }
    public Instant getCriadoEm() { return criadoEm; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
