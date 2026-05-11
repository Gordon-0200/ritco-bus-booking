package com.ritco.busbooking.dto;

import com.ritco.busbooking.model.Route;
import java.math.BigDecimal;

public record RouteResponse(
        Long id,
        String routeName,
        String origin,
        String destination,
        String routeGroup,
        BigDecimal distanceKm
) {
    public static RouteResponse from(Route route) {
        return new RouteResponse(
                route.getId(),
                route.getRouteName(),
                route.getOrigin(),
                route.getDestination(),
                route.getRouteGroup(),
                route.getDistanceKm()
        );
    }
}
