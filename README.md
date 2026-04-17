# JNTU Results Dashboard

A full-stack project designed to scrape student results from the JNTU web portal, extract personal data from administrative PDFs, and visualize academic performance via an interactive modern dashboard.

## 📖 Project Documentation

For detailed technical information, please refer to the [Technical Documentation Suite](documentation/README.md).

- **[Frontend Architecture](documentation/frontend.md)**: React 18, Vite, Tailwind CSS, Plotly.
- **[Backend Architecture](documentation/backend.md)**: FastAPI REST API, Python.
- **[Database Schema](documentation/database.md)**: SQLite tables and relations.
- **[Scraping Pipeline](documentation/scraping.md)**: Playwright automation and R20 logic.

## 🚀 Overview

This system automates the processing of JNTU (R20 Regulation) results. It handles complex academic scenarios:
- **Automatic Track Separation**: Distinguishes between Regular, Honors, and Minors results.
- **Supplementary Resolution**: Automatically updates records when backlogs are cleared.
- **Personal Data Extraction**: Parses administrative PDFs for photos and contact details.
- **Batch Analytics**: Calculates SGPA, CGPA, failure rates, and batch rankings.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons, Plotly.
- **Backend**: FastAPI, Uvicorn, Python 3.8+.
- **Scraping**: Playwright, BeautifulSoup4.
- **Database**: SQLite3.
- **Analytics**: Pandas, NumPy.

## 📁 Project Structure

```text
.
├── frontend/             # React + Vite application
├── backend/              # FastAPI server + Processing scripts
│   ├── main.py           # API entry point
│   ├── scrape.py         # Web scraping pipeline
│   ├── recalc.py         # CGPA recalculation utility
│   └── extract.py        # PDF data extraction
├── documentation/        # Detailed technical docs
├── Results.db            # SQLite database
└── docker-compose.yml    # Full-stack orchestration
```

## ⚡ Quick Start

### 1. Build the Dataset
Ensure you have the student data ready by running the scraper:
```bash
python backend/scrape.py
```

### 2. Launch with Docker
The easiest way to run the full stack (Frontend + Backend) is using Docker Compose:
```bash
docker-compose up --build
```

### 3. Local Development
**Backend**:
```bash
cd backend
pip install -r requirements.txt
python main.py
```

**Frontend**:
```bash
cd frontend
npm install
npm run dev
```

## ⚖️ Disclaimer

This tool is for educational and analytical purposes only. Ensure you have the necessary permissions to scrape and store student data. Statistical metrics such as "Subject Difficulty" are derivations and not official university ratings.

---
![Lines of Code](Lines%20of%20Code.png)
