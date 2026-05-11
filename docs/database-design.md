# Database Design

The relational model centers on schedules and bookings.

- `users`: passenger and admin accounts.
- `buses`: fleet records with capacity and status.
- `routes`: origin, destination, and RITCO route group.
- `schedules`: a bus assigned to a route, date, time, and fare.
- `bookings`: passenger seat reservations.

The `bookings` table includes a unique constraint across `schedule_id`, `seat_number`, and `status` to prevent two confirmed reservations for the same seat on the same departure.
