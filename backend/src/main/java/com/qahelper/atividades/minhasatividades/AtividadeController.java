package com.qahelper.atividades.minhasatividades;

import com.qahelper.atividades.minhasatividades.dto.AtividadeRequest;
import com.qahelper.atividades.minhasatividades.dto.AtividadeResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/atividades/minhas-atividades")
public class AtividadeController {

    private final AtividadeService service;

    public AtividadeController(AtividadeService service) {
        this.service = service;
    }

    @GetMapping
    public List<AtividadeResponse> listar(
        @RequestParam(required = false) StatusAtividade status,
        @RequestParam(required = false) PrioridadeAtividade prioridade,
        @RequestParam(required = false) Long membroId,
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) Long versaoId
    ) {
        return service.listar(status, prioridade, membroId, sistemaId, versaoId);
    }

    @GetMapping("/daily")
    public List<AtividadeResponse> listarParaDaily() {
        return service.listarParaDaily();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AtividadeResponse criar(@Valid @RequestBody AtividadeRequest req) {
        return service.salvar(null, req);
    }

    @PutMapping("/{id}")
    public AtividadeResponse atualizar(
        @PathVariable Long id,
        @Valid @RequestBody AtividadeRequest req
    ) {
        return service.salvar(id, req);
    }

    @PatchMapping("/{id}/status")
    public AtividadeResponse alterarStatus(
        @PathVariable Long id,
        @RequestParam StatusAtividade status
    ) {
        return service.atualizarStatus(id, status);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}