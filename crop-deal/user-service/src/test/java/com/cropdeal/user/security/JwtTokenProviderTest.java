package com.cropdeal.user.security;

import com.cropdeal.user.entity.Role;
import com.cropdeal.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider tokenProvider;
    private static final String SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider(SECRET, 3600000L);
    }

    @Test
    void testGenerateToken_ValidUser_ClaimsExtractedCorrectly() {
        User user = new User();
        user.setUserId(10L);
        user.setEmail("farmer@test.com");
        user.setRole(Role.FARMER);
        user.setName("Ramesh Kumar");

        String token = tokenProvider.generateToken(user);
        assertNotNull(token);
        assertTrue(tokenProvider.validateToken(token));

        assertEquals("farmer@test.com", tokenProvider.getEmailFromToken(token));
        assertEquals("FARMER", tokenProvider.getRoleFromToken(token));
        assertEquals(10L, tokenProvider.getUserIdFromToken(token));
    }

    @Test
    void testValidateToken_InvalidToken_ReturnsFalse() {
        assertFalse(tokenProvider.validateToken("invalid.token.string"));
    }
}
