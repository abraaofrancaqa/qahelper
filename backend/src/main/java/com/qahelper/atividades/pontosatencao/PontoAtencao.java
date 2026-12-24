package com.qahelper.atividades.pontosatencao;

import com.qahelper.extras.ambientes.Ambiente;
import com.qahelper.extras.membros.MembroTime;
import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.versoes.Versao;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "pontos_atencao")
public class PontoAtencao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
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
    @Column(nullable = false, length = 20)
    private SeveridadePontoAtencao severidade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusPontoAtencao status = StatusPontoAtencao.ABERTO;

    @Column(name = "origem_atividade_id")
    private Long origemAtividadeId;

    @Column(name = "detalhes_md", nullable = false, columnDefinition = "TEXT")
    private String detalhesMd;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    @PreUpdate
    void touch() {
        this.atualizadoEm = Instant.now();
        if (this.status == null) {
            this.status = StatusPontoAtencao.ABERTO;
        }
    }

    // Getters e setters
    public Long getId() { return id; }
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
    public SeveridadePontoAtencao getSeveridade() { return severidade; }
    public void setSeveridade(SeveridadePontoAtencao severidade) { this.severidade = severidade; }
    public StatusPontoAtencao getStatus() { return status; }
    public void setStatus(StatusPontoAtencao status) { this.status = status; }
    public Long getOrigemAtividadeId() { return origemAtividadeId; }
    public void setOrigemAtividadeId(Long origemAtividadeId) { this.origemAtividadeId = origemAtividadeId; }
    public String getDetalhesMd() { return detalhesMd; }
    public void setDetalhesMd(String detalhesMd) { this.detalhesMd = detalhesMd; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}