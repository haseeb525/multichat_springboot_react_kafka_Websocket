package com.multichat.backend.service;

import com.multichat.backend.model.dto.MessageDto;
import com.multichat.backend.model.entity.ChatRoom;
import com.multichat.backend.model.entity.Message;
import com.multichat.backend.repository.ChatRoomRepository;
import com.multichat.backend.repository.MessageRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ChatService {

    private final ChatRoomRepository chatRoomRepository;
    private final MessageRepository messageRepository;

    public ChatService(ChatRoomRepository chatRoomRepository, MessageRepository messageRepository) {
        this.chatRoomRepository = chatRoomRepository;
        this.messageRepository = messageRepository;
    }

    // Customer opens a new chat session
    public ChatRoom createOrGetRoom(String customerEmail, String category) {
        return chatRoomRepository.findByStatus("OPEN").stream()
                .filter(room -> room.getCustomerEmail().equals(customerEmail) && room.getCategory().equalsIgnoreCase(category))
                .findFirst()
                .orElseGet(() -> {
                    ChatRoom newRoom = ChatRoom.builder()
                            .roomId(UUID.randomUUID().toString()) // Random Unique Room Token
                            .customerEmail(customerEmail)
                            .category(category.toUpperCase())
                            .status("OPEN")
                            .build();
                    return chatRoomRepository.save(newRoom);
                });
    }

    // Agent claims/accepts the pending support room
    public ChatRoom claimRoom(String roomId, String agentEmail) {
        ChatRoom room = chatRoomRepository.findByRoomId(roomId)
                .orElseThrow(() -> new RuntimeException("Chat room not found!"));
        room.setAgentEmail(agentEmail);
        return chatRoomRepository.save(room);
    }

    // Save message called by Kafka Consumer
    public void saveMessage(MessageDto dto) {
        Message message = Message.builder()
                .roomId(dto.getRoomId())
                .senderEmail(dto.getSenderEmail())
                .content(dto.getContent())
                .timestamp(LocalDateTime.now())
                .build();
        messageRepository.save(message);
    }

    // Fetch rooms by status for Agents dashboard
    public List<ChatRoom> getRoomsByStatusAndCategory(String category, String status) {
        return chatRoomRepository.findByCategoryAndStatus(category.toUpperCase(), status.toUpperCase());
    }

    // Get chat history for dynamic scrolling/refreshing loading
    public List<Message> getChatHistory(String roomId) {
        return messageRepository.findByRoomIdOrderByTimestampAsc(roomId);
    }
}