package com.ritco.busbooking.controller;

import com.ritco.busbooking.dto.DebugStatsResponse;
import com.ritco.busbooking.repository.BookingRepository;
import com.ritco.busbooking.repository.BusRepository;
import com.ritco.busbooking.repository.RouteRepository;
import com.ritco.busbooking.repository.ScheduleRepository;
import com.ritco.busbooking.repository.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/debug")
public class DebugController {
    private final UserRepository userRepository;
    private final BusRepository busRepository;
    private final RouteRepository routeRepository;
    private final ScheduleRepository scheduleRepository;
    private final BookingRepository bookingRepository;

    public DebugController(
            UserRepository userRepository,
            BusRepository busRepository,
            RouteRepository routeRepository,
            ScheduleRepository scheduleRepository,
            BookingRepository bookingRepository
    ) {
        this.userRepository = userRepository;
        this.busRepository = busRepository;
        this.routeRepository = routeRepository;
        this.scheduleRepository = scheduleRepository;
        this.bookingRepository = bookingRepository;
    }

    @GetMapping("/stats")
    public DebugStatsResponse stats() {
        return new DebugStatsResponse(
                userRepository.count(),
                busRepository.count(),
                routeRepository.count(),
                scheduleRepository.count(),
                bookingRepository.count()
        );
    }
}
