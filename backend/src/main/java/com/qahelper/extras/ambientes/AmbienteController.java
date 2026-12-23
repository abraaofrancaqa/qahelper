package com.qahelper.extras.ambientes;

import com.qahelper.extras.ambientes.dto.AmbienteRequest;
import com.qahelper.extras.ambientes.dto.AmbienteResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/extras/ambientes")
@Tag(name = "Extras — Ambientes", description = "Cadastro, edição e inativação lógica de ambientes (DEV, HMG, SANDBOX, PRD)")
public class AmbienteController {

    private final AmbienteService service;

    public AmbienteController(AmbienteService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista ambientes com filtros opcionais de sistema, tipo, status e busca")
    public ResponseEntity<List<AmbienteResponse>> listar(
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) TipoAmbiente tipo,
        @RequestParam(required = false) Boolean ativo,
        @RequestParam(required = false) String busca
    ) {
        return ResponseEntity.ok(service.listar(sistemaId, tipo, ativo, busca));
    }

    @GetMapping("/ativos")
    @Operation(summary = "Lista apenas ambientes ativos (para selects de novas execuções e cadastros)")
    public ResponseEntity<List<AmbienteResponse>> listarAtivos(
        @RequestParam(required = false) Long sistemaId
    ) {
        return ResponseEntity.ok(service.listarAtivos(sistemaId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca um ambiente por ID")
    public ResponseEntity<AmbienteResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @PostMapping
    @Operation(summary = "Cadastra um novo ambiente")
    public ResponseEntity<AmbienteResponse> criar(@Valid @RequestBody AmbienteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza dados de um ambiente")
    public ResponseEntity<AmbienteResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody AmbienteRequest request
    ) {
        return ResponseEntity.ok(service.atualizar(id, request));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Ativa ou inativa logicamente um ambiente (sem exclusão física)")
    public ResponseEntity<AmbienteResponse> alterarStatus(
        @PathVariable Long id,
        @RequestBody Map<String, Boolean> body
    ) {
        Boolean ativo = body.getOrDefault("ativo", false);
        return ResponseEntity.ok(service.alterarStatus(id, ativo));
    }
}
