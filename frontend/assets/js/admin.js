async function initAdminDashboard() {
  requireRole("ADMIN");

  try {
    const [buses, routes, schedules, bookings] = await Promise.all([
      getBusesData(),
      getRoutesData(),
      getSchedulesData(),
      getBookingsData()
    ]);
    document.querySelector("[data-admin-buses]").textContent = buses.length;
    document.querySelector("[data-admin-routes]").textContent = routes.length;
    document.querySelector("[data-admin-schedules]").textContent = schedules.length;
    document.querySelector("[data-admin-bookings]").textContent = bookings.length;
    document.querySelector("[data-activity]").innerHTML = [
      `${bookings.length} bookings stored in MySQL`,
      `${schedules.length} active schedules available`,
      `${buses.length} buses registered`
    ].map((item) => `<li class="route-line py-2">${item}</li>`).join("");
  } catch {
    showApiError("[data-activity]");
  }
}

async function renderAdminBuses() {
  requireRole("ADMIN");

  try {
    const buses = await getBusesData();
    const body = document.querySelector("[data-admin-bus-table]");
    body.innerHTML = buses.length ? buses.map((bus) => `
      <tr>
        <td class="font-bold">${bus.plate}</td>
        <td>${bus.model}</td>
        <td>${bus.capacity}</td>
        <td><span class="badge ${bus.status === "Active" ? "badge-green" : "badge-yellow"}">${bus.status}</span></td>
      </tr>
    `).join("") : `
      <tr><td colspan="4" class="text-center text-slate-500">No buses have been added yet.</td></tr>
    `;

    document.querySelector("[data-bus-form]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      await createBusData({
        plate: form.plate.value,
        model: form.model.value,
        capacity: Number(form.capacity.value),
        status: form.status.value
      });
      location.reload();
    });
  } catch {
    document.querySelector("[data-admin-bus-table]").innerHTML = `
      <tr><td colspan="4" class="text-center text-red-700">Could not load buses from the backend.</td></tr>
    `;
  }
}

async function renderAdminRoutes() {
  requireRole("ADMIN");

  try {
    const routes = await getRoutesData();
    const table = document.querySelector("[data-admin-route-table]");
    table.innerHTML = routes.length ? routes.map((route) => `
      <tr>
        <td class="font-bold">${route.name}</td>
        <td>${route.region || "-"}</td>
        <td>${route.origin}</td>
        <td>${route.destination}</td>
        <td>${route.distance == null ? "-" : `${route.distance} km`}</td>
      </tr>
    `).join("") : `
      <tr><td colspan="5" class="text-center text-slate-500">No routes available yet.</td></tr>
    `;

    document.querySelector("[data-route-form]")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      await createRouteData({
        name: form.routeName.value,
        region: form.routeGroup.value,
        origin: form.origin.value,
        destination: form.destination.value,
        distance: form.distance.value ? Number(form.distance.value) : null
      });
      location.reload();
    });
  } catch {
    document.querySelector("[data-admin-route-table]").innerHTML = `
      <tr><td colspan="5" class="text-center text-red-700">Could not load routes from the backend.</td></tr>
    `;
  }
}

async function renderAdminSchedules() {
  requireRole("ADMIN");

  try {
    const form = document.querySelector("[data-schedule-form]");
    if (form?.date && !form.date.value) {
      form.date.value = isoDateFromNow(1);
    }

    const [routes, buses, schedules] = await Promise.all([
      getRoutesData(),
      getBusesData(),
      getSchedulesData()
    ]);
    form.routeId.innerHTML = routes.length
      ? routes.map((route) => `<option value="${route.id}">${route.name}</option>`).join("")
      : `<option value="">No routes available</option>`;
    form.busId.innerHTML = buses.length
      ? buses.map((bus) => `<option value="${bus.id}">${bus.plate}</option>`).join("")
      : `<option value="">No buses available</option>`;

    document.querySelector("[data-admin-schedule-table]").innerHTML = schedules.length ? schedules.map((schedule) => `
      <tr>
        <td class="font-bold">${schedule.id}</td>
        <td>${schedule.routeName}</td>
        <td>${schedule.busPlate}</td>
        <td>${schedule.date}</td>
        <td>${schedule.departure}</td>
        <td>${currency(schedule.price)}</td>
      </tr>
    `).join("") : `
      <tr><td colspan="6" class="text-center text-slate-500">No schedules available yet.</td></tr>
    `;

    if (!routes.length || !buses.length) {
      form.querySelector("button")?.setAttribute("disabled", "disabled");
      return;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      await createScheduleData({
        routeId: form.routeId.value,
        busId: form.busId.value,
        date: form.date.value,
        departure: form.departure.value,
        arrival: form.arrival.value,
        price: Number(form.price.value)
      });
      location.reload();
    });
  } catch {
    document.querySelector("[data-admin-schedule-table]").innerHTML = `
      <tr><td colspan="6" class="text-center text-red-700">Could not load schedules from the backend.</td></tr>
    `;
  }
}

async function renderAdminBookings() {
  requireRole("ADMIN");

  try {
    const bookings = await getBookingsData();
    document.querySelector("[data-admin-booking-table]").innerHTML = bookings.length ? bookings.map((booking) => `
      <tr>
        <td class="font-bold">${booking.id}</td>
        <td>${booking.passenger}</td>
        <td>${booking.routeName}</td>
        <td>${booking.seat}</td>
        <td>${booking.bookedAt || "-"}</td>
        <td><span class="badge badge-green">${booking.status}</span></td>
      </tr>
    `).join("") : `
      <tr><td colspan="6" class="text-center text-slate-500">No bookings found yet.</td></tr>
    `;
  } catch {
    document.querySelector("[data-admin-booking-table]").innerHTML = `
      <tr><td colspan="6" class="text-center text-red-700">Could not load bookings from the backend.</td></tr>
    `;
  }
}
