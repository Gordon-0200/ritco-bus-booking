package com.ritco.busbooking.controller;

import com.ritco.busbooking.dto.AuthResponse;
import com.ritco.busbooking.dto.LoginRequest;
import com.ritco.busbooking.dto.RegisterRequest;
import com.ritco.busbooking.model.User;
import com.ritco.busbooking.model.UserRole;
import com.ritco.busbooking.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(user -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        });

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(request.password().trim());
        user.setRole(UserRole.PASSENGER);
        return AuthResponse.from(userRepository.save(user));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        String password = request.password().trim();
        String selectedRole = request.role() == null ? null : request.role().trim().toUpperCase();

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!user.getPasswordHash().equals(password)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (selectedRole != null && !selectedRole.isBlank() && !user.getRole().name().equals(selectedRole)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account does not have the selected role");
        }

        return AuthResponse.from(user);
    }
}
