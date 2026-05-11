package com.ritco.busbooking.repository;

import com.ritco.busbooking.model.Schedule;
import com.ritco.busbooking.model.ScheduleStatus;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByStatusOrderByTravelDateAscDepartureTimeAsc(ScheduleStatus status);

    List<Schedule> findByRouteIdAndTravelDateAndStatusOrderByDepartureTimeAsc(
            Long routeId,
            LocalDate travelDate,
            ScheduleStatus status
    );
}
