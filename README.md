<<<<<<< HEAD
# PnL Dashboard — Angular + D3.js

A production-ready Profit & Loss dashboard built with **Angular 17** (standalone components) and **D3.js v7**, connected to your database via a lightweight **Express** API backend.

---

## Architecture

```
┌─────────────────────┐     HTTP/REST      ┌──────────────────┐     SQL      ┌──────────┐
│  Angular Frontend   │ ◄────────────────► │  Express Backend │ ◄──────────► │  Your DB │
│  (D3.js charts)     │                    │  (Knex ORM)      │              │ PG/MySQL │
└─────────────────────┘                    └──────────────────┘              └──────────┘
```

---

## Quick Start

### 1. Set up the database

Run `backend/db/schema.sql` against your PostgreSQL, MySQL, or MSSQL database.  
The sample `INSERT` statements at the bottom are optional — remove them in production.

### 2. Start the backend

```bash
cd backend
npm install express cors knex pg   # or mysql2 / mssql

# Set env variables (or edit server.js directly)
export DB_CLIENT=pg          # pg | mysql2 | mssql
export DB_HOST=localhost
export DB_PORT=5432
export DB_USER=postgres
export DB_PASS=020809
export DB_NAME=finance_db

node server.js
# → API running on http://localhost:3000
```

### 3. Start the Angular app

```bash
cd pnl-dashboard          # project root
npm install
ng serve
# → App running on http://localhost:4200
```

---

## Configuration

### Backend DB clients

| Database   | Install                  | `DB_CLIENT` value |
|------------|--------------------------|-------------------|
| PostgreSQL | `npm i pg`               | `pg`              |
| MySQL      | `npm i mysql2`           | `mysql2`          |
| SQL Server | `npm i mssql`            | `mssql`           |

### Frontend API URL

Edit `src/environments/environment.ts`:
```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',  // ← your backend
};
```

---

## API Endpoints

| Method | Endpoint              | Description                        |
|--------|-----------------------|------------------------------------|
| GET    | `/api/pnl`            | Aggregated PnL rows (time-series)  |
| GET    | `/api/pnl/summary`    | KPI aggregates for the period      |
| GET    | `/api/pnl/categories` | Distinct category values           |
| GET    | `/api/pnl/regions`    | Distinct region values             |

**Query params for `/api/pnl` and `/api/pnl/summary`:**
- `dateFrom` — ISO date string (e.g. `2024-01-01`)
- `dateTo` — ISO date string
- `category` — filter by category
- `region` — filter by region
- `groupBy` — `day | week | month | quarter`

---

## DB Table Schema

```sql
CREATE TABLE pnl_records (
    id                  SERIAL PRIMARY KEY,
    date                DATE NOT NULL,
    revenue             NUMERIC(18,2),
    cogs                NUMERIC(18,2),
    gross_profit        NUMERIC(18,2),   -- or computed column
    operating_expenses  NUMERIC(18,2),
    ebitda              NUMERIC(18,2),   -- or computed column
    net_income          NUMERIC(18,2),
    category            VARCHAR(100),
    region              VARCHAR(100)
);
```

---

## Project Structure

```
pnl-dashboard/
├── backend/
│   ├── server.js              # Express API + Knex DB queries
│   └── db/
│       └── schema.sql         # Table DDL + sample data
└── src/
    ├── app/
    │   ├── models/
    │   │   └── pnl.model.ts           # TypeScript interfaces
    │   ├── services/
    │   │   └── pnl.service.ts         # HTTP service (Angular)
    │   └── components/
    │       ├── kpi-cards/             # KPI summary cards
    │       ├── pnl-chart/             # D3 bar+line combo chart
    │       │   └── margin-chart/      # D3 margin trend lines
    │       ├── pnl-table/             # Sortable data table
    │       └── filters/               # Date/category/region filters
    ├── environments/
    │   └── environment.ts             # API URL config
    └── main.ts                        # Angular bootstrap
```

---

## Extending

- **Add authentication**: Wrap Express routes with JWT middleware (`jsonwebtoken` + `express-jwt`)
- **Add more charts**: Inject `PnLRecord[]` into a new D3 component the same way as `PnlChartComponent`
- **Export to Excel**: Add a button that calls `window.open('/api/pnl/export?format=xlsx')` on the backend
- **Real-time**: Replace `forkJoin` with an RxJS `interval` or WebSocket for live streaming
=======
# PnL-Dashboard-
A full-stack enterprise Profit &amp; Loss (PnL) dashboard built with Angular 17, Node.js, and D3.js to aggregate and visualize real-time General Ledger financial data.

 # Full-Stack Enterprise Profit & Loss (PnL) Dashboard

A production-grade, full-stack financial analytics application designed to ingest corporate General Ledger records, execute complex financial aggregations, and render high-performance, interactive PnL statements for corporate decision-making.

This system replaces static, fragmented financial spreadsheets with a centralized, dynamic dashboard driven by a robust relational database backend and an interactive custom data-visualization frontend.

---

##  System Architecture & Data Flow

```text
  [ Relational SQL DB ]  ──► Contains raw General Ledger transaction records
           │
           ▼
 ┌────────────────────────────────────────────────────────┐
 │                 NODE.JS / EXPRESS BACKEND              │
 │  • Aggregation controllers (Revenue, COGS, OpEx)       │
 │  • Dynamic period-over-period margin calculations      │
 │  • Secure RESTful API endpoints                        │
 └─────────────────────────┬──────────────────────────────┘
                           │
                           ▼ (JSON Payloads)
 ┌────────────────────────────────────────────────────────┐
 │                   ANGULAR 17 FRONTEND                  │
 │  • Component-driven UI for financial line-items        │
 │  • Reusable hierarchical data structures               │
 └─────────────────────────┬──────────────────────────────┘
                           │
                           ▼
 ┌────────────────────────────────────────────────────────┐
 │                 D3.JS VISUALIZATION LAYER              │
 │  • Interactive trend lines and margin charts           │
 │  • Custom, high-performance financial data rendering   │
 └────────────────────────────────────────────────────────┘
>>>>>>> 243c3f510bf6d98ec3f69c75123c04c40ae89f34
