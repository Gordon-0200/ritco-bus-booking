package com.ritco.busbooking;

import com.ritco.busbooking.config.AdminBootstrapProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan(basePackageClasses = AdminBootstrapProperties.class)
public class BusBookingApplication {
    public static void main(String[] args) {
        SpringApplication.run(BusBookingApplication.class, args);
    }
}
