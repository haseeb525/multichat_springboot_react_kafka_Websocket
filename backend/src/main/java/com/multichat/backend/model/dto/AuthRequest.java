package com.multichat.backend.model.dto;

import lombok.Data;

@Data
public class AuthRequest {
    private String email;
    private String password;
    private String name; // Signup ke waqt kaam aayega
    private String role; // Signup ke waqt kaam aayega (ROLE_CUSTOMER ya ROLE_RESPONDER)
}