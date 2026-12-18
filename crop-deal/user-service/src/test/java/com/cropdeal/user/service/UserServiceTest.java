package com.cropdeal.user.service;

import com.cropdeal.user.dto.*;
import com.cropdeal.user.entity.Role;
import com.cropdeal.user.entity.User;
import com.cropdeal.user.exception.ResourceNotFoundException;
import com.cropdeal.user.exception.UserAlreadyExistsException;
import com.cropdeal.user.repository.UserRepository;
import com.cropdeal.user.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private UserService userService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setUserId(1L);
        sampleUser.setName("Farmer Ramesh");
        sampleUser.setEmail("farmer@cropdeal.com");
        sampleUser.setPassword("encodedPassword");
        sampleUser.setRole(Role.FARMER);
        sampleUser.setActive(true);
    }

    @Test
    void testRegisterUser_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setName("Farmer Ramesh");
        req.setEmail("farmer@cropdeal.com");
        req.setPassword("Password123");
        req.setRole(Role.FARMER);

        when(userRepository.existsByEmail(req.getEmail())).thenReturn(false);
        when(passwordEncoder.encode(req.getPassword())).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(tokenProvider.generateToken(any(User.class))).thenReturn("mock-jwt-token");

        AuthResponse response = userService.registerUser(req);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals("farmer@cropdeal.com", response.getEmail());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void testRegisterUser_DuplicateEmail_ThrowsException() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("farmer@cropdeal.com");

        when(userRepository.existsByEmail(req.getEmail())).thenReturn(true);

        assertThrows(UserAlreadyExistsException.class, () -> userService.registerUser(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void testLoginUser_Success() {
        LoginRequest req = new LoginRequest();
        req.setEmail("farmer@cropdeal.com");
        req.setPassword("Password123");

        when(userRepository.findByEmail(req.getEmail())).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("Password123", "encodedPassword")).thenReturn(true);
        when(tokenProvider.generateToken(sampleUser)).thenReturn("mock-jwt-token");

        AuthResponse response = userService.loginUser(req);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals(Role.FARMER, response.getRole());
    }

    @Test
    void testLoginUser_BadCredentials_ThrowsException() {
        LoginRequest req = new LoginRequest();
        req.setEmail("farmer@cropdeal.com");
        req.setPassword("WrongPassword");

        when(userRepository.findByEmail(req.getEmail())).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("WrongPassword", "encodedPassword")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> userService.loginUser(req));
    }

    @Test
    void testToggleUserStatus_DeactivateUser() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        UserProfileDto result = userService.toggleUserStatus(1L, false);

        assertFalse(result.isActive());
        verify(userRepository, times(1)).save(sampleUser);
    }

    @Test
    void testDeleteUser_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        doNothing().when(userRepository).delete(sampleUser);

        userService.deleteUser(1L);

        verify(userRepository, times(1)).findById(1L);
        verify(userRepository, times(1)).delete(sampleUser);
    }

    @Test
    void testDeleteUser_NotFound_ThrowsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.deleteUser(99L));
        verify(userRepository, never()).delete(any(User.class));
    }
}
