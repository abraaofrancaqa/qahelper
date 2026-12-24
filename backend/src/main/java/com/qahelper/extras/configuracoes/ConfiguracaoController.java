package com.qahelper.extras.configuracoes;

import com.qahelper.extras.configuracoes.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/configuracoes")
public class ConfiguracaoController {

    private final ConfiguracaoService service;

    public ConfiguracaoController(ConfiguracaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ConfiguracaoResponse> listar(
        @RequestParam(required = false) EscopoConfiguracao escopo,
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) String busca
    ) {
        return service.listar(escopo, sistemaId, busca);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ConfiguracaoResponse criar(@Valid @RequestBody ConfiguracaoRequest req) {
        return service.salvar(null, req);
    }

    @PutMapping("/{id}")
    public ConfiguracaoResponse atualizar(@PathVariable Long id, @Valid @RequestBody ConfiguracaoRequest req) {
        return service.salvar(id, req);
    }

    @PostMapping("/exportar")
    public ExportacaoResponse exportar(@RequestBody ExportacaoRequest req) {
        return service.exportar(req);
    }
}
