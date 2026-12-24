package com.qahelper.atividades.minhasatividades;

import com.qahelper.extras.membros.MembroTime;
import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.versoes.Versao;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "minhas_atividades")
public class Atividade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String titulo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "membro_id")
    private MembroTime membro;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sistema_id")
    private Sistema sistema;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "versao_id")
    private Versao versao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusAtividade status = StatusAtividade.A_FAZER;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PrioridadeAtividade prioridade = PrioridadeAtividade.MEDIA;

    @Column(name = "descricao_md", columnDefinition = "TEXT")
    private String descricaoMd;

    @Column(name = "data_conclusao")
    private Instant dataConclusao;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    @PreUpdate
    void touch() {
        this.atualizadoEm = Instant.now();
        if (this.status == null) {
            this.status = StatusAtividade.A_FAZER;
        }
        if (this.prioridade == null) {
            this.prioridade = PrioridadeAtividade.MEDIA;
        }
        if (this.status == StatusAtividade.FINALIZADA && this.dataConclusao == null) {
            this.dataConclusao = Instant.now();
        } else if (this.status != StatusAtividade.FINALIZADA) {
            this.dataConclusao = null;
        }
    }

    public Long getId() { return id; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public MembroTime getMembro() { return membro; }
    public void setMembro(MembroTime membro) { this.membro = membro; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public Versao getVersao() { return versao; }
    public void setVersao(Versao versao) { this.versao = versao; }
    public StatusAtividade getStatus() { return status; }
    public void setStatus(StatusAtividade status) { this.status = status; }
    public PrioridadeAtividade getPrioridade() { return prioridade; }
    public void setPrioridade(PrioridadeAtividade prioridade) { this.prioridade = prioridade; }
    public String getDescricaoMd() { return descricaoMd; }
    public void setDescricaoMd(String descricaoMd) { this.descricaoMd = descricaoMd; }
    public Instant getDataConclusao() { return dataConclusao; }
    public void setDataConclusao(Instant dataConclusao) { this.dataConclusao = dataConclusao; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}