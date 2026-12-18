package com.cropdeal.reporting.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

/**
 * Lightweight Gateway Header Authentication Filter.
 * Authentication is performed centrally at the API Gateway.
 * This filter extracts trusted gateway headers (X-User-Role, X-User-Email)
 * and populates the Spring SecurityContext for @PreAuthorize method security.
 */
@Slf4j
@Component
public class GatewayHeaderFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String role = request.getHeader("X-User-Role");

        if (StringUtils.hasText(role)) {
            String authority = role.startsWith("ROLE_") ? role.toUpperCase() : "ROLE_" + role.toUpperCase();
            String email = request.getHeader("X-User-Email");

            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    email != null ? email : "gateway-user",
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority(authority))
            );
            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            log.debug("Populated SecurityContext from Gateway header: role={}, email={}", role, email);
        }

        filterChain.doFilter(request, response);
    }
}
