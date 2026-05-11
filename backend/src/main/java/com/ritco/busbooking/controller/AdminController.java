package com.ritco.busbooking.controller;

import com.ritco.busbooking.dto.BusResponse;
import com.ritco.busbooking.dto.CreateBusRequest;
import com.ritco.busbooking.dto.CreateRouteRequest;
import com.ritco.busbooking.dto.CreateScheduleRequest;
import com.ritco.busbooking.dto.RouteResponse;
import com.ritco.busbooking.dto.ScheduleResponse;
import com.ritco.busbooking.model.Bus;
import com.ritco.busbooking.model.BusStatus;
import com.ritco.busbooking.model.Route;
import com.ritco.busbooking.model.Schedule;
import com.ritco.busbooking.model.ScheduleStatus;
import com.ritco.busbooking.repository.BookingRepository;
import com.ritco.busbooking.repository.BusRepository;
import com.ritco.busbooking.repository.RouteRepository;
import com.ritco.busbooking.repository.ScheduleRepository;
import java.time.LocalDate;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final BookingRepository bookingRepository;
    private final BusRepository busRepository;
    private final RouteRepository routeRepository;
    private final ScheduleRepository scheduleRepository;

    public AdminController(
            BookingRepository bookingRepository,
            BusRepository busRepository,
            RouteRepository routeRepository,
            ScheduleRepository scheduleRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.busRepository = busRepository;
        this.routeRepository = routeRepository;
        this.scheduleRepository = scheduleRepository;
    }

    @GetMapping("/buses")
    public List<BusResponse> listBuses() {
        return busRepository.findAll().stream()
                .map(BusResponse::from)
                .toList();
    }

    @PostMapping("/buses")
    @ResponseStatus(HttpStatus.CREATED)
    public BusResponse createBus(@Valid @RequestBody CreateBusRequest request) {
        String plateNumber = request.plateNumber().trim();

        if (busRepository.existsByPlateNumberIgnoreCase(plateNumber)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A bus with that plate number already exists");
        }

        Bus bus = new Bus();
        bus.setPlateNumber(plateNumber);
        bus.setModel(request.model().trim());
        bus.setCapacity(request.capacity());
        bus.setStatus(parseBusStatus(request.status()));
        return BusResponse.from(busRepository.save(bus));
    }

    @GetMapping("/routes")
    public List<RouteResponse> listRoutes() {
        return routeRepository.findAll().stream()
                .map(RouteResponse::from)
                .toList();
    }

    @PostMapping("/routes")
    @ResponseStatus(HttpStatus.CREATED)
    public RouteResponse createRoute(@Valid @RequestBody CreateRouteRequest request) {
        String routeName = request.routeName().trim();

        if (routeRepository.existsByRouteNameIgnoreCase(routeName)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A route with that name already exists");
        }

        Route route = new Route();
        route.setRouteName(routeName);
        route.setOrigin(request.origin().trim());
        route.setDestination(request.destination().trim());
        route.setRouteGroup(trimToNull(request.routeGroup()));
        route.setDistanceKm(request.distanceKm());
        return RouteResponse.from(routeRepository.save(route));
    }

    @GetMapping("/schedules")
    public List<ScheduleResponse> listSchedules() {
        return scheduleRepository.findAll().stream()
                .map(ScheduleResponse::from)
                .toList();
    }

    @PostMapping("/schedules")
    @ResponseStatus(HttpStatus.CREATED)
    public ScheduleResponse createSchedule(@Valid @RequestBody CreateScheduleRequest request) {
        if (request.travelDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Travel date cannot be in the past");
        }

        if (!request.arrivalTime().isAfter(request.departureTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Arrival time must be after departure time");
        }

        Schedule schedule = new Schedule();
        schedule.setRoute(routeRepository.findById(request.routeId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Route not found")));
        schedule.setBus(busRepository.findById(request.busId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bus not found")));
        schedule.setTravelDate(request.travelDate());
        schedule.setDepartureTime(request.departureTime());
        schedule.setArrivalTime(request.arrivalTime());
        schedule.setPriceRwf(request.priceRwf());
        schedule.setStatus(ScheduleStatus.OPEN);
        return ScheduleResponse.from(scheduleRepository.save(schedule));
    }

    @GetMapping("/bookings")
    public List<com.ritco.busbooking.dto.BookingResponse> listBookings() {
        return bookingRepository.findAll().stream()
                .map(com.ritco.busbooking.dto.BookingResponse::from)
                .toList();
    }

    private BusStatus parseBusStatus(String rawStatus) {
        if (rawStatus == null || rawStatus.isBlank()) {
            return BusStatus.ACTIVE;
        }

        try {
            return BusStatus.valueOf(rawStatus.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid bus status");
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
