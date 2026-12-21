package br.com.qahelper.controller;

import br.com.qahelper.dto.AmbienteDependenciaResponse;
import br.com.qahelper.dto.AmbienteRequest;
import br.com.qahelper.dto.AmbienteResponse;
import br.com.qahelper.entity.TipoAmbiente;
import br.com.qahelper.service.AmbienteService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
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
@RequestMapping("/api/ambientes")
public class AmbienteController {

    private final AmbienteService service;

    public AmbienteController(AmbienteService service) {
        this.service = service;
    }

    @GetMapping
    public List<AmbienteResponse> listar(
            @RequestParam(required = false) UUID sistemaId,
            @RequestParam(required = false) TipoAmbiente tipo,
            @RequestParam(defaultValue = "ativos") String status,
            @RequestParam(required = false) String busca) {
        return service.listar(sistemaId, tipo, status, busca);
    }

    @GetMapping("/{id}")
    public AmbienteResponse obter(@PathVariable UUID id) {
        return service.obter(id);
    }

    @GetMapping("/{id}/dependencias")
    public AmbienteDependenciaResponse dependencias(@PathVariable UUID id) {
        return service.dependencias(id);
    }

    @PostMapping
    public ResponseEntity<AmbienteResponse> criar(@Valid @RequestBody AmbienteRequest req) {
        AmbienteResponse criado = service.criar(req);
        return ResponseEntity.created(URI.create("/api/ambientes/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public AmbienteResponse atualizar(@PathVariable UUID id, @Valid @RequestBody AmbienteRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/inativar")
    public AmbienteResponse inativar(@PathVariable UUID id) {
        return service.inativar(id);
    }

    @PatchMapping("/{id}/reativar")
    public AmbienteResponse reativar(@PathVariable UUID id) {
        return service.reativar(id);
    }
}
