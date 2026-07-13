package com.multichat.backend.model.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Data
public class AuthRequest {

    @NotBlank(message = "Email is required")
    @Pattern(
        regexp = "^[a-zA-Z0-9_+&*-]+(?:\\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,7}$",
        message = "Please provide a valid email format (e.g., user@example.com)"
    )
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    private String name; // Signup ke waqt kaam aayega
    private String role; // Signup ke waqt kaam aayega (ROLE_CUSTOMER ya ROLE_RESPONDER)
}