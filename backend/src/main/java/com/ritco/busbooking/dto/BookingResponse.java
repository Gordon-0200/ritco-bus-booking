package com.ritco.busbooking.dto;

import com.ritco.busbooking.model.Booking;
import java.time.Instant;
import java.time.LocalDate;

public record BookingResponse(
        Long id,
        Long scheduleId,
        String passengerName,
        String routeName,
        String seatNumber,
        String status,
        LocalDate travelDate,
        Instant bookedAt
) {
    public static BookingResponse from(Booking booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getSchedule().getId(),
                booking.getUser().getFullName(),
                booking.getSchedule().getRoute().getRouteName(),
                booking.getSeatNumber(),
                booking.getStatus().name(),
                booking.getSchedule().getTravelDate(),
                booking.getBookedAt()
        );
    }
}
