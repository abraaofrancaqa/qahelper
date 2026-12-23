package com.qahelper.extras.dispositivos;

import com.qahelper.extras.dispositivos.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dispositivos")
public class DispositivoController {

    private final DispositivoService service;

    public DispositivoController(DispositivoService service) {
        this.service = service;
    }

    @GetMapping
    public List<DispositivoResponse> listar(
        @RequestParam(required = false) TipoDispositivo tipo,
        @RequestParam(required = false) PlataformaDispositivo plataforma,
        @RequestParam(required = false) Boolean ativo,
        @RequestParam(required = false) String busca
    ) {
        return service.listar(tipo, plataforma, ativo, busca);
    }

    @GetMapping("/{id}")
    public DispositivoResponse buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @GetMapping("/{id}/vinculos")
    public Map<String, Long> contarVinculos(@PathVariable Long id) {
        return Map.of("vinculos", service.contarVinculos(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DispositivoResponse criar(@Valid @RequestBody DispositivoRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    public DispositivoResponse atualizar(@PathVariable Long id, @Valid @RequestBody DispositivoRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    public DispositivoResponse alterarStatus(@PathVariable Long id, @Valid @RequestBody DispositivoStatusRequest req) {
        return service.alterarStatus(id, req.ativo());
    }
}
