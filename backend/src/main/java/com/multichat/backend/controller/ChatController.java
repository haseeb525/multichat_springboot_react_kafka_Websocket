package com.multichat.backend.controller;

import com.multichat.backend.kafka.ChatProducer;
import com.multichat.backend.model.dto.MessageDto;
import com.multichat.backend.model.entity.ChatRoom;
import com.multichat.backend.model.entity.Message;
import com.multichat.backend.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload; // 🚀 IMPORT ADDED HERE
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class ChatController {

    private final ChatProducer chatProducer;
    private final ChatService chatService;

    public ChatController(ChatProducer chatProducer, ChatService chatService) {
        this.chatProducer = chatProducer;
        this.chatService = chatService;
    }

    // ------------------ WEB SOCKET ENDPOINTS ------------------

    // Client pushes message to /app/chat.sendMessage
  @MessageMapping("/chat.sendMessage")
public void handleWebSocketMessage(@Payload MessageDto messageDto) { // @Payload zaroor lagayein
    
    // 🔍 Verification Log: Isse pata chalega controller tak data safely pohnch gaya
    System.out.println("📥 CONTROLLER ENTRY: Received content [" + messageDto.getContent() + "] for Category [" + messageDto.getCategory() + "]");

    if (messageDto == null || messageDto.getCategory() == null) {
        System.out.println("❌ ERROR: MessageDto ya Category null hai!");
        return;
    }

    String topic = "support." + messageDto.getCategory().toLowerCase();
    chatProducer.sendMessage(topic, messageDto);
}

    // ------------------ STANDARD REST ENDPOINTS ------------------

    @PostMapping("/api/chat/room")
    public ResponseEntity<ChatRoom> startChat(@RequestParam String customerEmail, @RequestParam String category) {
        return ResponseEntity.ok(chatService.createOrGetRoom(customerEmail, category));
    }

    @PutMapping("/api/chat/room/{roomId}/accept")
    public ResponseEntity<ChatRoom> acceptChat(@PathVariable String roomId, @RequestParam String agentEmail) {
        return ResponseEntity.ok(chatService.claimRoom(roomId, agentEmail));
    }

    @GetMapping("/api/chat/rooms")
    public ResponseEntity<List<ChatRoom>> getActiveRooms(@RequestParam String category, @RequestParam String status) {
        return ResponseEntity.ok(chatService.getRoomsByStatusAndCategory(category, status));
    }

    @GetMapping("/api/chat/history/{roomId}")
    public ResponseEntity<List<Message>> getHistory(@PathVariable String roomId) {
        return ResponseEntity.ok(chatService.getChatHistory(roomId));
    }
}