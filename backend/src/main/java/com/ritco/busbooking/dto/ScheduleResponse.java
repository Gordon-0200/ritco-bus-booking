package com.ritco.busbooking.dto;

import com.ritco.busbooking.model.Schedule;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record ScheduleResponse(
        Long id,
        Long routeId,
        String routeName,
        Long busId,
        String busPlate,
        int capacity,
        LocalDate travelDate,
        LocalTime departureTime,
        LocalTime arrivalTime,
        BigDecimal priceRwf,
        String status
) {
    public static ScheduleResponse from(Schedule schedule) {
        return new ScheduleResponse(
                schedule.getId(),
                schedule.getRoute().getId(),
                schedule.getRoute().getRouteName(),
                schedule.getBus().getId(),
                schedule.getBus().getPlateNumber(),
                schedule.getBus().getCapacity(),
                schedule.getTravelDate(),
                schedule.getDepartureTime(),
                schedule.getArrivalTime(),
                schedule.getPriceRwf(),
                schedule.getStatus().name()
        );
    }
}
