# Smart Pole Dashboard

A React + TypeScript dashboard for monitoring a smart-pole network. The interface is organized into four feature modules: Sensors, Control, Display, and Faults.

## Simple explanation

Think of this project as a control-room screen for smart street poles. It shows information that comes from the backend, such as a pole's online status and its latest sensor readings.

When you open the page, the app asks the backend for the list of poles. When you select a pole, it asks for that pole's latest telemetry. Telemetry means measurements and status information sent by a pole.

The code is split into folders so each part has a clear job:

- **Sensors** shows the pole's temperature, voltage, and current.
- **Control** shows the lamp status. With the current backend API, it can record a status as telemetry, but it cannot switch the real lamp on or off.
- **Display** shows the poles and lets you choose which one to view.
- **Fault** shows warnings based on a pole's reported status or missing telemetry.
- **Shared API code** sends requests to the backend. The feature screens use this code instead of making network requests themselves.

In short: the feature folders decide what to show, and the shared API code gets the information from the backend. If the backend is not running or its address is wrong, the dashboard cannot show live pole data.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A running Smart Pole API for live data

## Run locally

```bash
npm install
npm run dev
```

By default, Vite proxies `/api` requests to `http://127.0.0.1:3000`. Start the backend on that address, or set `VITE_API_BASE_URL` in a local `.env.local` file to use a different API origin:

```env
VITE_API_BASE_URL=https://your-api.example.com
```

Restart the Vite server after changing environment variables. Do not commit real environment files.

## Build

```bash
npm run build
npm run preview
```

The production frontend needs a reachable backend URL. Configure `VITE_API_BASE_URL` in the deployment environment before building, or configure the hosting platform to proxy `/api` requests to the backend. The backend must allow the deployed frontend origin through CORS when the frontend and API use different origins.

## API expectations

The frontend calls:

- `GET /api/poles`
- `GET /api/poles/{poleId}/telemetry`
- `POST /api/poles/{poleId}/telemetry`

The API contract provided for this project documents telemetry creation, but the GET routes should be confirmed against the backend's `/docs`.

Telemetry submissions use numeric measurement values (for example, `voltage_v: 220.1`) and `lamp_status: "on"` or `"off"`. The Control module records lamp status as telemetry; it does not send a hardware command. Actual lamp switching requires a control endpoint from the backend.

## Project structure

```text
src/
  features/
    Sensors/   # Temperature, voltage, and current readings
    Control/   # Lamp status telemetry
    Display/   # Pole list and selection
    Fault/     # Alerts derived from pole status and telemetry availability
  shared/
    api/       # HTTP requests
    hooks/     # Dashboard data and state
    types.ts   # API data types
```
