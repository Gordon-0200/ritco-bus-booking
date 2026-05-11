package com.ritco.busbooking.config;

import com.ritco.busbooking.model.User;
import com.ritco.busbooking.model.UserRole;
import com.ritco.busbooking.repository.UserRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

@Configuration
public class AdminBootstrapConfig {
    @Bean
    @Order(1)
    ApplicationRunner bootstrapDefaultAdmin(UserRepository userRepository, AdminBootstrapProperties properties) {
        return args -> {
            if (!properties.isBootstrapEnabled()) {
                return;
            }

            userRepository.findByEmailIgnoreCase(properties.getEmail().trim()).ifPresentOrElse(user -> {
                user.setFullName(properties.getFullName().trim());
                user.setEmail(properties.getEmail().trim().toLowerCase());
                user.setPasswordHash(properties.getPassword());
                user.setRole(UserRole.ADMIN);
                userRepository.save(user);
            }, () -> {
                User admin = new User();
                admin.setFullName(properties.getFullName().trim());
                admin.setEmail(properties.getEmail().trim().toLowerCase());
                admin.setPasswordHash(properties.getPassword());
                admin.setRole(UserRole.ADMIN);
                userRepository.save(admin);
            });
        };
    }
}
