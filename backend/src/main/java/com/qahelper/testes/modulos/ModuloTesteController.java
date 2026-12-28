package com.qahelper.testes.modulos;

import com.qahelper.testes.modulos.dto.ModuloTesteRequest;
import com.qahelper.testes.modulos.dto.ModuloTesteResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/testes/modulos")
public class ModuloTesteController {

    private final ModuloTesteService service;

    public ModuloTesteController(ModuloTesteService service) {
        this.service = service;
    }

    @GetMapping
    public List<ModuloTesteResponse> listar(
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(defaultValue = "false") boolean apenasAtivos
    ) {
        return service.listarArvore(sistemaId, apenasAtivos);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ModuloTesteResponse criar(@Valid @RequestBody ModuloTesteRequest req) {
        return service.salvar(null, req);
    }

    @PutMapping("/{id}")
    public ModuloTesteResponse atualizar(
        @PathVariable Long id,
        @Valid @RequestBody ModuloTesteRequest req
    ) {
        return service.salvar(id, req);
    }

    @PatchMapping("/{id}/toggle-ativo")
    public ModuloTesteResponse alternarAtivo(@PathVariable Long id) {
        return service.alternarAtivo(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluirOuInativar(id);
    }
}