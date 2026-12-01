# Smart Pole Dashboard

A React + TypeScript web dashboard for monitoring and reporting the state of a smart-pole network.

The dashboard provides:

- a pole network overview;
- online, offline, and maintenance status summaries;
- temperature, voltage, and current readings;
- lamp status;
- pole selection and location details;
- warnings for offline poles and missing telemetry;
- a telemetry submission form for recording the lamp state.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React 19 | User interface |
| TypeScript 5.8 | Typed application code |
| Vite 6 | Development server and production build |
| CSS | Application styling |
| Browser Fetch API | Communication with the backend |

## How the application works

1. The application sends `GET /api/poles` when it starts.
2. The first returned pole is selected automatically.
3. Selecting another pole sends `GET /api/poles/{poleId}/telemetry`.
4. The latest telemetry is identified by `recorded_at`.
5. Sensor panels display the latest temperature, voltage, and current values.
6. The control panel may submit a lamp status with the latest numeric sensor values.

The dashboard does not communicate directly with smart-pole hardware. Live values and pole statuses come from the backend API.

## Requirements

- Node.js 20.19 or later
- npm
- A Smart Pole API

Node.js 22.12 or later is also supported.

## Install and run

Open a terminal in the project directory:

```powershell
npm install
npm run dev
```

Open the URL printed by Vite, commonly `http://localhost:5173`.

Start the backend at `http://127.0.0.1:3000` for the default local configuration.

## Environment configuration

Development uses `/api` as a relative API path and forwards it to `http://127.0.0.1:3000`.

To use another API address, create `.env.local` in the project root:

```env
VITE_API_BASE_URL=https://api.example.com
```

Restart the development server after changing the environment file.

Do not commit real API credentials or secret values. This frontend must not store passwords or private keys in `VITE_*` variables because Vite exposes these variables to browser code.

## Build and preview

Create an optimized production build:

```powershell
npm run build
```

Preview the production build locally:

```powershell
npm run preview
```

For deployment, configure `VITE_API_BASE_URL` before running the build or configure the hosting platform to proxy `/api` to the backend. If the frontend and API use different origins, the backend must allow the frontend origin through CORS.

## API contract

The frontend expects API responses in this shape:

```json
{
  "data": []
}
```

### Get poles

```http
GET /api/poles
```

Example pole:

```json
{
  "id": 1,
  "pole_code": "SP-001",
  "name": "Central Avenue Pole",
  "location_description": "Central Avenue",
  "status": "online"
}
```

Pole status values are `online`, `offline`, or `maintenance`.

### Get telemetry

```http
GET /api/poles/{poleId}/telemetry
```

Example telemetry item:

```json
{
  "id": 10,
  "pole_id": 1,
  "recorded_at": "2026-11-24T09:47:31.332Z",
  "temperature_c": 28.5,
  "voltage_v": 220.1,
  "current_a": 1.2,
  "lamp_status": "on"
}
```

### Record telemetry

```http
POST /api/poles/{poleId}/telemetry
Content-Type: application/json
```

Example request:

```json
{
  "temperature_c": 28.5,
  "voltage_v": 220.1,
  "current_a": 1.2,
  "lamp_status": "on"
}
```

The request records the lamp status as telemetry. It does not switch a real street lamp.

## Project structure

```text
src/
  App.tsx                 Main dashboard layout and navigation
  main.tsx                React entry point
  styles.css              Application styles
  features/
    Sensors/              Temperature, voltage, and current cards
    Control/              Lamp-state telemetry controls
    Display/              Pole table and pole selection
    Fault/                Pole health warnings
  shared/
    api/poleApi.ts        HTTP API methods
    hooks/usePoleDashboard.ts
                           Pole and telemetry state management
    types.ts              Shared TypeScript API types
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build |

## Troubleshooting

### API disconnected

Confirm that:

- the backend is running;
- the backend address is correct;
- `/api/poles` is reachable;
- `VITE_API_BASE_URL` is set correctly;
- CORS is configured when frontend and backend use different origins.

After editing `.env.local`, restart Vite.

### No poles are listed

Confirm that the API returns a successful `GET /api/poles` response and that the response uses the documented `{ "data": [...] }` format.

### No sensor readings are displayed

Select a pole and confirm that `GET /api/poles/{poleId}/telemetry` returns an array of telemetry records. Missing or `null` values are shown as unavailable.

### Lamp buttons are disabled

The control panel requires at least one numeric sensor reading before recording lamp status. The buttons also disable when the latest lamp status is already on or off.

### Port 3000 is already in use

Stop the process using port 3000 or update the backend address and Vite proxy configuration.
