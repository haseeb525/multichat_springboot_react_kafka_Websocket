package com.multichat.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.kafka.test.context.EmbeddedKafka;

@SpringBootTest
// This annotation spins up a fast, in-memory Kafka broker just for the test execution
@EmbeddedKafka(partitions = 1, brokerProperties = { "listeners=PLAINTEXT://localhost:9092", "port=9092" })
class MultichatBackendApplicationTests {

    @Test
    void contextLoads() {
        // The embedded broker will stand in for a real Kafka server instantly
    }

}