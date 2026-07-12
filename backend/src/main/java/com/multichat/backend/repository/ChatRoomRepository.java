package com.multichat.backend.repository;

import com.multichat.backend.model.entity.ChatRoom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {
    Optional<ChatRoom> findByRoomId(String roomId);
    List<ChatRoom> findByStatus(String status);
    List<ChatRoom> findByCategoryAndStatus(String category, String status);
}