package com.ritco.busbooking.service;

import com.ritco.busbooking.dto.BookingRequest;
import com.ritco.busbooking.model.Booking;
import com.ritco.busbooking.model.BookingStatus;
import com.ritco.busbooking.model.Schedule;
import com.ritco.busbooking.model.ScheduleStatus;
import com.ritco.busbooking.model.User;
import com.ritco.busbooking.repository.BookingRepository;
import com.ritco.busbooking.repository.ScheduleRepository;
import com.ritco.busbooking.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BookingService {
    private final BookingRepository bookingRepository;
    private final ScheduleRepository scheduleRepository;
    private final UserRepository userRepository;

    public BookingService(
            BookingRepository bookingRepository,
            ScheduleRepository scheduleRepository,
            UserRepository userRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.scheduleRepository = scheduleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Booking createBooking(BookingRequest request) {
        Schedule schedule = scheduleRepository.findById(request.scheduleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Schedule not found"));
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (schedule.getStatus() != ScheduleStatus.OPEN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Schedule is not open for booking");
        }

        boolean alreadyBooked = bookingRepository.existsByScheduleIdAndSeatNumberAndStatus(
                request.scheduleId(),
                request.seatNumber(),
                BookingStatus.CONFIRMED
        );

        if (alreadyBooked) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Seat already booked for this schedule");
        }

        Booking booking = new Booking();
        booking.setSchedule(schedule);
        booking.setUser(user);
        booking.setSeatNumber(request.seatNumber());
        booking.setStatus(BookingStatus.CONFIRMED);
        return bookingRepository.save(booking);
    }
}
