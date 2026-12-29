package com.qahelper.testes.casos;

import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.testes.modulos.ModuloTeste;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "casos_de_teste")
public class CasoTeste {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 48)
    private String codigo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sistema_id", nullable = false)
    private Sistema sistema;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "modulo_id", nullable = false)
    private ModuloTeste modulo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "submodulo_id", nullable = false)
    private ModuloTeste submodulo;

    @Column(nullable = false, length = 200)
    private String titulo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private TipoCasoTeste tipo;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_execucao", nullable = false, length = 24)
    private TipoExecucaoTeste tipoExecucao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private PrioridadeTeste prioridade;

    @Column(name = "pre_condicoes_md", columnDefinition = "TEXT")
    private String preCondicoesMd;

    @Column(name = "passos_md", columnDefinition = "TEXT", nullable = false)
    private String passosMd;

    @Column(name = "resultado_esperado_md", columnDefinition = "TEXT", nullable = false)
    private String resultadoEsperadoMd;

    @Column(name = "payload_ref_id")
    private Long payloadRefId;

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
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public ModuloTeste getModulo() { return modulo; }
    public void setModulo(ModuloTeste modulo) { this.modulo = modulo; }
    public ModuloTeste getSubmodulo() { return submodulo; }
    public void setSubmodulo(ModuloTeste submodulo) { this.submodulo = submodulo; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public TipoCasoTeste getTipo() { return tipo; }
    public void setTipo(TipoCasoTeste tipo) { this.tipo = tipo; }
    public TipoExecucaoTeste getTipoExecucao() { return tipoExecucao; }
    public void setTipoExecucao(TipoExecucaoTeste tipoExecucao) { this.tipoExecucao = tipoExecucao; }
    public PrioridadeTeste getPrioridade() { return prioridade; }
    public void setPrioridade(PrioridadeTeste prioridade) { this.prioridade = prioridade; }
    public String getPreCondicoesMd() { return preCondicoesMd; }
    public void setPreCondicoesMd(String preCondicoesMd) { this.preCondicoesMd = preCondicoesMd; }
    public String getPassosMd() { return passosMd; }
    public void setPassosMd(String passosMd) { this.passosMd = passosMd; }
    public String getResultadoEsperadoMd() { return resultadoEsperadoMd; }
    public void setResultadoEsperadoMd(String resultadoEsperadoMd) { this.resultadoEsperadoMd = resultadoEsperadoMd; }
    public Long getPayloadRefId() { return payloadRefId; }
    public void setPayloadRefId(Long payloadRefId) { this.payloadRefId = payloadRefId; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}