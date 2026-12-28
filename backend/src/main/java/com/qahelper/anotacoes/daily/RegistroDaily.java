package com.qahelper.anotacoes.daily;

import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.versoes.Versao;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "registros_daily")
public class RegistroDaily {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "data_referencia", nullable = false, unique = true)
    private LocalDate dataReferencia;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sistema_id")
    private Sistema sistema;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "versao_id")
    private Versao versao;

    @Column(name = "conteudo_md", columnDefinition = "TEXT", nullable = false)
    private String conteudoMd;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "atividades_ids", columnDefinition = "jsonb", nullable = false)
    private List<Long> atividadesIds = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "pontos_atencao_ids", columnDefinition = "jsonb", nullable = false)
    private List<Long> pontosAtencaoIds = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "bugs_reportados_ids", columnDefinition = "jsonb", nullable = false)
    private List<String> bugsReportadosIds = new ArrayList<>();

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    @PreUpdate
    void touch() {
        this.atualizadoEm = Instant.now();
        if (atividadesIds == null) atividadesIds = new ArrayList<>();
        if (pontosAtencaoIds == null) pontosAtencaoIds = new ArrayList<>();
        if (bugsReportadosIds == null) bugsReportadosIds = new ArrayList<>();
    }

    public Long getId() { return id; }
    public LocalDate getDataReferencia() { return dataReferencia; }
    public void setDataReferencia(LocalDate dataReferencia) { this.dataReferencia = dataReferencia; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public Versao getVersao() { return versao; }
    public void setVersao(Versao versao) { this.versao = versao; }
    public String getConteudoMd() { return conteudoMd; }
    public void setConteudoMd(String conteudoMd) { this.conteudoMd = conteudoMd; }
    public List<Long> getAtividadesIds() { return atividadesIds; }
    public void setAtividadesIds(List<Long> atividadesIds) { this.atividadesIds = atividadesIds; }
    public List<Long> getPontosAtencaoIds() { return pontosAtencaoIds; }
    public void setPontosAtencaoIds(List<Long> pontosAtencaoIds) { this.pontosAtencaoIds = pontosAtencaoIds; }
    public List<String> getBugsReportadosIds() { return bugsReportadosIds; }
    public void setBugsReportadosIds(List<String> bugsReportadosIds) { this.bugsReportadosIds = bugsReportadosIds; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}