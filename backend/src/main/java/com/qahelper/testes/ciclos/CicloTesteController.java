package com.qahelper.testes.ciclos;

import com.qahelper.testes.ciclos.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/testes/ciclos")
public class CicloTesteController {

    private final CicloTesteService service;

    public CicloTesteController(CicloTesteService service) {
        this.service = service;
    }

    @GetMapping
    public List<CicloTesteResponse> listar(
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) Long versaoId,
        @RequestParam(required = false) Long ambienteId,
        @RequestParam(required = false) StatusCiclo status,
        @RequestParam(required = false) OrigemCiclo origem,
        @RequestParam(required = false) String q
    ) {
        return service.listar(sistemaId, versaoId, ambienteId, status, origem, q);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CicloTesteResponse criar(@Valid @RequestBody CicloTesteRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    public CicloTesteResponse atualizar(@PathVariable Long id, @Valid @RequestBody CicloTesteRequest req) {
        return service.atualizar(id, req);
    }

    @PostMapping("/automacao/disparar")
    @ResponseStatus(HttpStatus.CREATED)
    public CicloTesteResponse dispararAutomacao(@Valid @RequestBody DispararAutomacaoRequest req) {
        return service.dispararAutomacao(req);
    }

    @PostMapping("/{id}/reprocessar")
    public CicloTesteResponse reprocessar(
        @PathVariable Long id,
        @RequestBody(required = false) Map<String, String> body
    ) {
        String pipelineKey = body != null ? body.get("pipelineKey") : null;
        String webhookUrl = body != null ? body.get("webhookUrl") : null;
        return service.reprocessarDisparo(id, pipelineKey, webhookUrl);
    }

    @PostMapping("/callback")
    public CicloTesteResponse callback(@Valid @RequestBody CallbackCicloRequest req) {
        return service.processarCallback(req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@PathVariable Long id) {
        service.inativar(id);
    }
}