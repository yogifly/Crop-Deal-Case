package com.cropdeal.user.service;

import com.cropdeal.user.dto.*;
import com.cropdeal.user.entity.Role;
import com.cropdeal.user.entity.User;
import com.cropdeal.user.exception.ResourceNotFoundException;
import com.cropdeal.user.exception.UserAlreadyExistsException;
import com.cropdeal.user.repository.UserRepository;
import com.cropdeal.user.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + userId));
    }

    @Transactional
    public AuthResponse registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException("User Already Exists with email: " + request.getEmail());
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setActive(true);

        User savedUser = userRepository.save(user);
        log.info("Successfully registered user with id={}, email={}, role={}", savedUser.getUserId(), savedUser.getEmail(), savedUser.getRole());
        String token = tokenProvider.generateToken(savedUser);

        return buildAuthResponse(savedUser, token);
    }

    private AuthResponse buildAuthResponse(User user, String token) {

        return new AuthResponse(
                token,
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }

    public AuthResponse loginUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            log.warn("Login failed for email={}: incorrect password", request.getEmail());
            throw new BadCredentialsException("Invalid email or password");
        }

        if (!user.isActive()) {
            log.warn("Login attempt for deactivated user: email={}", request.getEmail());
            throw new IllegalArgumentException("User account is deactivated. Please contact admin.");
        }

        log.info("User logged in successfully: id={}, email={}, role={}", user.getUserId(), user.getEmail(), user.getRole());
        String token = tokenProvider.generateToken(user);
        return buildAuthResponse(user,token);
    }

    public UserProfileDto getUserProfile(Long userId) {
        User user = getUser(userId);
        return mapToProfileDto(user);
    }

    @Transactional
    public UserProfileDto updateUserName(Long userId, UserProfileDto dto) {
        User user = getUser(userId);

        user.setName(dto.getName());

        User updatedUser = userRepository.save(user);
        log.info("Updated username for userId={}", userId);
        return mapToProfileDto(updatedUser);
    }

    @Transactional
    public UserProfileDto updateBankDetails(Long userId, BankDetailsDto dto) {
        User user = getUser(userId);
        user.setBankAccountNo(dto.getBankAccountNo());
        user.setBankName(dto.getBankName());

        User updatedUser = userRepository.save(user);
        log.info("Updated bank details for userId={}", userId);
        return mapToProfileDto(updatedUser);
    }

    public List<UserProfileDto> getUsersByRole(Role role) {
        return userRepository.findByRole(role).stream()
                .map(this::mapToProfileDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserProfileDto toggleUserStatus(Long userId, boolean active) {
        User user = getUser(userId);
        user.setActive(active);
        User updated = userRepository.save(user);
        log.info("Toggled active status for userId={} to active={}", userId, active);
        return mapToProfileDto(updated);
    }

    public List<UserProfileDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToProfileDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = getUser(userId);
        userRepository.delete(user);
        log.info("Deleted user with userId={}", userId);
    }

    private UserProfileDto mapToProfileDto(User user) {
        return new UserProfileDto(
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.isActive(),
                user.getBankAccountNo(),
                user.getBankName()
        );
    }
}
