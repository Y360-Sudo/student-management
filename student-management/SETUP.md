# 🚀 Setup Guide — Student Management Project

Hey team! Quick guide to get this running on your machine. Should take
about 10 minutes.

## What you need installed first

| Tool | Version | Check with |
|---|---|---|
| Java (JDK) | **17** or newer | `java -version` |
| Maven | 3.8+ | `mvn -version` |
| Node.js | **18** or newer | `node -v` |
| MySQL | 8.x, running locally | `mysql --version` |

If any of these are missing, install them first — the project won't run
without all four.

## Steps

**1. Unzip the project** and open it in your editor of choice (IntelliJ /
VS Code both work fine).

**2. Set your MySQL password.**
Open `backend/src/main/resources/application.properties` and change:
```properties
spring.datasource.password=your_mysql_password
```
to your actual local MySQL password. (No need to create a database by
hand — it's created automatically the first time you run the app.)

**3. Start the backend:**
```bash
cd backend
mvn spring-boot:run
```
Leave this terminal running. It starts on `http://localhost:8080`.

**4. Start the frontend** (in a new terminal):
```bash
cd frontend
npm install
npm run dev
```
It starts on `http://localhost:5173`. Open that in your browser.

**5. Log in:**
```
username: admin
password: Admin@123
```

That's it — you should see the student dashboard and be able to add,
edit, and delete students.

## If something goes wrong

- **Backend won't start / DB connection error** → double-check MySQL is
  actually running and the password in `application.properties` matches
  yours.
- **Frontend loads but login fails** → make sure the backend terminal is
  still running and shows no errors.
- **Port already in use** → something else is using 8080 or 5173; stop
  it or change the port in `application.properties` (`server.port`) /
  `frontend/vite.config.js`.

## About security (read before we deploy this anywhere public)

The project already has real authentication — hashed passwords (BCrypt),
JWT tokens, and validated input on both frontend and backend. That part's
solid for what we need.

The one thing to actually do before we put this somewhere anyone else
can reach it: **don't deploy it with the default secrets.** Everything
sensitive (DB password, JWT secret, admin password) can be overridden
with environment variables instead of the values sitting in
`application.properties` — see the table in the main `README.md` under
"Backend setup". Whoever handles deployment should set those on the
hosting platform rather than relying on the committed defaults.

Full details, API endpoints, and deployment notes are in `README.md`.
