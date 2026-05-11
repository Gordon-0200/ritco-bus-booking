package com.ritco.busbooking.controller;

import com.ritco.busbooking.dto.RouteResponse;
import com.ritco.busbooking.repository.RouteRepository;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/routes")
public class RouteController {
    private final RouteRepository routeRepository;

    public RouteController(RouteRepository routeRepository) {
        this.routeRepository = routeRepository;
    }

    @GetMapping
    public List<RouteResponse> listRoutes() {
        return routeRepository.findAll().stream()
                .map(RouteResponse::from)
                .toList();
    }
}
