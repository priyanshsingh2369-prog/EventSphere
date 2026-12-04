# EventSphere --- Event Management System

A full-stack event management platform built with **React + Vite**,
**ASP.NET Core Web API (.NET 10)**, and **MySQL 8**. It provides
separate workflows for Super Admins, Event Organisers, and Participants.

## Live Application

-   **Frontend:** https://kind-grass-0e70f6000.3.azurestaticapps.net
-   **Backend API:**
    https://eventsphere-api-priyansh-dne5h5asexdqgjcd.indiasouthcentral-01.azurewebsites.net
-   **Swagger:**
    https://eventsphere-api-priyansh-dne5h5asexdqgjcd.indiasouthcentral-01.azurewebsites.net/swagger
-   **GitHub:** https://github.com/priyanshsingh2369-prog/EventSphere

## Features

### Authentication and account security

-   User registration and login.
-   Email verification using a one-time password (OTP).
-   Resend email-verification code.
-   Forgot-password workflow using an email OTP.
-   Reset token issued after successful OTP verification.
-   BCrypt password hashing and JWT bearer authentication.
-   Role-based access for `SUPER_ADMIN`, `ORGANISER`, and `PARTICIPANT`.

### Super Admin

-   View dashboard statistics, users, events, and bookings.
-   Manage user roles.
-   Delete eligible users with application safeguards.

### Event Organiser

-   Register with organisation details.
-   Create events and view organiser-owned events.
-   Edit events while in Draft status.
-   Publish draft events and cancel events.

### Participant

-   Browse published events.
-   Book available events.
-   View booking history and cancel eligible bookings.

## Technology Stack

  -----------------------------------------------------------------------
  Layer                               Technologies
  ----------------------------------- -----------------------------------
  Frontend                            React, Vite, JavaScript, HTML, CSS

  Routing and API                     React Router, Axios

  Icons                               Lucide React

  Backend                             C#, ASP.NET Core Web API, .NET 10

  Data access                         Entity Framework Core

  Database                            MySQL 8

  Authentication                      JWT Bearer, BCrypt

  API documentation                   Swagger / Swashbuckle

  Email                               Gmail SMTP

  Cloud                               Azure App Service, Azure Static Web
                                      Apps, Azure Database for MySQL

  CI/CD                               GitHub Actions
  -----------------------------------------------------------------------

## Architecture

``` text
Browser
  |
  v
React + Vite Frontend
  | HTTP requests (Axios)
  v
ASP.NET Core Web API (.NET 10)
  | Authentication, authorization, business logic
  v
Entity Framework Core
  |
  v
MySQL Database

Email delivery: API -> Gmail SMTP
Hosting: Azure Static Web Apps -> Azure App Service -> Azure Database for MySQL
```

## Project Structure

``` text
EventSphere/
├── backend/
│   └── EventSphere.API/
│       ├── Controllers/
│       ├── Data/
│       ├── DTOs/
│       ├── Models/
│       ├── Services/
│       ├── Migrations/
│       └── Program.cs
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
└── README.md
```

*The tree highlights the main application areas; individual files may
vary as development continues.*

## Prerequisites

-   .NET 10 SDK
-   Node.js and npm
-   MySQL 8
-   Git
-   Visual Studio Code or another suitable IDE

## Run Locally

### 1. Clone the repository

``` bash
git clone https://github.com/priyanshsingh2369-prog/EventSphere.git
cd EventSphere
```

### 2. Configure and run the backend

``` bash
cd backend/EventSphere.API
dotnet ef database update
dotnet build
dotnet run
```

Before starting, configure the MySQL connection string and `Jwt` and
`Email` settings using User Secrets or environment variables. Gmail SMTP
requires the sender account and a Google App Password. Do not commit
database passwords, JWT signing keys, or email credentials.

If Entity Framework CLI is not installed:

``` bash
dotnet tool install --global dotnet-ef
```

Open the Swagger URL printed by `dotnet run` and append `/swagger`.

### 3. Configure and run the frontend

Open a second terminal from the repository root:

``` bash
cd frontend
npm install
npm run dev
```

Vite prints the local frontend URL (commonly `http://localhost:5173`).
Ensure `frontend/src/services/api.js` points to the local backend during
local development and to the deployed API in production.

### 4. Build the frontend

``` bash
npm run build
```

## Authentication API

  -------------------------------------------------------------------------------
  Method                  Endpoint                        Purpose
  ----------------------- ------------------------------- -----------------------
  `POST`                  `/api/auth/register`            Register a Participant
                                                          or Organiser

  `POST`                  `/api/auth/verify-email`        Verify email using OTP

  `POST`                  `/api/auth/resend-code`         Resend verification OTP

  `POST`                  `/api/auth/login`               Authenticate and
                                                          receive a JWT

  `POST`                  `/api/auth/forgot-password`     Request a
                                                          password-reset OTP

  `POST`                  `/api/auth/verify-reset-code`   Verify reset OTP and
                                                          receive a reset token

  `POST`                  `/api/auth/reset-password`      Set a new password
                                                          using the reset token
  -------------------------------------------------------------------------------

Event, booking, and administration endpoints are also available. See
Swagger for the current request schemas and complete API list.

## Database

The main entities are:

-   **Users:** account details, password hashes, roles,
    email-verification state, and password-reset state.
-   **Events:** event details, organiser ownership, schedule, capacity,
    and status.
-   **Bookings:** participant bookings, event references, booking dates,
    and booking status.

Entity Framework Core migrations manage database schema changes.

## Security

-   Passwords are stored as BCrypt hashes.
-   Protected API endpoints use JWT bearer authentication and role-based
    authorization.
-   Email-verification and password-reset codes are time-limited.
-   A reset token is issued only after successful OTP verification.
-   Keep database credentials, JWT signing keys, and Gmail App Passwords
    out of source control.
-   Store production secrets in Azure App Service settings and GitHub
    repository secrets.
-   Use HTTPS for deployed traffic.

## Deployment and CI/CD

  Component     Hosting
  ------------- --------------------------
  Frontend      Azure Static Web Apps
  Backend API   Azure App Service
  Database      Azure Database for MySQL

GitHub Actions workflows build and deploy the application. Deployment
credentials and sensitive configuration belong in Azure and GitHub
secret settings.

## Testing and Validation

Functional workflows exercised during development include:

-   Registration, email verification, and login.
-   Password-reset OTP, OTP verification, and password update.
-   Role-based access for all three roles.
-   Event creation, draft editing, publishing, and cancellation.
-   Participant booking, booking history, and cancellation.
-   Admin dashboard, user/event/booking views, and role management.
-   Deployed frontend-to-backend communication and database health.

These are functional checks performed during development; they do not
imply that a complete automated unit-test, integration-test, or
penetration-test suite has been completed.

## Future Enhancements

-   Payment gateway integration.
-   Downloadable booking tickets and QR-code check-in.
-   Event search, filters, categories, and calendar integration.
-   Event reminders and in-app notifications.
-   Audit logging, API rate limiting, and enhanced monitoring.
-   Expanded automated tests and security assessments.
-   Advanced reports with CSV/PDF export.

## Author

**Priyansh Singh**\
B.Tech --- Cyber Security Engineering\
LNCT Group of Colleges, Bhopal

## License

No license has been specified for this repository yet.
