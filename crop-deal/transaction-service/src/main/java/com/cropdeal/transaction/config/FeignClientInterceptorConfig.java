package com.cropdeal.transaction.config;

import feign.RequestInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Configuration
public class FeignClientInterceptorConfig {

    @Bean
    public RequestInterceptor feignRequestInterceptor() {
        return requestTemplate -> {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String authHeader = request.getHeader("Authorization");
                if (StringUtils.hasText(authHeader)) {
                    requestTemplate.header("Authorization", authHeader);
                }
                String roleHeader = request.getHeader("X-User-Role");
                if (requestTemplate.url().startsWith("/api/invoices")
                        || requestTemplate.url().startsWith("/api/receipts")
                        || requestTemplate.url().startsWith("/api/crops")) {
                    requestTemplate.header("X-User-Role", "ADMIN");
                } else if (StringUtils.hasText(roleHeader)) {
                    requestTemplate.header("X-User-Role", roleHeader);
                } else {
                    requestTemplate.header("X-User-Role", "ADMIN");
                }
                String idHeader = request.getHeader("X-User-Id");
                if (StringUtils.hasText(idHeader)) {
                    requestTemplate.header("X-User-Id", idHeader);
                }
                String emailHeader = request.getHeader("X-User-Email");
                if (StringUtils.hasText(emailHeader)) {
                    requestTemplate.header("X-User-Email", emailHeader);
                }
            } else {
                requestTemplate.header("X-User-Role", "ADMIN");
            }
        };
    }
}
