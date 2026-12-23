package com.qahelper.extras.versoes;

import com.qahelper.extras.versoes.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/versoes")
public class VersaoController {

    private final VersaoService service;

    public VersaoController(VersaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<VersaoResponse> listar(
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) StatusVersao status,
        @RequestParam(required = false) Boolean ativo,
        @RequestParam(required = false) String busca
    ) {
        return service.listar(sistemaId, status, ativo, busca);
    }

    @GetMapping("/{id}")
    public VersaoResponse buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VersaoResponse criar(@Valid @RequestBody VersaoRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    public VersaoResponse atualizar(@PathVariable Long id, @Valid @RequestBody VersaoRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    public VersaoResponse alterarStatus(@PathVariable Long id, @Valid @RequestBody VersaoStatusRequest req) {
        return service.alterarStatus(id, req);
    }
}
