package com.multichat.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // 🚀 FIX APPLIED HERE:
        // 1. Changed .setAllowedOrigins("*") to .setAllowedOriginPatterns("*") to fix CORS with credentials.
        // 2. Appended .withSockJS() because your React app relies on SockJS protocol handshakes (/info).
        registry.addEndpoint("/ws-support")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Client in prefixes ko subscribe karega messages receive karne ke liye
        registry.enableSimpleBroker("/topic", "/queue");
        
        // Client jab application ko message bhejega toh prefix "/app" use karega
        registry.setApplicationDestinationPrefixes("/app");
        
        // Specific user routing ke liye built-in suffix path mapping
        registry.setUserDestinationPrefix("/user");
    }
}
