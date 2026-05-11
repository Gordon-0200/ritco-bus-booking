package com.ritco.busbooking.repository;

import com.ritco.busbooking.model.Booking;
import com.ritco.busbooking.model.BookingStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    boolean existsByScheduleIdAndSeatNumberAndStatus(Long scheduleId, String seatNumber, BookingStatus status);

    List<Booking> findByScheduleIdAndStatus(Long scheduleId, BookingStatus status);

    List<Booking> findByUserIdOrderByBookedAtDesc(Long userId);
}
