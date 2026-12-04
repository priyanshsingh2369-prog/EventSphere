# EventSphere – Event Management System

A full-stack, cloud-deployed Event Management System built using **ASP.NET Core Web API, React, MySQL, and Microsoft Azure**. EventSphere provides a centralized platform for managing events, handling participant registrations, controlling bookings, and managing users through role-based access control.

## Project Overview

EventSphere simplifies event management by providing separate dashboards and functionalities for three types of users:

- **Super Admin:** Manages users, roles, events, bookings, and system statistics.
- **Event Organiser:** Creates, edits, publishes, and cancels events.
- **Participant:** Browses published events, books tickets, cancels bookings, and views booking history.

The application uses JWT-based authentication and role-based authorization to protect resources and ensure that users can access only the operations permitted by their roles.

## Key Features

### 1. Authentication and Authorization
- User registration and login.
- Secure password hashing using BCrypt.
- JWT-based authentication.
- Role-based access control.
- Three user roles: SUPER_ADMIN, ORGANISER, and PARTICIPANT.
- Protected API endpoints.

### 2. Super Admin Dashboard
- View dashboard statistics.
- View and manage registered users.
- Change user roles.
- Delete eligible users with appropriate safeguards.
- View all events.
- View all bookings.

### 3. Event Organiser Dashboard
- Create new events.
- Edit draft events.
- Publish draft events.
- Cancel events.
- View events created by the logged-in organiser.
- Manage event details, dates, venues, and capacity.

### 4. Participant Dashboard
- Browse published events.
- View event details.
- Book events.
- Cancel bookings.
- View booking history.
- Track booking status.

### 5. Event and Booking Management
- Event status management: DRAFT, PUBLISHED, CANCELLED.
- Booking status management: CONFIRMED, CANCELLED.
- Event capacity management.
- Database relationships between users, events, and bookings.

### 6. Cloud Deployment and CI/CD
- Backend deployed using Azure App Service.
- Frontend deployed using Azure Static Web Apps.
- Database hosted on Azure Database for MySQL Flexible Server.
- GitHub Actions for automated build and deployment.
- Environment-based configuration for application secrets.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite, HTML, CSS |
| Backend | C#, ASP.NET Core Web API (.NET 10) |
| Database | MySQL 8 |
| ORM | Entity Framework Core |
| Authentication | JWT, BCrypt |
| API Documentation | Swagger / OpenAPI |
| HTTP Client | Axios |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions |
| Cloud Hosting | Microsoft Azure |

## System Architecture

```text
                 USERS
                   |
                   v
          React Frontend (Vite)
                   |
             Axios / HTTPS
                   |
                   v
          ASP.NET Core Web API
                   |
          JWT Authentication
                   |
          Role-Based Authorization
                   |
                   v
          Entity Framework Core
                   |
                   v
             MySQL Database
                   |
       +-----------+-----------+
       |           |           |
      Users      Events     Bookings
```

### Azure Deployment Architecture

```text
              GitHub Repository
                     |
                     v
               GitHub Actions
                     |
          +----------+----------+
          |                     |
          v                     v
    Azure Static Web       Azure App Service
        Apps                     |
      (React)                    |
                                 v
                         Azure MySQL
                         Flexible Server
```

## Project Structure

```text
EventSphere/
│
├── backend/
│   └── EventSphere.API/
│       ├── Controllers/
│       ├── Data/
│       ├── DTOs/
│       ├── Enums/
│       ├── Models/
│       ├── Services/
│       ├── Migrations/
│       ├── Program.cs
│       └── EventSphere.API.csproj
│
├── frontend/
│   ├── public/
│   │   └── staticwebapp.config.json
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── Azure Static Web Apps workflow
│
└── README.md
```

## Getting Started

Follow these instructions to run EventSphere locally.

### Prerequisites

Install the following software:

- .NET 10 SDK
- Node.js and npm
- MySQL 8
- Visual Studio Code
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/priyanshsingh2369-prog/EventSphere.git
```

Navigate into the project:

```bash
cd EventSphere
```

### 2. Configure the MySQL Database

Start your MySQL server and create the database:

```sql
CREATE DATABASE eventsphere_db;
```

Configure your local database connection using a PowerShell environment variable:

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=localhost;Port=3306;Database=eventsphere_db;User=root;Password=YOUR_PASSWORD;"
```

Replace `YOUR_PASSWORD` with your local MySQL password.

### 3. Configure JWT Authentication

Generate a secure JWT signing key in PowerShell:

```powershell
$bytes = New-Object byte[] 64
[Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
$env:Jwt__Key = [Convert]::ToBase64String($bytes)
```

Configure the remaining JWT settings:

```powershell
$env:Jwt__Issuer = "EventSphere"
$env:Jwt__Audience = "EventSphereUsers"
```

Keep all passwords and signing keys private. Never commit them to GitHub.

### 4. Run the Backend

Open a terminal and navigate to:

```bash
cd backend/EventSphere.API
```

Restore dependencies:

```bash
dotnet restore
```

Apply existing Entity Framework migrations:

```bash
dotnet ef database update
```

Run the API:

```bash
dotnet run
```

The local backend runs at the URL configured by the ASP.NET Core launch profile, typically:

```text
http://localhost:5289
```

Swagger documentation is available at:

```text
http://localhost:5289/swagger
```

### 5. Run the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

Ensure that `frontend/src/services/api.js` points to the local backend when running locally.

## API Endpoints

The following are the main API routes implemented in EventSphere.

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a participant |
| POST | `/api/auth/login` | Authenticate a user |

### Events

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | Get published events |
| GET | `/api/events/{id}` | Get published event details |
| GET | `/api/events/my` | Get organiser's events |
| POST | `/api/events` | Create an event |
| PUT | `/api/events/{id}` | Update a draft event |
| PATCH | `/api/events/{id}/publish` | Publish an event |
| PATCH | `/api/events/{id}/cancel` | Cancel an event |

### Bookings

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/bookings` | Book an event |
| GET | `/api/bookings/my` | View booking history |
| PATCH | `/api/bookings/{id}/cancel` | Cancel a booking |

### Administration

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/dashboard` | Get dashboard statistics |
| GET | `/api/admin/users` | View all users |
| GET | `/api/admin/events` | View all events |
| GET | `/api/admin/bookings` | View all bookings |
| PUT | `/api/admin/users/{id}/role` | Update a user's role |
| DELETE | `/api/admin/users/{id}` | Delete an eligible user |

### Health Check

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/Health` | Check application and database health |

All protected endpoints require a valid JWT access token and the appropriate user role.

## Deployment

EventSphere is deployed using Microsoft Azure.

| Component | Azure Service |
|---|---|
| React Frontend | Azure Static Web Apps |
| ASP.NET Core Backend | Azure App Service |
| MySQL Database | Azure Database for MySQL Flexible Server |
| CI/CD | GitHub Actions |

### Deployment Workflow

1. Code is pushed to the GitHub `main` branch.
2. GitHub Actions checks out the repository.
3. The backend workflow restores dependencies, builds, and publishes the .NET application.
4. The published backend is deployed to Azure App Service.
5. The frontend workflow builds the React application.
6. Azure Static Web Apps deploys the generated frontend files.

### Live Application

- **Frontend:** https://kind-grass-0e70f6000.3.azurestaticapps.net
- **Backend:** https://eventsphere-api-priyansh-dne5h5asexdqgjcd.indiasouthcentral-01.azurewebsites.net
- **API Documentation:** Append `/swagger` to the backend URL.
- **Health Check:** Append `/api/Health` to the backend URL.

## Security Considerations

- Passwords are stored as BCrypt hashes.
- JWT tokens are used for protected API access.
- Role-based authorization protects administrative and organiser operations.
- Database credentials and JWT signing keys are stored in environment variables.
- GitHub Actions uses Azure authentication through federated credentials.
- CORS restricts browser access to configured frontend origins.
- Sensitive credentials should never be committed to the repository.

## Future Enhancements

- Email notifications for event bookings.
- Payment gateway integration.
- QR-code-based event check-in.
- Event search, filtering, and categorization.
- Advanced analytics and downloadable reports.
- Event reminders and notifications.

## Author

**Priyansh Singh**

B.Tech – Cyber Security Engineering

LNCT Group of Colleges, Bhopal, Madhya Pradesh, India.

GitHub: [priyanshsingh2369-prog](https://github.com/priyanshsingh2369-prog)

## License

This project was developed as an academic capstone project. A formal open-source license can be added if the project is intended for public reuse.

---

**EventSphere – Simplifying Event Management Through Technology.**
