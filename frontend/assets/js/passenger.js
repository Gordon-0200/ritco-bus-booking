async function initPassengerDashboard() {
  const user = requireCurrentUser();

  try {
    const [bookings, routes, schedules] = await Promise.all([
      getBookingsData(user.id),
      getRoutesData(),
      getSchedulesData()
    ]);
    const upcoming = bookings[0];

    document.querySelector("[data-passenger-name]").textContent = user.fullName || user.name;
    document.querySelector("[data-booking-count]").textContent = bookings.length;
    document.querySelector("[data-route-count]").textContent = routes.length;
    document.querySelector("[data-open-schedules]").textContent = schedules.length;

    const nextTrip = document.querySelector("[data-next-trip]");
    if (nextTrip && upcoming) {
      nextTrip.innerHTML = `
        <div class="route-line">
          <p class="text-sm text-slate-500">Next confirmed journey</p>
          <h3 class="text-xl font-extrabold">${upcoming.routeName}</h3>
          <p class="mt-2 text-sm text-slate-600">${upcoming.date} - Seat ${upcoming.seat}</p>
        </div>
      `;
    } else if (nextTrip) {
      nextTrip.innerHTML = `<p class="text-slate-600">No bookings yet.</p>`;
    }
  } catch {
    showApiError("[data-next-trip]");
  }
}

async function renderSearch() {
  requireCurrentUser();

  try {
    const routes = await getRoutesData();
    const routeSelect = document.querySelector("[name='route']");
    const form = document.querySelector("[data-search-form]");
    const results = document.querySelector("[data-search-results]");

    if (form?.date && !form.date.value) {
      form.date.value = isoDateFromNow(1);
    }

    if (routeSelect) {
      routeSelect.innerHTML = routes.length
        ? routes.map((route) => `<option value="${route.id}">${route.name}</option>`).join("")
        : `<option value="">No routes available</option>`;
    }

    if (!routes.length) {
      results.innerHTML = `
        <div class="surface rounded-lg p-6 text-center text-slate-600">No routes have been configured yet.</div>
      `;
      form?.querySelector("button")?.setAttribute("disabled", "disabled");
      return;
    }

    const render = async (routeId = routes[0]?.id, date = form.date.value) => {
      const matches = await getSchedulesData(routeId, date);
      results.innerHTML = matches.length ? matches.map(scheduleCard).join("") : `
        <div class="surface rounded-lg p-6 text-center text-slate-600">No buses found for that route and date.</div>
      `;
    };

    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      render(form.route.value, form.date.value);
    });

    await render();
  } catch {
    showApiError("[data-search-results]");
  }
}

function scheduleCard(schedule) {
  return `
    <article class="surface rounded-lg p-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span class="badge badge-green">${schedule.status}</span>
          <h3 class="mt-3 text-xl font-extrabold">${schedule.routeName}</h3>
          <p class="mt-1 text-sm text-slate-600">${schedule.busPlate} - ${schedule.date}</p>
        </div>
        <div class="text-right">
          <p class="text-2xl font-black text-green-800">${currency(schedule.price)}</p>
          <p class="text-sm text-slate-500">${schedule.capacity} seats</p>
        </div>
      </div>
      <div class="mt-5 grid gap-3 sm:grid-cols-3">
        <div><p class="text-xs uppercase text-slate-500">Departure</p><p class="font-bold">${schedule.departure}</p></div>
        <div><p class="text-xs uppercase text-slate-500">Arrival</p><p class="font-bold">${schedule.arrival}</p></div>
        <a class="btn-primary rounded-md px-4 py-3 text-center font-bold" href="seats.html?schedule=${schedule.id}">Choose Seat</a>
      </div>
    </article>
  `;
}

async function renderBuses() {
  requireCurrentUser();

  try {
    const schedules = await getSchedulesData();
    document.querySelector("[data-bus-list]").innerHTML = schedules.length
      ? schedules.map(scheduleCard).join("")
      : `<div class="surface rounded-lg p-6 text-center text-slate-600">No open schedules are available right now.</div>`;
  } catch {
    showApiError("[data-bus-list]");
  }
}

async function renderSeats() {
  requireCurrentUser();

  try {
    const params = new URLSearchParams(location.search);
    const schedules = await getSchedulesData();
    if (!schedules.length) {
      showApiError("[data-seat-map]", "No open schedules are available right now.");
      return;
    }

    const scheduleId = params.get("schedule") || schedules[0]?.id;
    const schedule = schedules.find((item) => item.id === scheduleId);
    if (!schedule) {
      showApiError("[data-seat-map]", "That schedule could not be found or is no longer open.");
      return;
    }

    const booked = await getBookedSeatsData(schedule.id);
    const selectedLabel = document.querySelector("[data-selected-seat]");
    let selectedSeat = "";

    document.querySelector("[data-seat-trip]").textContent = `${schedule.routeName} - ${schedule.date} at ${schedule.departure}`;
    document.querySelector("[data-seat-price]").textContent = currency(schedule.price);

    const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
    document.querySelector("[data-seat-map]").innerHTML = rows.map((row) => {
      const seats = [1, 2, "aisle", 3, 4].map((number) => {
        if (number === "aisle") return `<span class="seat aisle"></span>`;
        const id = `${row}${number}`;
        const status = booked.includes(id) ? "booked" : "available";
        return `<button class="seat ${status}" type="button" data-seat="${id}" ${status === "booked" ? "disabled" : ""}>${id}</button>`;
      }).join("");
      return `<div class="flex justify-center gap-2">${seats}</div>`;
    }).join("");

    document.querySelector("[data-seat-map]").addEventListener("click", (event) => {
      const button = event.target.closest("[data-seat]");
      if (!button) return;
      document.querySelectorAll(".seat.selected").forEach((seat) => seat.classList.remove("selected"));
      button.classList.add("selected");
      selectedSeat = button.dataset.seat;
      selectedLabel.textContent = selectedSeat;
    });

    document.querySelector("[data-confirm-seat]").addEventListener("click", async () => {
      if (!selectedSeat) {
        selectedLabel.textContent = "Select a seat first";
        return;
      }
      const result = await createBookingData(schedule.id, selectedSeat);
      if (result.ok) {
        location.href = "bookings.html";
      } else {
        selectedLabel.textContent = result.message;
      }
    });
  } catch {
    showApiError("[data-seat-map]");
  }
}

async function renderPassengerBookings() {
  const user = requireCurrentUser();

  try {
    const bookings = await getBookingsData(user.id);
    document.querySelector("[data-bookings-table]").innerHTML = bookings.length ? bookings.map((booking) => `
      <tr>
        <td class="font-bold">${booking.id}</td>
        <td>${booking.routeName}</td>
        <td>${booking.seat}</td>
        <td>${booking.date || "-"}</td>
        <td><span class="badge badge-green">${booking.status}</span></td>
      </tr>
    `).join("") : `
      <tr><td colspan="5" class="text-center text-slate-500">You do not have any bookings yet.</td></tr>
    `;
  } catch {
    document.querySelector("[data-bookings-table]").innerHTML = `
      <tr><td colspan="5" class="text-center text-red-700">Could not load bookings from the backend.</td></tr>
    `;
  }
}
