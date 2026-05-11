package com.ritco.busbooking.controller;

import com.ritco.busbooking.dto.BookingRequest;
import com.ritco.busbooking.dto.BookingResponse;
import com.ritco.busbooking.repository.BookingRepository;
import com.ritco.busbooking.service.BookingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;

    public BookingController(BookingRepository bookingRepository, BookingService bookingService) {
        this.bookingRepository = bookingRepository;
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<BookingResponse> listBookings(@RequestParam(required = false) Long userId) {
        if (userId != null) {
            return bookingRepository.findByUserIdOrderByBookedAtDesc(userId).stream()
                    .map(BookingResponse::from)
                    .toList();
        }

        return bookingRepository.findAll().stream()
                .map(BookingResponse::from)
                .toList();
    }

    @PostMapping
    public BookingResponse createBooking(@Valid @RequestBody BookingRequest request) {
        return BookingResponse.from(bookingService.createBooking(request));
    }
}
