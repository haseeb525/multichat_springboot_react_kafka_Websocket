package com.multichat.backend.service;

import com.multichat.backend.model.dto.AuthRequest;
import com.multichat.backend.model.dto.AuthResponse;
import com.multichat.backend.model.entity.User;
import com.multichat.backend.repository.UserRepository;
import com.multichat.backend.security.JwtUtil;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder;

    // Explicit Constructor Injection (No @Autowired annotation needed)
    public UserService(UserRepository userRepository, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    public String registerUser(AuthRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        // Ensuring standard Spring Security role prefix format
        String formattedRole = request.getRole().toUpperCase().startsWith("ROLE_") 
                ? request.getRole().toUpperCase() 
                : "ROLE_" + request.getRole().toUpperCase();

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())) // Password hash kar rahe hain
                .role(formattedRole)
                .build();

        userRepository.save(user);
        return "User registered successfully!";
    }

    public AuthResponse loginUser(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found!"));

        // Check if password matches hash
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials!");
        }

        // Generate JWT Token
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());

        return new AuthResponse(token, user.getEmail(), user.getRole(), user.getName());
    }
}