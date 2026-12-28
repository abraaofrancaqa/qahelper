package com.qahelper.anotacoes.daily;

import com.qahelper.anotacoes.daily.dto.RegistroDailyRequest;
import com.qahelper.anotacoes.daily.dto.RegistroDailyResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/anotacoes/daily")
public class RegistroDailyController {

    private final RegistroDailyService service;

    public RegistroDailyController(RegistroDailyService service) {
        this.service = service;
    }

    @GetMapping
    public List<RegistroDailyResponse> listar(
        @RequestParam(required = false) Long sistemaId,
        @RequestParam(required = false) Long versaoId
    ) {
        return service.listar(sistemaId, versaoId);
    }

    @GetMapping("/template")
    public Map<String, String> template() {
        return service.templatePrePreenchido();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RegistroDailyResponse criar(@Valid @RequestBody RegistroDailyRequest req) {
        return service.salvar(null, req);
    }

    @PutMapping("/{id}")
    public RegistroDailyResponse atualizar(
        @PathVariable Long id,
        @Valid @RequestBody RegistroDailyRequest req
    ) {
        return service.salvar(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}