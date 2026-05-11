# API Endpoints

## Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

## Passenger

- `GET /api/routes`
- `GET /api/schedules?routeId={id}&date={yyyy-mm-dd}`
- `GET /api/schedules/{id}/seats`
- `POST /api/bookings`

## Admin

- `GET /api/admin/buses`
- `POST /api/admin/buses`
- `GET /api/admin/routes`
- `POST /api/admin/routes`
- `GET /api/admin/schedules`
- `POST /api/admin/schedules`
- `GET /api/admin/bookings`

Implemented now:

- `GET /api/health`
- `GET /api/routes`
- `GET /api/schedules`
- `GET /api/schedules?routeId={id}&date={yyyy-mm-dd}`
- `GET /api/schedules/{id}/seats`
- `GET /api/bookings`
- `GET /api/bookings?userId={id}`
- `POST /api/bookings`
- `GET /api/admin/buses`
- `POST /api/admin/buses`
- `GET /api/admin/routes`
- `POST /api/admin/routes`
- `GET /api/admin/schedules`
- `POST /api/admin/schedules`
- `GET /api/admin/bookings`
