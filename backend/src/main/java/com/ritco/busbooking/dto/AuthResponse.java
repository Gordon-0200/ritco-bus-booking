package com.ritco.busbooking.dto;

import com.ritco.busbooking.model.User;

public record AuthResponse(Long id, String fullName, String email, String role) {
    public static AuthResponse from(User user) {
        return new AuthResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole().name());
    }
}
