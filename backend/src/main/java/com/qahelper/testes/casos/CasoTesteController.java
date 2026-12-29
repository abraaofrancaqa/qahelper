package com.qahelper.testes.casos;

import com.qahelper.testes.casos.dto.CasoTesteRequest;
import com.qahelper.testes.casos.dto.CasoTesteResponse;
import com.qahelper.testes.casos.dto.DuplicarCasoRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/testes/casos")
public class CasoTesteController {

    private final CasoTesteService service;

    public CasoTesteController(CasoTesteService service) {
        this.service = service;
    }

    @GetMapping
    public List<CasoTesteResponse> listar(
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) Long moduloId,
        @RequestParam(required = false) Long submoduloId,
        @RequestParam(required = false) TipoCasoTeste tipo,
        @RequestParam(required = false) PrioridadeTeste prioridade,
        @RequestParam(required = false) Boolean ativo,
        @RequestParam(required = false) String q
    ) {
        return service.listar(sistemaId, moduloId, submoduloId, tipo, prioridade, ativo, q);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CasoTesteResponse criar(@Valid @RequestBody CasoTesteRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    public CasoTesteResponse atualizar(@PathVariable Long id, @Valid @RequestBody CasoTesteRequest req) {
        return service.atualizar(id, req);
    }

    @PostMapping("/{id}/duplicar")
    @ResponseStatus(HttpStatus.CREATED)
    public CasoTesteResponse duplicar(
        @PathVariable Long id,
        @RequestBody(required = false) DuplicarCasoRequest req
    ) {
        return service.duplicar(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@PathVariable Long id) {
        service.inativar(id);
    }
}