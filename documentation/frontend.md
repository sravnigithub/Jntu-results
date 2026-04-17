# Frontend Documentation - JNTU Results Dashboard

The JNTU Results Dashboard frontend is a modern, responsive web application built to visualize student academic performance data. It features a sleek "Glassmorphism" design and interactive components.

## Technology Stack

- **Framework**: [React 18](https://reactjs.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Plotly.js](https://plotly.com/javascript/) (via Plotly React components)
- **Routing**: [React Router DOM v6](https://reactrouter.com/)

## Project Structure

```text
frontend/
├── src/
│   ├── components/       # UI Components (Dashboard, Individual)
│   ├── App.jsx           # Main application shell and routing
│   ├── main.jsx          # Entry point
│   ├── index.css         # Global styles and Tailwind directives
│   └── config.js         # API configuration and constants
├── public/               # Static assets
└── tailwind.config.js    # Styling configuration
```

## Key Views

### 1. Dashboard (`/dashboard`)
The primary view for batch-level analytics. It includes:
- **Major Metrics**: Total students, Honors/Minors enrollment, highest and average CGPA.
- **Visualizations**: 
  - Degree Class Distribution (Pie Chart).
  - Overall Grade Distribution (Pie Chart).
  - CGPA Frequency (Histogram).
  - Semester Toppers (Bar Chart).
- **Sub-tabs**:
  - **Overview**: High-level batch stats.
  - **Toppers**: Detailed list of batch and semester toppers.
  - **Semesters**: Deep dive into specific semester performance.
  - **Subjects**: Failure rate and difficulty analysis per subject.
  - **Cohorts**: Comparison between Regular and Lateral entry students.

### 2. Individual Search (`/individual`)
A dedicated page for searching and analyzing individual student performance.
- **Search**: Interactive dropdown to select students by the last two digits of their Hall Ticket.
- **Student Profile**: Displays name, branch, type, status, and personal details (DOB, Phone, etc.).
- **Photo**: Displays the student's photo fetched from the backend.
- **Academic Summary**: CGPA, rank, percentile, and credit status.
- **Performance Trend**: Interactive line chart showing SGPA across semesters.
- **Backlog Tracking**: Clearly identifies active vs. cleared backlogs with color-coded status.

## UI Design Concepts

### Glassmorphism
The application uses a glassmorphism aesthetic, characterized by:
- `glass-nav`: Transparent navigation bars with blur effects.
- `surface/50`: Semi-transparent background cards.
- Subtle borders and gradients to create depth.

### Responsive Design
The UI is fully responsive, utilizing:
- Tailwind's grid and flexbox utilities.
- Mobile-specific components (e.g., table cards instead of horizontal tables on small screens).
- Horizontal scroll containers for data-heavy sections on mobile.

## Development & Build

### Running Locally
```bash
cd frontend
npm install
npm run dev
```

### Production Build
```bash
npm run build
```
The build artifacts will be generated in the `dist/` directory, ready to be served via Nginx or any static file server.
