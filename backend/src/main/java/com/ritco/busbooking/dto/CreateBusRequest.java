package com.ritco.busbooking.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CreateBusRequest(
        @NotBlank String plateNumber,
        @NotBlank String model,
        @Min(1) int capacity,
        String status
) {
}
