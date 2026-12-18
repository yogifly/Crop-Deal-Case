package com.cropdeal.user.controller;

import com.cropdeal.user.dto.*;
import com.cropdeal.user.entity.Role;
import com.cropdeal.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Management")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register user (Farmer / Dealer / Admin) - Public")
    @SecurityRequirements
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.registerUser(request);
    }

    @PostMapping("/login")
    @Operation(summary = "Login user & generate JWT token - Public")
    @SecurityRequirements
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return userService.loginUser(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'DEALER', 'ADMIN')")
    @Operation(summary = "Get user profile by user ID (Authenticated)")
    public UserProfileDto getUserById(@PathVariable("id") Long id) {
        return userService.getUserProfile(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'DEALER', 'ADMIN')")
    @Operation(summary = "Update user name (Authenticated)")
    public UserProfileDto updateProfile(
            @PathVariable("id") Long id, @RequestBody UserProfileDto dto) {
        return userService.updateUserName(id, dto);
    }

    @PutMapping("/{id}/bank-details")
    @PreAuthorize("hasAnyRole('FARMER', 'DEALER', 'ADMIN')")
    @Operation(summary = "Add or update bank details for Farmer / Dealer (Authenticated)")
    public UserProfileDto updateBankDetails(
            @PathVariable("id") Long id,
            @Valid @RequestBody BankDetailsDto dto) {
        return userService.updateBankDetails(id, dto);
    }

    @GetMapping("/role/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all users by role (Admin only)")
    public List<UserProfileDto> getUsersByRole(@PathVariable("role") Role role) {
        return userService.getUsersByRole(role);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all users (Admin)")
    public List<UserProfileDto> getAllUsers() {
        return userService.getAllUsers();
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activate or Deactivate user (Admin)")
    public UserProfileDto toggleUserStatus(
            @PathVariable("id") Long id,
            @RequestParam("active") boolean active) {
        return userService.toggleUserStatus(id, active);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete user by ID (Admin only)")
    public void deleteUser(@PathVariable("id") Long id) {
        userService.deleteUser(id);
    }
}
