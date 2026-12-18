package com.cropdeal.gateway.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.net.URI;

@RestController
@RequiredArgsConstructor
public class SwaggerUiController {

    private final WebClient.Builder webClientBuilder;

    private static final String SWAGGER_HTML = """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                    <title>Crop Deal API Docs</title>
                
                    <link rel="stylesheet"
                          href="https://unpkg.com/swagger-ui-dist/swagger-ui.css">
                </head>
                <body>
                
                <div id="swagger-ui"></div>
                
                <script src="https://unpkg.com/swagger-ui-dist/swagger-ui-bundle.js"></script>
                <script src="https://unpkg.com/swagger-ui-dist/swagger-ui-standalone-preset.js"></script>
                
                <script>
                window.onload = () => {
                    SwaggerUIBundle({
                        urls: [
                            { url: "/v3/api-docs/user-service", name: "User Service" },
                            { url: "/v3/api-docs/crop-service", name: "Crop Service" },
                            { url: "/v3/api-docs/transaction-service", name: "Transaction Service" },
                            { url: "/v3/api-docs/reporting-service", name: "Reporting Service" }
                        ],
                        dom_id: "#swagger-ui",
                        presets: [
                            SwaggerUIBundle.presets.apis,
                            SwaggerUIStandalonePreset
                        ],
                        layout: "StandaloneLayout",
                        persistAuthorization: true
                    });
                };
                </script>
                
                </body>
                </html>
                """;


    @GetMapping(
            value = {
                    "/swagger-ui.html",
                    "/swagger-ui",
                    "/swagger-ui/",
                    "/swagger-ui/index.html"
            },
            produces = MediaType.TEXT_HTML_VALUE
    )
    public Mono<String> swaggerUi() {
        return Mono.just(SWAGGER_HTML);
    }

    @GetMapping(
            value = "/v3/api-docs/{serviceName}",
            produces = MediaType.APPLICATION_JSON_VALUE
    )
    public Mono<String> getServiceApiDocs(@PathVariable String serviceName) {

        return webClientBuilder.build()
                .get()
                .uri("http://" + serviceName + "/v3/api-docs")
                .retrieve()
                .bodyToMono(String.class)
                .onErrorResume(e -> emptyDocs(serviceName));
    }

    private Mono<String> emptyDocs(String serviceName) {
        return Mono.just("""
                {
                  "openapi":"3.0.1",
                  "info":{
                    "title":"%s",
                    "version":"1.0.0"
                  },
                  "paths":{}
                }
                """.formatted(serviceName));
    }

    @GetMapping("/")
    public Mono<Void> root(ServerHttpResponse response) {
        response.setStatusCode(HttpStatus.FOUND);
        response.getHeaders().setLocation(URI.create("/swagger-ui.html"));
        return response.setComplete();
    }
}