# JNNCE Campus Navigator — API Documentation

Base URL during local development: `http://127.0.0.1:5000`

All responses are JSON. The backend uses Flask, SQLite and Flask-CORS.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend health message |
| GET | `/api/facilities` | All facilities with building/floor fields |
| GET | `/api/facilities/{id}` | One facility; 404 if missing |
| GET | `/api/search?q={term}` | Search facility name, category and room number |
| GET | `/api/categories` | Distinct database categories |
| GET | `/api/locations` | Facility records |
| GET | `/api/buildings` | Buildings |
| GET | `/api/buildings/{id}/floors` | Floors in a building |
| GET | `/api/floors/{id}/facilities` | Facilities on a floor, including building/floor labels |
| GET | `/api/navigation/status` | Verified navigation readiness |
| POST | `/api/route` | Request a verified walking route |
| GET | `/api/route/{start}/{end}` | Legacy name-based route endpoint |

## Route request

`POST /api/route` accepts JSON: `{"start_id": 1, "destination_id": 2}`.

A successful response includes `start`, `destination`, `distance_meters`, `coordinates` (each point is `[latitude, longitude]`), `estimated_walking_time_minutes`, `directions` and `verified: true`.

The endpoint returns HTTP 503 while verified campus walking-path and coordinate data is unavailable. Missing IDs or identical start/destination values return HTTP 400; unknown facility IDs return HTTP 404. It never substitutes straight-line distance.

## Navigation data files

`campus_survey_template.csv` requires a facility name, valid latitude/longitude and `verified` set to `yes`/`true`/`1`/`verified`. `walking_paths_template.csv` requires start/end names, a positive distance in metres, and `path_verified` set to an accepted true value. Set `bidirectional` to a true value only when the surveyed path is walkable in both directions. Every graph node must have verified coordinates. Do not mark a row verified until the team has surveyed and confirmed it.

## Current navigation status

The supplied CSV files contain only blank/unverified templates. Expected status is `ready_for_navigation: false`, with zero graph locations and zero coordinate locations. This is intentional and prevents fabricated campus directions.

## Error handling

- 400: missing route IDs or identical route endpoints; database constraint errors
- 404: facility/building/floor not found or requested route location unavailable
- 503: navigation data not yet verified
- 500: database operation failed
