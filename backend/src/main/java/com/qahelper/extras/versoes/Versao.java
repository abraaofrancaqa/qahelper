package com.qahelper.extras.versoes;

import com.qahelper.extras.sistemas.Sistema;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "versoes")
public class Versao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sistema_id", nullable = false)
    private Sistema sistema;

    @Column(name = "codigo_versao", nullable = false, length = 60)
    private String codigoVersao;

    @Column(length = 120)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusVersao status = StatusVersao.PLANEJADA;

    @Column(name = "data_prevista_release")
    private LocalDate dataPrevistaRelease;

    @Column(name = "data_liberacao")
    private LocalDate dataLiberacao;

    @Column(name = "notas_md", columnDefinition = "TEXT")
    private String notasMd;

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
        if (this.status == null) this.status = StatusVersao.PLANEJADA;
        if (this.ativo == null) this.ativo = true;
    }

    @PreUpdate
    void onUpdate() {
        this.atualizadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public String getCodigoVersao() { return codigoVersao; }
    public void setCodigoVersao(String codigoVersao) { this.codigoVersao = codigoVersao; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public StatusVersao getStatus() { return status; }
    public void setStatus(StatusVersao status) { this.status = status; }
    public LocalDate getDataPrevistaRelease() { return dataPrevistaRelease; }
    public void setDataPrevistaRelease(LocalDate dataPrevistaRelease) { this.dataPrevistaRelease = dataPrevistaRelease; }
    public LocalDate getDataLiberacao() { return dataLiberacao; }
    public void setDataLiberacao(LocalDate dataLiberacao) { this.dataLiberacao = dataLiberacao; }
    public String getNotasMd() { return notasMd; }
    public void setNotasMd(String notasMd) { this.notasMd = notasMd; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public Instant getCriadoEm() { return criadoEm; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
