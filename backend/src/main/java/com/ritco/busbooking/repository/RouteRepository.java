package com.ritco.busbooking.repository;

import com.ritco.busbooking.model.Route;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RouteRepository extends JpaRepository<Route, Long> {
    boolean existsByRouteNameIgnoreCase(String routeName);
}
