package com.ritco.busbooking.dto;

import com.ritco.busbooking.model.Bus;

public record BusResponse(Long id, String plateNumber, String model, int capacity, String status) {
    public static BusResponse from(Bus bus) {
        return new BusResponse(bus.getId(), bus.getPlateNumber(), bus.getModel(), bus.getCapacity(), bus.getStatus().name());
    }
}
