package com.multichat.backend.controller;

import com.multichat.backend.model.dto.AuthRequest;
import com.multichat.backend.model.dto.AuthResponse;
import com.multichat.backend.service.UserService;
import jakarta.validation.Valid; 
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*") // Frontend connectivity ke liye CORS allow kar rahe hain
public class AuthController {

    private final UserService userService;

    // Pure Constructor Injection
    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/signup")
    public ResponseEntity<String> signup(@Valid @RequestBody AuthRequest request) { // <-- Added @Valid
        String response = userService.registerUser(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) { // <-- Added @Valid
        AuthResponse response = userService.loginUser(request);
        return ResponseEntity.ok(response);
    }
}