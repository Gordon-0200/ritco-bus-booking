# MySQL Setup

The frontend does not connect to MySQL directly. The flow is:

Frontend -> Spring Boot REST API -> MySQL

## 1. Create the Database

Open phpMyAdmin or MySQL Workbench, connect to your local MySQL server, then run:

```sql
SOURCE C:/Users/hp/Pictures/ritco-bus-booking/database/xampp_setup.sql;
```

If `SOURCE` does not work, open `database/xampp_setup.sql`, paste it into the SQL tab, and run it.

The setup script now creates the full schema, starter routes, buses, an admin user, and upcoming schedules so the frontend has live data immediately.
The backend is configured to use this schema as-is, so it will not auto-create tables for you anymore.

The default admin login is:

```text
admin@ritco.rw / admin123
```

If login still fails because of old database contents, run:

```sql
SOURCE C:/Users/hp/Pictures/ritco-bus-booking/database/repair_admin_account.sql;
```

## 2. Configure Spring Boot

Use Java 17 for the backend. This project will not run correctly on Java 8.

Edit `backend/src/main/resources/application.properties` if your MySQL user is not `root`, if your password is not empty, or if your MySQL port is not the default XAMPP port.

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ritco_bus_booking_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=your_password
```

You can also keep the file unchanged and use environment variables:

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_password"
```

If you are connecting to the Docker MySQL service from your host machine instead of XAMPP, use port `3307`:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3307/ritco_bus_booking_db?createDatabaseIfNotExist=true"
```

## 3. Start the Backend

From `backend/`:

```powershell
mvn spring-boot:run
```

Or from the project root:

```powershell
mvn -f backend/pom.xml spring-boot:run
```

Check that it is running:

```powershell
Invoke-WebRequest http://localhost:8080/api/health
```

## 4. Start the Frontend

From the project root:

```powershell
node frontend/dev-server.js
```

Or more safely:

```powershell
.\start-frontend.ps1
```

Open:

```text
http://localhost:8081/
```

The frontend uses the Spring Boot API. If the backend is stopped, pages that need data will show an error instead of using browser-stored sample records.

## Useful API Checks

```powershell
Invoke-WebRequest http://localhost:8080/api/routes
Invoke-WebRequest http://localhost:8080/api/schedules
Invoke-WebRequest http://localhost:8080/api/bookings
```
