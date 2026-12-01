
package com.eventsphere.backend.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/api/health")
    public Map<String, String> checkHealth() {

        Integer result = jdbcTemplate.queryForObject(
                "SELECT 1", Integer.class
        );

        Map<String, String> response = new HashMap<>();

        response.put("application", "EventSphere");
        response.put("status", "Running");
        response.put("database", result != null && result == 1
                ? "Connected" : "Disconnected");

        return response;
    }
}
