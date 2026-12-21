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
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "versoes")
public class Versao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sistema_id", nullable = false)
    private Sistema sistema;

    @Column(name = "codigo_versao", nullable = false, length = 60)
    private String codigoVersao;

    @Column(length = 120)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusVersao status;

    @Column(name = "data_prevista_release")
    private LocalDate dataPrevistaRelease;

    @Column(name = "data_liberacao")
    private LocalDate dataLiberacao;

    @Column(name = "notas_md", columnDefinition = "text")
    private String notasMd;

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
    public Sistema getSistema() { return sistema; }
    public void setSistema(Sistema sistema) { this.sistema = sistema; }
    public String getCodigoVersao() { return codigoVersao; }
    public void setCodigoVersao(String codigoVersao) { this.codigoVersao = codigoVersao; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public StatusVersao getStatus() { return status; }
    public void setStatus(StatusVersao status) { this.status = status; }
    public LocalDate getDataPrevistaRelease() { return dataPrevistaRelease; }
    public void setDataPrevistaRelease(LocalDate d) { this.dataPrevistaRelease = d; }
    public LocalDate getDataLiberacao() { return dataLiberacao; }
    public void setDataLiberacao(LocalDate d) { this.dataLiberacao = d; }
    public String getNotasMd() { return notasMd; }
    public void setNotasMd(String notasMd) { this.notasMd = notasMd; }
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
    public Instant getCriadoEm() { return criadoEm; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
