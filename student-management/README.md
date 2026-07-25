# Student Management System

A simple full-stack CRUD project for learning end-to-end deployment:

- **Frontend:** React 18 (Vite)
- **Backend:** Java 17, Spring Boot 3, Spring Security + JWT
- **Database:** MySQL
- **Auth:** Single admin account, BCrypt-hashed password, JWT bearer tokens

## Project structure

```
student-management/
├── backend/                 Spring Boot API
│   └── src/main/java/com/eduapp/studentmanagement/
│       ├── config/          Spring Security configuration
│       ├── security/        JWT util, filter, UserDetailsService
│       ├── controller/      REST controllers (AuthController, StudentController)
│       ├── service/         Service interfaces
│       ├── service/impl/    Service implementations
│       ├── repository/      Spring Data JPA repositories
│       ├── entity/          JPA entities (Admin, Student)
│       ├── dto/             Request/response payloads
│       ├── exception/       Custom exceptions + global handler
│       └── bootstrap/       Creates the default admin on startup
├── frontend/                React app (Vite)
├── database/schema.sql      Reference schema (auto-created by Hibernate, this is FYI)
└── README.md
```

This follows a standard layered architecture: **Controller → Service (interface) →
ServiceImpl → Repository → Entity**, with a separate exception layer
(`GlobalExceptionHandler`) so every error response has a consistent JSON shape.

---

## 1. Prerequisites

- Java 17 (JDK)
- Maven 3.8+ (or use your IDE's built-in Maven)
- Node.js 18+ and npm
- MySQL 8 running locally

## 2. Database setup

You don't need to run any SQL by hand. Just make sure MySQL is running,
then the app will create the database and tables automatically
(`createDatabaseIfNotExist=true` + `ddl-auto=update`).

If you'd rather create it manually, run `database/schema.sql` in MySQL
Workbench / CLI.

## 3. Backend setup

Open `backend/src/main/resources/application.properties` and update these
two lines to match your local MySQL setup:

```properties
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

Every secret in this file (DB password, JWT secret, admin password, CORS
origins) uses the pattern `${ENV_VAR:default}` — it works with zero setup
using the default shown, but when you deploy, set a real environment
variable instead and it's picked up automatically without touching this
file:

| Env var | Overrides | Default |
|---|---|---|
| `DB_URL` | `spring.datasource.url` | local MySQL |
| `DB_USERNAME` | `spring.datasource.username` | `root` |
| `DB_PASSWORD` | `spring.datasource.password` | `your_mysql_password` |
| `JWT_SECRET` | `jwt.secret` | a sample key committed in this repo |
| `ADMIN_DEFAULT_USERNAME` | `app.admin.default-username` | `admin` |
| `ADMIN_DEFAULT_PASSWORD` | `app.admin.default-password` | `Admin@123` |
| `CORS_ALLOWED_ORIGINS` | `app.cors.allowed-origins` | `http://localhost:5173,http://localhost:3000` |

Then run the backend:

```bash
cd backend
mvn spring-boot:run
```

On first startup, `DataInitializer` will automatically create a default
admin account (if one doesn't already exist), with the password hashed
using BCrypt before it's stored:

```
username: admin
password: Admin@123
```

You can change these defaults via `ADMIN_DEFAULT_USERNAME` /
`ADMIN_DEFAULT_PASSWORD` (or by editing `application.properties`)
**before** the first run. The backend starts on **http://localhost:8080**.

### API endpoints

| Method | Endpoint              | Auth required | Description             |
|--------|------------------------|:-------------:|--------------------------|
| POST   | `/api/auth/login`      | No            | Log in, returns JWT      |
| GET    | `/api/students`        | Yes           | List all students        |
| GET    | `/api/students/{id}`   | Yes           | Get one student           |
| POST   | `/api/students`        | Yes           | Create a student          |
| PUT    | `/api/students/{id}`   | Yes           | Update a student          |
| DELETE | `/api/students/{id}`   | Yes           | Delete a student          |

For any endpoint marked "Auth required", send the JWT from login as:
`Authorization: Bearer <token>`.

## 4. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app starts on **http://localhost:5173** and is already configured
to call the backend at `http://localhost:8080/api`
(see `frontend/src/api/axiosInstance.js` if you need to change that,
e.g. for deployment).

Log in with the admin credentials above, then add/edit/delete students
from the dashboard.

## 5. Building for deployment

**Backend** — produces a single runnable jar:
```bash
cd backend
mvn clean package
java -jar target/student-management.jar
```

**Frontend** — produces static files you can serve from any static host
(Nginx, Netlify, Vercel, an S3 bucket, etc.):
```bash
cd frontend
npm run build
# output goes to frontend/dist
```

When you deploy for real, remember to:
- Point `frontend/src/api/axiosInstance.js`'s `API_BASE_URL` at your
  deployed backend URL.
- Set the `CORS_ALLOWED_ORIGINS` env var on the backend to your deployed
  frontend's URL (comma-separated if you have more than one, e.g. a
  staging and a production URL).
- Set `JWT_SECRET`, `DB_PASSWORD`, and `ADMIN_DEFAULT_PASSWORD` as real
  environment variables on whatever platform you deploy to — don't rely
  on the defaults committed in `application.properties` once this is
  reachable by anyone outside your machine.

## Security notes

**Already handled:**
- Passwords are never stored in plain text — `BCryptPasswordEncoder`
  hashes them before saving, and `AuthenticationManager` verifies hashes
  during login.
- Sessions are stateless; every protected request must carry a valid
  JWT (`JwtAuthenticationFilter` validates it on every call).
- All error responses (validation errors, not-found, duplicate email,
  bad credentials, etc.) go through one `GlobalExceptionHandler` so the
  frontend gets a predictable JSON shape every time.
- Input is validated in two independent layers: the incoming DTO
  (`StudentRequest`, checked by `@Valid` in the controller) and the
  JPA entity itself (`Student`, checked automatically by Hibernate on
  every save) — plus matching validation in the React form so users see
  errors before a request is even sent.
- Every secret (DB password, JWT secret, admin password, CORS origins)
  can be overridden by an environment variable at deploy time instead of
  being hardcoded (see the table above).

**Worth knowing before a real (non-learning) deployment:**
- The JWT is stored in the browser's `localStorage`, which is simple and
  fine for this project, but is readable by any JS that runs on the
  page (i.e. vulnerable to XSS). A production app would typically use an
  HttpOnly cookie instead.
- There's no login rate-limiting / account lockout, so nothing currently
  stops repeated password-guessing attempts against `/api/auth/login`.
- There's only one role (`ROLE_ADMIN`) and one seeded account — there's
  no user registration, password reset, or multi-user support by design,
  since the brief was one admin.
- `ddl-auto=update` is convenient for learning but not something you'd
  want in real production (use Flyway/Liquibase migrations with
  `ddl-auto=validate` instead, so schema changes are explicit).

None of these block you from learning deployment with this project —
they're just the honest list of what to upgrade if this ever needs to
hold real student data in front of real users.
