# PetCareX

PetCareX is a Vietnamese-language web app for veterinary clinics with multiple branches.

- **Pet owners** can manage pet profiles, book appointments, review medical history and order supplies.
- **Clinic staff** can schedule visits, record exams, write prescriptions and track inventory, invoices and revenue.

[Angular 19](frontend/) · [NestJS 11](backend/) · TypeORM · SQL Server

## Run locally

Use **Node.js 22**, npm and **Microsoft SQL Server**. Start in the repository root.

### 1. Configure the database

Create an empty development database in SQL Server.

```sql
CREATE DATABASE [PetCare_X];
```

Copy [`backend/.env.example`](backend/.env.example) to `backend/.env`.

- Set `DATABASE_USERNAME` and `DATABASE_PASSWORD` for a login that can create tables and constraints. The default server is `localhost:1433`.
- Use different long, random values for `JWT_SECRET` and `JWT_REFRESH_SECRET`.

### 2. Start the API

Run `db:init` only on an empty database. Optionally run `db:seed` for demo data. Both require `NODE_ENV=development`. Skip the legacy scripts in `database/`.

```sh
cd backend
npm ci
npm run db:init
npm run db:seed
npm run start:dev
```

### 3. Start the web app

In a second terminal, start from the repository root.

```sh
cd frontend
npm ci
npm start
```

The seed creates no login accounts. [Register as a customer](http://localhost:4200/auth/register) or [sign in](http://localhost:4200/auth/login). The API runs at `http://localhost:3000`.

On Windows, [`start.bat`](start.bat) starts both servers after setup.

## Build and test

| Directory | Build | Tests |
| --- | --- | --- |
| `backend/` | `npm run build` | `npm test -- --runInBand` and `npm run test:db` |
| `frontend/` | `npm run build` | `npm test -- --watch=false --browsers=ChromeHeadless` |

Browser tests require Chrome or Chromium. Run `npm run test:e2e` in `backend/` with SQL Server connected.

<details>
<summary>Deployment and configuration notes</summary>

- Keep `DATABASE_SYNCHRONIZE=false` to prevent automatic schema changes.
- Without SMTP, development logs contain password reset links. Keep those logs private.
- Use the clinic’s time zone on both the browser and API server.
- In production, proxy `/backend/*` to NestJS and strip the prefix before applying Angular’s `index.html` fallback. For a separate API host, update [`apiUrl`](frontend/src/environments/environment.prod.ts), `CORS_ORIGIN` and `FRONTEND_URL`.

</details>

MIT License
