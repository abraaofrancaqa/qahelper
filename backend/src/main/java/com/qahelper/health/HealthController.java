package com.qahelper.health;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.OffsetDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
@Tag(name = "Infraestrutura", description = "Endpoints de verificação de saúde da API")
public class HealthController {

    @GetMapping
    @Operation(summary = "Verifica se o backend do QA Helper está operacional")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "qa-helper-backend",
                "timestamp", OffsetDateTime.now().toString()
        ));
    }
}
