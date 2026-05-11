package com.ritco.busbooking.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class DatabaseRepairConfig {
    @Bean
    @Order(0)
    ApplicationRunner repairLegacySchema(JdbcTemplate jdbcTemplate) {
        return args -> {
            String schemaName = jdbcTemplate.queryForObject("SELECT DATABASE()", String.class);
            if (schemaName == null || schemaName.isBlank()) {
                return;
            }

            Integer passwordColumnCount = jdbcTemplate.queryForObject(
                    """
                    SELECT COUNT(*)
                    FROM information_schema.columns
                    WHERE table_schema = ?
                      AND table_name = 'users'
                      AND column_name = 'password'
                    """,
                    Integer.class,
                    schemaName
            );

            if (passwordColumnCount != null && passwordColumnCount > 0) {
                jdbcTemplate.execute("ALTER TABLE users DROP COLUMN password");
            }
        };
    }
}
