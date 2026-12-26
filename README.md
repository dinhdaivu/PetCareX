# PetCareX — Pet Care Management System

![Node.js](https://img.shields.io/badge/Node-22.x-informational?logo=node.js&color=3C873A) ![NestJS](https://img.shields.io/badge/NestJS-11.x-E0234E) ![Angular](https://img.shields.io/badge/Angular-19.x-DD0031) ![SQL Server](https://img.shields.io/badge/SQL%20Server-2019-blue)

PetCareX is a full-stack veterinary clinic management platform that supports multi-branch operations, appointments, medical records, inventory, and sales.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Checks](#checks)
- [Production frontend](#production-frontend)
- [Folder structure](#folder-structure)
- [Contributing](#contributing)
- [License & Contact](#license--contact)

---

## Features

### Guest features
- Browse product catalog
- View doctors and clinic branches

### Authenticated user (Customer)
- Manage pets, appointments, orders and profile
- Shopping cart and checkout

### Doctor portal
- Appointment queue and medical exam records
- Prescriptions and vaccination history

### Admin / Staff
- Multi-branch management, employee management
- Inventory, invoices, sales reporting and analytics
- Role-based access control (RBAC)

Security: bcrypt password hashing, JWT-based auth, input validation and role guards.

---

## Tech Stack

- Backend: NestJS, TypeORM, TypeScript
- Frontend: Angular 19, TypeScript, RxJS
- Database: Microsoft SQL Server (mssql or msnodesqlv8)

---

## Getting Started

Install Node.js 22 with npm and Microsoft SQL Server. Use a dedicated development database. For a new local instance, run this once in SQL Server Management Studio with an account allowed to create databases.

```sql
CREATE DATABASE [PetCare_X];
```

Use a SQL Server login with permission to create tables and constraints in this database. Clone the project and install the backend dependencies.

```sh
git clone https://github.com/dinhdaivu/PetCareX.git
cd PetCareX/backend
npm ci
```

Copy `.env.example` to `.env` in `backend`. In PowerShell, use `Copy-Item .env.example .env`. On macOS or Linux, use `cp .env.example .env`. Set the database credentials and two distinct random JWT secrets. SMTP is optional in development. Without it, reset links appear in the local server log. Keep that log private.

### Initialize a new development database

```sh
npm run db:init
npm run db:seed
npm run start:dev
```

- `db:init` creates tables from the same TypeORM entities as the API. It refuses to run if user tables exist. Skip initialization for an existing database. This command does not migrate older schemas.
- `db:seed` adds demo branches, employees, products, stock, services, pet types, breeds and member tiers in one transaction. Existing primary keys are skipped. Register an account through the UI to sign in.
- Both commands require `NODE_ENV=development`. The sample file sets `DATABASE_SYNCHRONIZE=false`. Existing development environments that omit this variable retain automatic synchronization. Set it to false to prevent automatic schema changes on startup.
- The original SQL scripts under `database/` and the PostgreSQL `db:seed:full` command are separate legacy resources. Skip them for this setup.

Start the frontend in a second terminal from the repository root.

```sh
cd frontend
npm ci
npm start
```

Open [PetCareX](http://localhost:4200). The development API listens at http://localhost:3000. The calendar uses the local date and time of the browser and API server. Configure both for the clinic's time zone. On Windows, `start.bat` can launch both processes after initial setup.

## Checks

| Folder | Command | Coverage |
| --- | --- | --- |
| backend | `npm run build` | Compile the NestJS app |
| backend | `npm test -- --runInBand` | Unit tests |
| backend | `npm run test:db` | Offline schema generation, setup safeguards and demo data |
| backend | `npm run test:e2e` | API smoke test requiring a configured SQL Server |
| frontend | `npm test -- --watch=false --browsers=ChromeHeadless` | Browser tests requiring Chrome or Chromium |
| frontend | `npm run build` | Production build |

## Production frontend

The Angular production build sends requests to `/backend` on the same origin. Configure the web server to strip that prefix and forward requests to NestJS before applying the Angular fallback to `index.html`. For example, `/backend/auth/login` must reach `/auth/login` on the API. For a separate API host, set `apiUrl` in `frontend/src/environments/environment.prod.ts` before building and configure `CORS_ORIGIN` and `FRONTEND_URL` on the API.

---

## Folder structure

```
PetCareX/
├── backend/              # NestJS API server (src, scripts, package.json)
├── frontend/             # Angular app (src, assets, angular.json)
├── database/             # SQL scripts and sample data
├── start.bat
└── README.md
```

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit and push your changes
4. Open a Pull Request and describe your changes

Please follow the code style used in the project and run tests where applicable.

---

## License & Contact

This project is licensed under the MIT License.

- Repository: https://github.com/dinhdaivu/PetCareX
