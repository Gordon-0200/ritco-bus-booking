const RITCO_API_BASE = window.RITCO_API_BASE || "/api";
const RITCO_SESSION_USER_KEY = "ritcoCurrentUser";

function setCurrentUser(user) {
  sessionStorage.setItem(RITCO_SESSION_USER_KEY, JSON.stringify(user));
}

function getCurrentUser() {
  const saved = sessionStorage.getItem(RITCO_SESSION_USER_KEY);
  if (!saved) return null;
  return JSON.parse(saved);
}

function requireCurrentUser() {
  const user = getCurrentUser();
  if (!user) {
    location.href = "../auth/login.html";
    throw new Error("User is not logged in");
  }
  return user;
}

function requireRole(expectedRole) {
  const user = requireCurrentUser();
  if (user.role !== expectedRole) {
    location.href = user.role === "ADMIN" ? "../admin/dashboard.html" : "../passenger/dashboard.html";
    throw new Error(`This page requires a ${expectedRole.toLowerCase()} account`);
  }
  return user;
}

function signOut() {
  sessionStorage.removeItem(RITCO_SESSION_USER_KEY);
  location.href = "../auth/login.html";
}

function isoDateFromNow(daysAhead = 0) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}

async function readApiError(response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    try {
      const data = await response.json();
      if (typeof data?.message === "string" && data.message.trim()) {
        return data.message.trim();
      }
      if (typeof data?.error === "string" && data.error.trim()) {
        return data.error.trim();
      }
    } catch {
      // Fall back to plain text below when the response body is not valid JSON.
    }
  }

  const text = (await response.text()).trim();
  return text || `Request failed with status ${response.status}`;
}

async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {})
  };
  const response = await fetch(`${RITCO_API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  return response.status === 204 ? null : response.json();
}

function showApiError(target, message = "Could not load data. Make sure the backend service is running.") {
  const element = typeof target === "string" ? document.querySelector(target) : target;
  if (!element) return;
  element.innerHTML = `<div class="surface rounded-lg p-6 text-center text-red-700">${message}</div>`;
}

async function loginUser(email, password, role) {
  const user = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password, role })
  });
  setCurrentUser(user);
  return user;
}

async function registerUser(fullName, email, password) {
  const user = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ fullName, email, password })
  });
  setCurrentUser(user);
  return user;
}

function apiRouteToLocal(route) {
  return {
    id: String(route.id),
    name: route.routeName,
    origin: route.origin,
    destination: route.destination,
    region: route.routeGroup,
    distance: route.distanceKm == null ? null : Number(route.distanceKm)
  };
}

function apiBusToLocal(bus) {
  return {
    id: String(bus.id),
    plate: bus.plateNumber,
    model: bus.model,
    capacity: bus.capacity,
    status: bus.status === "ACTIVE" ? "Active" : "Maintenance"
  };
}

function apiScheduleToLocal(schedule) {
  return {
    id: String(schedule.id),
    routeId: String(schedule.routeId),
    routeName: schedule.routeName,
    busId: String(schedule.busId),
    busPlate: schedule.busPlate,
    capacity: schedule.capacity,
    date: schedule.travelDate,
    departure: schedule.departureTime?.slice(0, 5),
    arrival: schedule.arrivalTime?.slice(0, 5),
    price: Number(schedule.priceRwf),
    status: schedule.status === "OPEN" ? "Open" : schedule.status
  };
}

function apiBookingToLocal(booking) {
  return {
    id: `BK-${booking.id}`,
    scheduleId: String(booking.scheduleId),
    passenger: booking.passengerName,
    routeName: booking.routeName,
    seat: booking.seatNumber,
    status: booking.status === "CONFIRMED" ? "Confirmed" : booking.status,
    bookedAt: booking.bookedAt?.slice(0, 10),
    date: booking.travelDate
  };
}

async function getRoutesData() {
  return (await apiRequest("/routes")).map(apiRouteToLocal);
}

async function getSchedulesData(routeId, date) {
  const query = routeId && date ? `?routeId=${encodeURIComponent(routeId)}&date=${encodeURIComponent(date)}` : "";
  return (await apiRequest(`/schedules${query}`)).map(apiScheduleToLocal);
}

async function getBusesData() {
  return (await apiRequest("/admin/buses")).map(apiBusToLocal);
}

async function createBusData(bus) {
  await apiRequest("/admin/buses", {
    method: "POST",
    body: JSON.stringify({
      plateNumber: bus.plate,
      model: bus.model,
      capacity: bus.capacity,
      status: bus.status === "Maintenance" ? "MAINTENANCE" : "ACTIVE"
    })
  });
  return { ok: true };
}

async function createRouteData(route) {
  await apiRequest("/admin/routes", {
    method: "POST",
    body: JSON.stringify({
      routeName: route.name,
      origin: route.origin,
      destination: route.destination,
      routeGroup: route.region || null,
      distanceKm: route.distance ?? null
    })
  });
  return { ok: true };
}

async function createScheduleData(schedule) {
  await apiRequest("/admin/schedules", {
    method: "POST",
    body: JSON.stringify({
      routeId: Number(schedule.routeId),
      busId: Number(schedule.busId),
      travelDate: schedule.date,
      departureTime: schedule.departure,
      arrivalTime: schedule.arrival,
      priceRwf: schedule.price
    })
  });
  return { ok: true };
}

async function getBookingsData(userId) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";
  return (await apiRequest(`/bookings${query}`)).map(apiBookingToLocal);
}

async function getBookedSeatsData(scheduleId) {
  return apiRequest(`/schedules/${scheduleId}/seats`);
}

async function createBookingData(scheduleId, seat) {
  const user = requireCurrentUser();
  try {
    const booking = await apiRequest("/bookings", {
      method: "POST",
      body: JSON.stringify({
        scheduleId: Number(scheduleId),
        userId: user.id,
        seatNumber: seat
      })
    });
    return { ok: true, booking: apiBookingToLocal(booking) };
  } catch (error) {
    if (String(error.message).includes("Seat already booked")) {
      return { ok: false, message: "That seat is already booked for this schedule." };
    }
    throw error;
  }
}

function currency(value) {
  return new Intl.NumberFormat("en-RW", {
    style: "currency",
    currency: "RWF",
    maximumFractionDigits: 0
  }).format(value);
}
