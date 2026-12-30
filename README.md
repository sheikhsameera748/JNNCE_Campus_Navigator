# JNNCE Campus Navigator

A student-built campus directory and navigation application for JNN College of Engineering, Shivamogga. The current implementation uses a Flask API, SQLite database, HTML/CSS/JavaScript frontend, Leaflet and OpenStreetMap.

## Project structure

```text
JNNCE_Campus_Navigator/
  backend/
    app.py
    database.py
    campus.db
    campus_graph.py
    navigation.py
    campus_survey_template.csv
    walking_paths_template.csv
    API_DOCUMENT.md
  JNNCE_Campus_Navigator_Frontend/
    index.html
    style.css
    script.js
```

## Requirements

- Python 3.10 or newer
- pip
- A modern web browser
- Internet access for Leaflet, OpenStreetMap tiles and the externally hosted font assets

## Run on Windows

Open PowerShell in the project root (the folder containing `backend` and `JNNCE_Campus_Navigator_Frontend`):

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r .\backend\requirements.txt
py .\backend\app.py
```

Keep the backend terminal open. In a second PowerShell window, from the same project root, run the frontend with VS Code Live Server by opening `JNNCE_Campus_Navigator_Frontend/index.html` and choosing **Open with Live Server**. The frontend API base is `http://127.0.0.1:5000/api`.

## Current verified campus records

The database currently contains one building, three floors and five confirmed facility records:

- Ground Floor: ECE Department; Waiting Room
- First Floor: ETE Department; Principal's Chamber
- Second Floor: ISE Department

The handover also records ISE Laboratories on the Second Floor, but that name is not currently a separate database facility record. It has not been added because the project instructions say not to invent or duplicate facility data.

## Navigation data integrity

Navigation is intentionally unavailable until the team adds genuine surveyed coordinates and pedestrian paths to the two CSV files and marks those rows as verified. Blank/unverified template rows are not used. No straight-line route or sample campus coordinate is substituted. See `backend/API_DOCUMENT.md`.

## Test

```powershell
py -m py_compile .\backend\app.py .\backend\database.py .\backend\navigation.py .\backend\campus_graph.py
```

Then visit `http://127.0.0.1:5000/` and `http://127.0.0.1:5000/api/navigation/status`.
