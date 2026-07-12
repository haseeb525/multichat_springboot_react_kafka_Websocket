package com.multichat.backend.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.multichat.backend.model.dto.MessageDto;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class ChatProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    // Constructor Injection
    public ChatProducer(KafkaTemplate<String, String> kafkaTemplate, ObjectMapper objectMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }
    
    public void sendMessage(String topic, MessageDto messageDto) {
    try {
        String jsonMessage = objectMapper.writeValueAsString(messageDto);
        System.out.println("📤 PRODUCER: Sending message to Kafka topic [" + topic + "]");
        
        // Callback ke sath tracking
        kafkaTemplate.send(topic, jsonMessage).whenComplete((result, ex) -> {
            if (ex != null) {
                System.out.println("❌ PRODUCER ERROR: Kafka tak message nahi bhej sake: " + ex.getMessage());
            } else {
                System.out.println("✅ PRODUCER SUCCESS: Message chala gaya! Topic [" + topic + "] Offset [" + result.getRecordMetadata().offset() + "]");
            }
        });
    } catch (Exception e) {
        System.out.println("❌ PRODUCER CRASH: JSON conversion failed: " + e.getMessage());
    }
}

}