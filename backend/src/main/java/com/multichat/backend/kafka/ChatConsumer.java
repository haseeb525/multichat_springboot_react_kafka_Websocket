package com.multichat.backend.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.multichat.backend.model.dto.MessageDto;
import com.multichat.backend.service.ChatService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
public class ChatConsumer {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatService chatService;
    private final ObjectMapper objectMapper;

    // Constructor Injection
    public ChatConsumer(SimpMessagingTemplate messagingTemplate, ChatService chatService, ObjectMapper objectMapper) {
        this.messagingTemplate = messagingTemplate;
        this.chatService = chatService;
        this.objectMapper = objectMapper;
    }

    // 🚀 FIX 1: Group ID badal kar "chat-group-fresh" kiya taake koi zombie background process iska message na cheene
    @KafkaListener(topics = {"support.tech", "support.billing", "support.account"}, groupId = "chat-group-fresh")
    public void consumeMessage(String messageJson) {
        try {
            System.out.println("\n📢 🔥 [KAFKA CONSUMER START] 🔥 ========================");
            System.out.println("📥 Incoming Raw JSON String from Kafka: " + messageJson);

            // 1. Parse JSON string back to DTO Object
            MessageDto messageDto = objectMapper.readValue(messageJson, MessageDto.class);
            System.out.println("✅ Successfully parsed MessageDto! Room: " + messageDto.getRoomId() + " | Sender: " + messageDto.getSenderEmail());

            // 🚀 FIX 2: Isolate DB operations so database validation glitches don't kill the WS stream
            try {
                System.out.println("💾 DB Save Attempting...");
                chatService.saveMessage(messageDto);
                System.out.println("✅ Database Transaction: Saved successfully.");
            } catch (Exception dbEx) {
                System.err.println("❌ DATABASE SAVE ERROR (Continuing WS Broadcast anyway): " + dbEx.getMessage());
                dbEx.printStackTrace();
            }

            // 2. Broadcast to General Category Queue (For Agents Dashboard view)
            String queueDestination = "/topic/queue." + messageDto.getCategory().toLowerCase();
            System.out.println("📡 Broadcasting to Dashboard Queue: " + queueDestination);
            messagingTemplate.convertAndSend(queueDestination, messageDto);

            // 3. Route to specific room channel (For Customer and Assigned Agent's screens)
            String roomDestination = "/topic/room." + messageDto.getRoomId();
            System.out.println("📡 Broadcasting to Screen Room Channel: " + roomDestination);
            messagingTemplate.convertAndSend(roomDestination, messageDto);
            
            System.out.println("🏁 ======================== [KAFKA CONSUMER COMPLETE] \n");

        } catch (Exception e) {
            System.err.println("❌ CRITICAL ERROR IN KAFKA CONSUMER CORE (JSON Deserialization or Logic Failure): " + e.getMessage());
            e.printStackTrace();
        }
    }
}