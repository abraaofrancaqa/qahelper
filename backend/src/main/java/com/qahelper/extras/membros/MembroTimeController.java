package com.qahelper.extras.membros;

import com.qahelper.extras.membros.dto.MembroTimeRequest;
import com.qahelper.extras.membros.dto.MembroTimeResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/extras/membros")
@Tag(name = "Extras — Membros do Time", description = "Cadastro, edição e inativação lógica dos integrantes do time")
public class MembroTimeController {

    private final MembroTimeService service;

    public MembroTimeController(MembroTimeService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista membros do time com filtros opcionais de busca, papel e status")
    public ResponseEntity<List<MembroTimeResponse>> listar(
        @RequestParam(required = false) String busca,
        @RequestParam(required = false) PapelMembro papel,
        @RequestParam(required = false) Boolean ativo
    ) {
        return ResponseEntity.ok(service.listar(busca, papel, ativo));
    }

    @GetMapping("/ativos")
    @Operation(summary = "Lista apenas membros ativos ordenados por ID crescente (uso em Dailies e selects)")
    public ResponseEntity<List<MembroTimeResponse>> listarAtivos() {
        return ResponseEntity.ok(service.listarAtivosParaDaily());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca um membro do time por ID")
    public ResponseEntity<MembroTimeResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @PostMapping
    @Operation(summary = "Cadastra um novo membro do time")
    public ResponseEntity<MembroTimeResponse> criar(@Valid @RequestBody MembroTimeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza dados de um membro do time")
    public ResponseEntity<MembroTimeResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody MembroTimeRequest request
    ) {
        return ResponseEntity.ok(service.atualizar(id, request));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Ativa ou inativa logicamente um membro do time (sem exclusão física)")
    public ResponseEntity<MembroTimeResponse> alterarStatus(
        @PathVariable Long id,
        @RequestBody Map<String, Boolean> body
    ) {
        Boolean ativo = body.getOrDefault("ativo", false);
        return ResponseEntity.ok(service.alterarStatus(id, ativo));
    }
}
