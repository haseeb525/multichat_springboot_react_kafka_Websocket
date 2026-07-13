package com.multichat.backend.config;

import com.multichat.backend.security.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable) // Stateless API ke liye CSRF ki zaroorat nahi hai
            .cors(cors -> cors.configure(http))   // CORS mapping allow karne ke liye
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll() // Signup/Login handles are public
                .requestMatchers("/ws-support/**").permitAll() // WebSocket initial handshakes are public
                .requestMatchers("/error").permitAll()        // <-- Added this line to allow validation error responses
                .anyRequest().authenticated() // Baki saari APIs secured rahengi
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) // No session storage on server
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class); // Custom JWT Filter setup

        return http.build();
    }
}