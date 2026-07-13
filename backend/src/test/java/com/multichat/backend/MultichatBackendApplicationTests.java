package com.multichat.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.kafka.test.context.EmbeddedKafka;

@SpringBootTest
@EmbeddedKafka(partitions = 1) // Kisi property ko hardcode karne ki zaroorat nahi hai
class MultichatBackendApplicationTests {

    @Test
    void contextLoads() {
        // Spring automatically matches the dynamic embedded broker with your configuration
    }

}