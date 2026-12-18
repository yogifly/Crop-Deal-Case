package com.cropdeal.gateway.controller;

import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.Test;
import org.springframework.mock.http.server.reactive.MockServerHttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
@RequiredArgsConstructor
class SwaggerUiControllerTest {

    private final SwaggerUiController controller = new SwaggerUiController();

    @Test
    void testSwaggerUiReturnsHtml() {
        String html = controller.swaggerUi().block();
        assertNotNull(html);
        assertTrue(html.contains("Crop Deal - API Gateway Documentation"));
        assertTrue(html.contains("SwaggerUIBundle"));
        assertTrue(html.contains("/v3/api-docs/user-service"));
        assertTrue(html.contains("/v3/api-docs/crop-service"));
        assertTrue(html.contains("/v3/api-docs/transaction-service"));
        assertTrue(html.contains("/v3/api-docs/reporting-service"));
    }

    @Test
    void testRootRedirectsToSwaggerUi() {
        MockServerHttpResponse response = new MockServerHttpResponse();
        controller.root(response).block();

        assertEquals(302, response.getStatusCode().value());
        assertEquals("/swagger-ui.html", response.getHeaders().getLocation().toString());
    }

    @Test
    void testGetServiceApiDocsFallback() {
        String docs = controller.getServiceApiDocs("unknown-service").block();
        assertNotNull(docs);
        assertTrue(docs.contains("unknown-service"));
    }
}
