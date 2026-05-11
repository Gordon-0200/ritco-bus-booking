package com.ritco.busbooking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BookingRequest(
        @NotNull Long scheduleId,
        @NotNull Long userId,
        @NotBlank String seatNumber
) {
}
