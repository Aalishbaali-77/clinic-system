# 🏥 ClinicOS — Clinic Management System

A full-stack clinic management system built with **ASP.NET Core** and **React + TypeScript**. It handles the complete clinic workflow: patient registration, doctor management, appointment booking with real-time slot availability, prescriptions, and an admin panel with analytics.

> Final project for Web Engineering — demonstrates full-stack development, REST API design, JWT authentication, and role-based access control.

---

## ✨ Features

### Authentication & Roles
- Secure registration and login with **JWT tokens**
- Passwords hashed with **BCrypt**
- Three roles with separate dashboards: **Patient**, **Doctor**, **Admin**

### Patient
- Browse and search doctors by specialty
- View real-time available appointment slots
- Book and cancel appointments
- View appointment history and prescriptions
- Manage personal profile and medical history

### Doctor
- View daily schedule and patient queue
- Add consultation notes to appointments
- Write prescriptions
- Mark appointments as completed

### Admin
- Manage doctors (add, edit, deactivate)
- Configure clinic settings (hours, contact info)
- View analytics: appointment stats, patient counts, doctor activity

### System Highlights
- Real-time slot generation with lunch-break handling
- Double-booking prevention (slot conflict checks)
- Soft deletes to preserve history
- Interactive API documentation via Swagger

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion |
| **Backend** | ASP.NET Core 8, Entity Framework Core |
| **Database** | SQLite |
| **Auth** | JWT (JSON Web Tokens), BCrypt |
| **API Docs** | Swagger / Swashbuckle |

---

## 📁 Project Structure

```
clinic-system/
├── Backend/
│   └── ClinicAPI/
│       ├── Controllers/      # API endpoints
│       ├── Services/         # Business logic
│       ├── Models/           # Entities & DTOs
│       ├── Data/             # DbContext & seeder
│       └── Migrations/       # EF Core migrations
└── frontend/
    └── src/
        ├── components/       # UI & layout components
        ├── pages/            # Patient, Doctor, Admin pages
        ├── services/         # API client (axios)
        ├── hooks/            # useAuth, etc.
        └── types/            # TypeScript interfaces
```

---

## 🚀 Getting Started

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (v18 or later)

### Backend Setup

```bash
cd Backend/ClinicAPI
dotnet restore
dotnet run
```

The API runs at `http://localhost:5000`.
The database is created and seeded automatically on first run.
Swagger UI is available at `http://localhost:5000/swagger` (in Development mode).

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

> Run the backend and frontend at the same time in separate terminals.

---

## 🔑 Demo Accounts

The database is seeded with test data on first run:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@clinic.com` | `Admin@123` |
| Doctor | `sarah.johnson@clinic.com` | `Doctor@123` |
| Patient | `alice.turner@email.com` | `Patient@123` |

---

## 📡 API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/doctors` | List all doctors |
| GET | `/api/doctors/by-specialty/{specialty}` | Filter doctors |
| GET | `/api/appointments` | Get user's appointments |
| POST | `/api/appointments` | Book an appointment |
| GET | `/api/appointments/available-slots` | Get free slots for a doctor/date |
| POST | `/api/prescriptions` | Create a prescription (Doctor) |
| GET | `/api/admin/reports/appointments` | Appointment statistics (Admin) |

Full interactive documentation is available in Swagger.

---

## 🗄️ Database Schema

The system uses six core tables: **Users**, **Doctors**, **Patients**, **Appointments**, **Prescriptions**, and **ClinicSettings**, with foreign-key relationships linking users to their roles and appointments to prescriptions.

---

## 📝 License

This project was created for educational purposes as an academic project.

---

## 👤 Author

Built as a Web Engineering final project.
