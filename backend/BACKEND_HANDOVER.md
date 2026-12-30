# JNNCE Campus Navigator — Backend Handover

## 1. Backend Technology
- Python
- Flask
- SQLite
- Flask-CORS
- Dijkstra's shortest-path algorithm

## 2. Project Structure

```text
backend/
├── app.py
├── database.py
├── navigation.py
├── campus_graph.py
├── campus.db
├── campus_survey_template.csv
├── walking_paths_template.csv
├── API_DOCUMENT.md
└── BACKEND_HANDOVER.md
```

## 3. Starting the Backend

Open PowerShell in the project root:

```powershell
cd D:\JNNCE_Campus_Navigator
python .\backend\app.py
```

Backend URL:

`http://127.0.0.1:5000`

## 4. Available APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API health |
| GET | `/api/facilities` | All facilities |
| GET | `/api/facilities/1` | Facility details |
| GET | `/api/search?q=ISE` | Search |
| GET | `/api/categories` | Categories |
| GET | `/api/locations` | Locations |
| GET | `/api/buildings` | Buildings |
| GET | `/api/buildings/1/floors` | Building floors |
| GET | `/api/floors/1/facilities` | Floor facilities |
| POST | `/api/route` | Find route |
| GET | `/api/navigation/status` | Navigation readiness |

## 5. Confirmed Floor Assignments

- Ground Floor: ECE Department, Waiting Room
- First Floor: ETE Department, Principal's Chamber
- Second Floor: ISE Department, ISE Laboratories

## 6. Route Request Format

POST `/api/route`

```json
{
  "start_id": 1,
  "destination_id": 2
}
```

The backend currently requires verified walking-path and coordinate data before it can provide a usable route.

## 7. Navigation Data

Two CSV files are used:

- `campus_survey_template.csv`
- `walking_paths_template.csv`

Only verified records are loaded.

Current graph locations: 0
Current coordinate locations: 0
Navigation ready: false

These values must change only after the team supplies and verifies actual campus survey data.

## 8. Integration Notes

- Frontend should fetch facilities from `/api/facilities`.
- Search should use `/api/search?q=...`.
- Floor selection should use the floor APIs.
- Check `/api/navigation/status` before enabling navigation.
- Display an appropriate message when verified routes are unavailable.

## 9. Pending Work

1. Collect actual campus coordinates.
2. Survey pedestrian paths and distances.
3. Enter verified information into CSV files.
4. Test Dijkstra using real campus locations.
5. Complete frontend integration.
6. Perform final end-to-end testing.

## 10. Updated integration notes

- Frontend now loads database facilities and buildings from the Flask API.
- Backend search is used for search text; building and floor controls use the corresponding API endpoints.
- The frontend checks `/api/navigation/status` before enabling the route button.
- The facilities table has an explicit `verified` flag (default false). A map marker is displayed only for verified facilities with valid coordinates.
- The current CSV templates remain unverified; route functionality is therefore correctly disabled.
- See the root `README.md`, `API_DOCUMENT.md` and `TESTING_REPORT.md` for setup and validation details.
