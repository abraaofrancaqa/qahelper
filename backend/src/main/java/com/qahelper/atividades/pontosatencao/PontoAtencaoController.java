package com.qahelper.atividades.pontosatencao;

import com.qahelper.atividades.pontosatencao.dto.PontoAtencaoRequest;
import com.qahelper.atividades.pontosatencao.dto.PontoAtencaoResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/atividades/pontos-atencao")
public class PontoAtencaoController {

    private final PontoAtencaoService service;

    public PontoAtencaoController(PontoAtencaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<PontoAtencaoResponse> listar(
        @RequestParam(required = false) StatusPontoAtencao status,
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) Long versaoId,
        @RequestParam(required = false) SeveridadePontoAtencao severidade
    ) {
        return service.listar(status, sistemaId, versaoId, severidade);
    }

    @GetMapping("/daily")
    public List<PontoAtencaoResponse> listarParaDaily() {
        return service.listarParaDaily();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PontoAtencaoResponse criar(@Valid @RequestBody PontoAtencaoRequest req) {
        return service.salvar(null, req);
    }

    @PutMapping("/{id}")
    public PontoAtencaoResponse atualizar(
        @PathVariable Long id,
        @Valid @RequestBody PontoAtencaoRequest req
    ) {
        return service.salvar(id, req);
    }

    @PatchMapping("/{id}/status")
    public PontoAtencaoResponse alterarStatus(
        @PathVariable Long id,
        @RequestParam StatusPontoAtencao status
    ) {
        return service.atualizarStatus(id, status);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}