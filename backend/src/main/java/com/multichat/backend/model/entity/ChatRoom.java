package com.multichat.backend.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chat_rooms")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String roomId; // Dynamic unique token for WebSocket channel (e.g., UUID)
    
    private String customerEmail;
    
    private String agentEmail; // Null initially until an agent accepts
    
    private String category; // TECH_SUPPORT, BILLING, etc.
    
    private String status; // OPEN, CLOSED
}