package br.com.qahelper.controller;

import br.com.qahelper.dto.RegistroDailyRequest;
import br.com.qahelper.dto.RegistroDailyResponse;
import br.com.qahelper.dto.RegistroDailyResumoResponse;
import br.com.qahelper.service.RegistroDailyService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/registros-daily")
public class RegistroDailyController {

    private final RegistroDailyService service;

    public RegistroDailyController(RegistroDailyService service) {
        this.service = service;
    }

    @GetMapping
    public List<RegistroDailyResumoResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) UUID sistemaId,
            @RequestParam(required = false) UUID versaoId) {
        return service.listar(busca, sistemaId, versaoId);
    }

    @GetMapping("/{id}")
    public RegistroDailyResponse obter(@PathVariable UUID id) {
        return service.obter(id);
    }

    @PostMapping
    public ResponseEntity<RegistroDailyResponse> criar(@Valid @RequestBody RegistroDailyRequest req) {
        RegistroDailyResponse criado = service.criar(req);
        return ResponseEntity.created(URI.create("/api/registros-daily/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public RegistroDailyResponse atualizar(@PathVariable UUID id, @Valid @RequestBody RegistroDailyRequest req) {
        return service.atualizar(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable UUID id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
