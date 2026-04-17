# JNTU Results Documentation

Welcome to the technical documentation for the JNTU Results Dashboard project. This project is a comprehensive solution for scraping, storing, and visualizing university academic data.

## Documentation Modules

Explore the separate documentation files for detailed information on each component:

### 🎨 [Frontend](frontend.md)
Detailed information on the React 18 dashboard, Vite build system, Tailwind CSS styling, and interactive chart implementations.

### ⚙️ [Backend](backend.md)
Architecture details for the FastAPI REST server, API endpoint specifications, and containerization strategy.

### 🗄️ [Database](database.md)
Schema definitions for the SQLite database, table relationships, and standard querying patterns for academic data.

### 🕷️ [Scraping & Data Pipeline](scraping.md)
In-depth look at the Playwright automation system, R20 compliance logic, supplementary result resolution, and data normalization.

---

## Getting Started

To get the entire project up and running locally, follow these high-level steps:

1. **Prerequisites**: Ensure you have Python 3.8+, Node.js 18+, and Docker installed.
2. **Setup Data**: Run the scraping pipeline to build the local `Results.db`.
   ```bash
   python backend/scrape.py
   ```
3. **Start Backend**: Launch the FastAPI server.
   ```bash
   cd backend && python main.py
   ```
4. **Start Frontend**: Launch the Vite development server.
   ```bash
   cd frontend && npm install && npm run dev
   ```

For detailed setup instructions, refer to the [Root README](../README.md).
