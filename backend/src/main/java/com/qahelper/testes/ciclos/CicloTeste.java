package com.qahelper.testes.ciclos;

import com.qahelper.extras.ambientes.Ambiente;
import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.versoes.Versao;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ciclos_de_teste")
public class CicloTeste {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String codigo;

    @Column(nullable = false, length = 180)
    private String nome;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sistema_id", nullable = false)
    private Sistema sistema;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "versao_id", nullable = false)
    private Versao versao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ambiente_id", nullable = false)
    private Ambiente ambiente;

    @Column(name = "suite_id")
    private Long suiteId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrigemCiclo origem = OrigemCiclo.MANUAL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private StatusCiclo status = StatusCiclo.RASCUNHO;

    @Column(name = "external_run_id", length = 120)
    private String externalRunId;

    @Column(name = "resumo_md", columnDefinition = "TEXT")
    private String resumoMd;

    @Column(name = "motivo_falha", length = 400)
    private String motivoFalha;

    @Column(name = "iniciado_em")
    private Instant iniciadoEm;

    @Column(name = "finalizado_em")
    private Instant finalizadoEm;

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
        if (this.origem == null) this.origem = OrigemCiclo.MANUAL;
        if (this.status == null) this.status = StatusCiclo.RASCUNHO;
        if (this.ativo == null) this.ativo = true;
    }

    @PreUpdate
    void onUpdate() {
        this.atualizadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public Versao getVersao() { return versao; }
    public void setVersao(Versao versao) { this.versao = versao; }
    public Ambiente getAmbiente() { return ambiente; }
    public void setAmbiente(Ambiente ambiente) { this.ambiente = ambiente; }
    public Long getSuiteId() { return suiteId; }
    public void setSuiteId(Long suiteId) { this.suiteId = suiteId; }
    public OrigemCiclo getOrigem() { return origem; }
    public void setOrigem(OrigemCiclo origem) { this.origem = origem; }
    public StatusCiclo getStatus() { return status; }
    public void setStatus(StatusCiclo status) { this.status = status; }
    public String getExternalRunId() { return externalRunId; }
    public void setExternalRunId(String externalRunId) { this.externalRunId = externalRunId; }
    public String getResumoMd() { return resumoMd; }
    public void setResumoMd(String resumoMd) { this.resumoMd = resumoMd; }
    public String getMotivoFalha() { return motivoFalha; }
    public void setMotivoFalha(String motivoFalha) { this.motivoFalha = motivoFalha; }
    public Instant getIniciadoEm() { return iniciadoEm; }
    public void setIniciadoEm(Instant iniciadoEm) { this.iniciadoEm = iniciadoEm; }
    public Instant getFinalizadoEm() { return finalizadoEm; }
    public void setFinalizadoEm(Instant finalizadoEm) { this.finalizadoEm = finalizadoEm; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}