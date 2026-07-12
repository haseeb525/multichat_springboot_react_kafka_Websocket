package com.multichat.backend.model.dto;

import lombok.Data;

@Data
public class MessageDto {
    private String roomId;
    private String senderEmail;
    private String content;
    private String category;
}