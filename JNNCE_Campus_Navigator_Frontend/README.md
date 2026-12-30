# JNNCE Campus Navigator — Frontend

This frontend is integrated with the Flask API at `http://127.0.0.1:5000/api`. It loads facilities, categories, buildings, floors, backend search results and navigation readiness from the backend. It does not insert sample facilities when the API is unavailable.

## Run

1. Start the Flask backend from the project root: `py .\backend\app.py`.
2. Open this folder in VS Code.
3. Open `index.html` with the Live Server extension.
4. Keep the backend terminal running while using the website.

Internet is required for Leaflet, OpenStreetMap tiles and external font assets.

## Data integrity

Only database facilities are shown. A map marker requires a record explicitly marked verified and with valid coordinates. Walking directions remain disabled until `/api/navigation/status` reports verified graph and coordinate data. The supplied CSV files are blank/unverified templates, so the correct current behaviour is to show navigation as unavailable.
