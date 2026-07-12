package com.multichat.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class MultichatBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(MultichatBackendApplication.class, args);
    }

    /**
     * This defines the ObjectMapper bean globally.
     * Spring will now find this and successfully inject it into ChatProducer.
     */
    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper();
    }
}