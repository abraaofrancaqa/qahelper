 package com.qahelper.anotacoes.avulsas;

import com.qahelper.anotacoes.avulsas.dto.AnotacaoAvulsaRequest;
import com.qahelper.anotacoes.avulsas.dto.AnotacaoAvulsaResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/anotacoes/avulsas")
public class AnotacaoAvulsaController {

    private final AnotacaoAvulsaService service;

    public AnotacaoAvulsaController(AnotacaoAvulsaService service) {
        this.service = service;
    }

    @GetMapping
    public List<AnotacaoAvulsaResponse> listar(
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) Boolean fixada,
        @RequestParam(required = false) String tag,
        @RequestParam(required = false) String q
    ) {
        return service.listar(sistemaId, fixada, tag, q);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AnotacaoAvulsaResponse criar(@Valid @RequestBody AnotacaoAvulsaRequest req) {
        return service.salvar(null, req);
    }

    @PutMapping("/{id}")
    public AnotacaoAvulsaResponse atualizar(
        @PathVariable Long id,
        @Valid @RequestBody AnotacaoAvulsaRequest req
    ) {
        return service.salvar(id, req);
    }

    @PatchMapping("/{id}/fixada")
    public AnotacaoAvulsaResponse alternarFixada(@PathVariable Long id) {
        return service.alternarFixada(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}