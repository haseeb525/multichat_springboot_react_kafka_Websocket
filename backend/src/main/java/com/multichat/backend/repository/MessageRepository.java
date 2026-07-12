package com.multichat.backend.repository;

import com.multichat.backend.model.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    // Room ID ke hisab se saari purani chat history fetch karne ke liye
    List<Message> findByRoomIdOrderByTimestampAsc(String roomId);
}