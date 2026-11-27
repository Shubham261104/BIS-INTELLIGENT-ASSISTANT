# BIS Intelligent Assistant

> **AI-Powered Intelligent Assistant for Indian Standards and BIS Services — for Industries and Consumers**

A full-stack web application that provides intelligent, conversational access to Bureau of Indian Standards (BIS) information, certifications, and compliance guidance.

---

## Technology Stack

| Layer    | Technology                                 |
|----------|--------------------------------------------|
| Frontend | React 18 · Vite · Tailwind CSS · React Router DOM · Axios |
| Backend  | Python 3 · Django 4.2 · Django REST Framework · SimpleJWT · django-cors-headers |
| Database | MySQL 8.x                                  |

---

## Project Structure

```
BIS-Intelligent-Assistant/
├── frontend/           # React + Vite application
│   ├── src/
│   │   ├── assets/     # Static assets (images, icons)
│   │   ├── components/ # Shared UI components (Navbar, Footer, Icons, ProtectedRoute, …)
│   │   ├── context/    # React context (AuthContext with bilingual EN/HI support)
│   │   ├── pages/      # Route-level pages (HomePage, Login, Register, Profile, AdminDashboard)
│   │   ├── layouts/    # Layout wrappers (MainLayout)
│   │   ├── services/   # Axios API service + authService
│   │   ├── utils/      # Utility & translations (EN/HI)
│   │   ├── App.jsx     # Main routes & protected routes
│   │   └── main.jsx
│   ├── public/
│   ├── .env
│   └── .env.example
│
├── backend/            # Django REST API
│   ├── config/         # Django project settings & root URLs
│   ├── apps/
│   │   ├── core/       # Health-check endpoint
│   │   └── accounts/   # Custom User model, JWT Auth, serializers, views, RBAC permissions
│   ├── requirements.txt
│   ├── manage.py
│   ├── run_auth_tests.py # Automated test suite for all 11 authentication checks
│   ├── .env
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## Authentication System (Step 2)

### Architecture
- **Custom User Model**: `apps.accounts.User` with fields: `id`, `full_name`, `email` (unique identifier), `password` (Argon2 / PBKDF2 hashed), `mobile_number`, `account_type` (`Consumer`, `Manufacturer`, `Student`), `role` (`USER`, `ADMIN`), `is_active`, `date_joined`, `last_login`.
- **JWT Authentication**: `djangorestframework-simplejwt` with 60-minute access token lifetime and 7-day refresh token rotation with token blacklisting on logout.
- **Role-Based Access Control**: `IsAdminRole` permission prevents non-admin users from accessing administrative APIs.
- **Security**: Strict payload validation, case-insensitive email matching, generic error messages preventing user enumeration, and server-side prevention of privilege escalation.
- **Frontend UI**: Faithfully implements the BIS design reference image featuring bilingual toggle (`EN` / `हिंदी`), cute 3D AI Robot mascot, India Gate tricolor wave, interactive Account Type pills, and show/hide password toggles.

### API Endpoints

| Method | Endpoint                 | Permission         | Description                                        |
|--------|--------------------------|--------------------|----------------------------------------------------|
| GET    | `/api/health/`           | Public             | Backend health-check status                        |
| POST   | `/api/auth/register/`    | Public             | Register standard user (always assigns USER role)  |
| POST   | `/api/auth/login/`       | Public             | Authenticate via email & password, returns JWT     |
| POST   | `/api/auth/token/refresh/`| Public            | Refresh expired access token using refresh token   |
| POST   | `/api/auth/logout/`      | Authenticated      | Blacklists refresh token and terminates session    |
| GET    | `/api/auth/profile/`     | Authenticated      | Fetch current authenticated user profile           |
| PATCH  | `/api/auth/profile/`     | Authenticated      | Update safe fields (full_name, mobile, category)   |
| GET    | `/api/auth/admin/users/` | Admin Only         | List all registered users (RBAC protected)         |

---

## Pre-Seeded Accounts for Testing

| Account Type | Email | Password | Role |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@bis.gov.in` | `AdminPassword@2024` | `ADMIN` |
| **Standard User** | `user@bis.gov.in` | `UserPassword@2024` | `USER` |

*(Quick-fill buttons are also available on the Login screen for instant testing)*

---

## Setup & Run

### 1. Database & Migrations
```bash
cd backend
.venv\Scripts\activate
python manage.py migrate
```

### 2. Run Automated Verification Test Suite
```bash
cd backend
python run_auth_tests.py
```
*Executes all 11 validation tests across registration, login, logout blacklisting, and role-based permissions.*

### 3. Start Backend Server
```bash
cd backend
python manage.py runserver 8000 --noreload
```
Backend runs at **http://localhost:8000**

### 4. Start Frontend Server
```bash
cd frontend
npm run dev
```
Frontend runs at **http://localhost:6173**

---

## Verification Summary (11 / 11 Passed)

1. ✅ **Successful user registration** (`POST /api/auth/register/` creates USER).
2. ✅ **Duplicate email rejected** (case-insensitive duplicate check).
3. ✅ **Password mismatch rejected** with specific validation error.
4. ✅ **Successful login** returns access & refresh JWT tokens with user data.
5. ✅ **Invalid credentials handled securely** without user enumeration.
6. ✅ **Profile blocked without authentication** (401 Unauthorized).
7. ✅ **Profile access & update with valid token** (GET and PATCH succeed).
8. ✅ **Token refresh** generates new access token.
9. ✅ **Logout and token invalidation** (blacklists refresh token; subsequent refreshes fail).
10. ✅ **Normal user blocked from Admin API** (403 Forbidden; Admin gets 200 OK).
11. ✅ **Self-privilege escalation prevented** (registration & profile update cannot set ADMIN role).

---

*Bureau of Indian Standards · AI Assistant Project · Step 2: Complete Authentication System*
