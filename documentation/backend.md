# Backend Documentation - JNTU Results API

The backend for the JNTU Results Dashboard is a high-performance REST API built with FastAPI. It serves as the bridge between the SQLite database and the React frontend.

## Technology Stack

- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Server**: [Uvicorn](https://www.uvicorn.org/)
- **Database**: [SQLite3](https://www.sqlite.org/index.html)
- **Data Handling**: [Pandas](https://pandas.pydata.org/) (used in maintenance scripts)
- **Language**: Python 3.8+

## API Architecture

The backend is designed for efficiency, using connection pooling (via context managers) and read-only database connections for safety in multi-threaded environments.

### Core Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/students` | `GET` | Returns a list of all active students with personal details. |
| `/api/cgpa` | `GET` | Returns cumulative academic performance for all students. |
| `/api/semesters` | `GET` | Returns SGPA and status for all semesters and students. |
| `/api/marks` | `GET` | Returns a full dump of subject-wise marks. |
| `/api/exam-history` | `GET` | Returns a chronological log of all exam attempts. |
| `/api/students/{ht}` | `GET` | Returns comprehensive data (profile, cgpa, history) for a specific student. |
| `/api/students/{ht}/marks/{sem}` | `GET` | Returns detailed marks for a specific student and semester. |
| `/api/students/{ht}/photo` | `GET` | Streams the student's photo from the internal BLOB storage. |

## Maintenance Scripts

In addition to the main API (`main.py`), the backend includes several utility scripts for data management:

- **`scrape.py`**: The primary data ingestion script. It initializes the database and scrapes results from the university portal.
- **`recalc.py`**: A standalone script to recalculate overall CGPA, Degree Class, and Credit status. Useful after merging new supplementary results.
- **`extract.py`**: Handles parsing of administrative PDFs to extract student personal information and profile pictures.
- **`fix_cmp_data.py`**: A utility script to handle edge cases in "Completed" (CMP) grade data.

## Deployment

The backend is containerized for consistent deployment across environments.

### Docker Configuration
The `backend/Dockerfile` uses a Python base image, installs dependencies via `pip`, and exposes port `8000`.

To run the container manually:
```bash
cd backend
docker build -t jntu-backend .
docker run -p 8000:8000 jntu-backend
```

### Local Development
```bash
cd backend
pip install -r requirements.txt
python main.py
```
The API will be available at `http://localhost:8000`. Documentation (Swagger UI) is automatically available at `http://localhost:8000/docs`.
