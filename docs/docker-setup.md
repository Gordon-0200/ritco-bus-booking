# Docker Setup

This project can run fully in Docker with three services:

- `db`: MySQL 8.4
- `backend`: Spring Boot API
- `frontend`: static frontend served by the local Node server

Built application images will appear as:

- `ritco-backend:latest`
- `ritco-frontend:latest`

## Start Everything

From the project root:

```powershell
docker compose up --build
```

Open:

- Frontend: `http://localhost:8081`
- Backend health: `http://localhost:8080/api/health`
- MySQL: `localhost:3307`

## Stop Everything

```powershell
docker compose down
```

To also remove the database volume:

```powershell
docker compose down -v
```

## Notes

- The frontend now sends API requests to `/api` and the frontend server proxies them to the backend container.
- The backend connects to MySQL through Docker networking using the `db` service name.
- On first startup, MySQL automatically loads `database/xampp_setup.sql`, so Docker and XAMPP use the same schema and seed data.
- Database data is stored in the named Docker volume `mysql-data`.
- If you need to re-run the SQL setup from scratch, remove the volume with `docker compose down -v` before starting again.
- Compose uses these default credentials:
  - database: `ritco_bus_booking_db`
  - username: `ritco`
  - password: `ritco123`
  - root password: `rootpass`
