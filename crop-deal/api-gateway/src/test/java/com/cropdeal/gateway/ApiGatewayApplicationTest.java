package com.cropdeal.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
class ApiGatewayApplicationTest {

    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.cloud.gateway.config.GatewayProperties gatewayProperties;

    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.cloud.gateway.route.RouteLocator routeLocator;

    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.core.env.Environment environment;

    @Test
    void contextLoads() {
        org.junit.jupiter.api.Assertions.assertFalse(gatewayProperties.getRoutes().isEmpty());
        java.util.List<org.springframework.cloud.gateway.route.Route> routes = routeLocator.getRoutes().collectList().block();
        org.junit.jupiter.api.Assertions.assertNotNull(routes);
        org.junit.jupiter.api.Assertions.assertFalse(routes.isEmpty());
    }
}
