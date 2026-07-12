package com.multichat.backend.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    // Dynamic Topic creation for support categories
    @Bean
    public NewTopic techSupportTopic() {
        return TopicBuilder.name("support.tech").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic billingTopic() {
        return TopicBuilder.name("support.billing").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic accountTopic() {
        return TopicBuilder.name("support.account").partitions(1).replicas(1).build();
    }
}