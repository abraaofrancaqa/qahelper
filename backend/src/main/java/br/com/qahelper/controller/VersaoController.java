package br.com.qahelper.controller;

import br.com.qahelper.dto.LiberarRequest;
import br.com.qahelper.dto.VersaoDependenciaResponse;
import br.com.qahelper.dto.VersaoRequest;
import br.com.qahelper.dto.VersaoResponse;
import br.com.qahelper.entity.StatusVersao;
import br.com.qahelper.service.VersaoService;
import jakarta.validation.Valid;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/versoes")
public class VersaoController {

    private final VersaoService service;

    public VersaoController(VersaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<VersaoResponse> listar(
            @RequestParam(required = false) UUID sistemaId,
            @RequestParam(required = false) StatusVersao status,
            @RequestParam(defaultValue = "false") boolean incluirArquivadas,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate,
            @RequestParam(required = false) String busca) {
        return service.listar(sistemaId, status, incluirArquivadas, de, ate, busca);
    }

    @GetMapping("/{id}")
    public VersaoResponse obter(@PathVariable UUID id) {
        return service.obter(id);
    }

    @GetMapping("/{id}/dependencias")
    public VersaoDependenciaResponse dependencias(@PathVariable UUID id) {
        return service.dependencias(id);
    }

    @PostMapping
    public ResponseEntity<VersaoResponse> criar(@Valid @RequestBody VersaoRequest req) {
        VersaoResponse criada = service.criar(req);
        return ResponseEntity.created(URI.create("/api/versoes/" + criada.id())).body(criada);
    }

    @PutMapping("/{id}")
    public VersaoResponse atualizar(@PathVariable UUID id, @Valid @RequestBody VersaoRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/liberar")
    public VersaoResponse liberar(@PathVariable UUID id, @RequestBody(required = false) LiberarRequest req) {
        return service.liberar(id, req);
    }

    @PatchMapping("/{id}/arquivar")
    public VersaoResponse arquivar(@PathVariable UUID id) {
        return service.arquivar(id);
    }

    @PatchMapping("/{id}/reativar")
    public VersaoResponse reativar(@PathVariable UUID id) {
        return service.reativar(id);
    }
}
