package com.qahelper.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI qaHelperOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("QA Helper API")
                        .version("0.1.0")
                        .description("API REST do QA Helper — Gestão do Ciclo de Vida de QA"));
    }
}
