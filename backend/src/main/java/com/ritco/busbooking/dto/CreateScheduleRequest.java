package com.ritco.busbooking.dto;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record CreateScheduleRequest(
        @NotNull Long routeId,
        @NotNull Long busId,
        @NotNull LocalDate travelDate,
        @NotNull LocalTime departureTime,
        @NotNull LocalTime arrivalTime,
        @NotNull BigDecimal priceRwf
) {
}
