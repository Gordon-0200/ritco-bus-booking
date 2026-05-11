package com.ritco.busbooking.repository;

import com.ritco.busbooking.model.Bus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusRepository extends JpaRepository<Bus, Long> {
    boolean existsByPlateNumberIgnoreCase(String plateNumber);
}
