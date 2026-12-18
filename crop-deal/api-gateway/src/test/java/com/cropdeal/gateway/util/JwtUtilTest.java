package com.cropdeal.gateway.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private JwtUtil jwtUtil;
    private SecretKey key;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil(SECRET);
        key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }

    private String createToken(Long userId, String email, String role, long expiryMillis) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expiryMillis);
        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("role", role)
                .claim("name", "Test User")
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key)
                .compact();
    }

    @Test
    void testValidateToken_ValidToken() {
        String token = createToken(101L, "farmer@cropdeal.com", "FARMER", 3600000);
        assertTrue(jwtUtil.validateToken(token));

        Claims claims = jwtUtil.getClaims(token);
        assertEquals(101L, jwtUtil.extractUserId(claims));
        assertEquals("FARMER", claims.get("role", String.class));
        assertEquals("farmer@cropdeal.com", claims.getSubject());
    }

    @Test
    void testValidateToken_ExpiredToken() {
        String token = createToken(101L, "farmer@cropdeal.com", "FARMER", -1000);
        assertFalse(jwtUtil.validateToken(token));
    }

    @Test
    void testValidateToken_InvalidSignature() {
        String wrongSecret = "999E635266556A586E3272357538782F413F4428472B4B6250645367566B5999";
        SecretKey wrongKey = Keys.hmacShaKeyFor(wrongSecret.getBytes(StandardCharsets.UTF_8));
        String forgedToken = Jwts.builder()
                .subject("hacker@cropdeal.com")
                .claim("userId", 999L)
                .claim("role", "ADMIN")
                .signWith(wrongKey)
                .compact();

        assertFalse(jwtUtil.validateToken(forgedToken));
    }
}
