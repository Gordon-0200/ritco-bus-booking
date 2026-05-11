package com.ritco.busbooking.controller;

import com.ritco.busbooking.dto.ScheduleResponse;
import com.ritco.busbooking.model.BookingStatus;
import com.ritco.busbooking.model.ScheduleStatus;
import com.ritco.busbooking.repository.BookingRepository;
import com.ritco.busbooking.repository.ScheduleRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {
    private final ScheduleRepository scheduleRepository;
    private final BookingRepository bookingRepository;

    public ScheduleController(ScheduleRepository scheduleRepository, BookingRepository bookingRepository) {
        this.scheduleRepository = scheduleRepository;
        this.bookingRepository = bookingRepository;
    }

    @GetMapping
    public List<ScheduleResponse> listSchedules(
            @RequestParam(required = false) Long routeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        if (routeId != null && date != null) {
            return scheduleRepository.findByRouteIdAndTravelDateAndStatusOrderByDepartureTimeAsc(
                            routeId,
                            date,
                            ScheduleStatus.OPEN
                    ).stream()
                    .map(ScheduleResponse::from)
                    .toList();
        }

        return scheduleRepository.findByStatusOrderByTravelDateAscDepartureTimeAsc(ScheduleStatus.OPEN)
                .stream()
                .map(ScheduleResponse::from)
                .toList();
    }

    @GetMapping("/{scheduleId}/seats")
    public List<String> bookedSeats(@PathVariable Long scheduleId) {
        return bookingRepository.findByScheduleIdAndStatus(scheduleId, BookingStatus.CONFIRMED).stream()
                .map(booking -> booking.getSeatNumber())
                .toList();
    }
}
