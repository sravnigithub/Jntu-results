# Scraping Documentation - JNTU Results Pipeline

The data pipeline for JNTU-Results is a sophisticated automation system that navigates university result portals, handles dynamic web content, and processes raw academic data into a structured schema.

## Core Methodology

The scraping process is implemented in `backend/scrape.py` using a combination of modern automation and parsing libraries.

### Technologies
- **[Playwright](https://playwright.dev/)**: Used for browser automation to interact with the university's result portal, which requires JS execution and form submissions.
- **[BeautifulSoup](https://www.crummy.com/software/BeautifulSoup/)**: Used for rapid parsing of the HTML table structures returned by the portal.
- **[Pandas](https://pandas.pydata.org/)**: Essential for temporary data framing and bulk insertion preparation.

## Scraping Workflow

1. **Initialization**: The script defines a set of URL constants (`REGULAR_URLS`, `SUPPLY_URLS`, `MINORS_URLS`, `HONORS_URLS`) that point to specific semester result pages.
2. **Hall Ticket Iteration**: The script iterates through a pre-defined range of Hall Tickets (e.g., `21VV1A1201` to `21VV1A1265`).
3. **Form Interaction**:
   - Playwright launches a headless Chromium instance.
   - It navigates to the result URL and injects the Hall Ticket into the input field.
   - It clicks the "Get Result" button and waits for the asynchronous response (typically `helper.php`).
4. **HTML Parsing**:
   - The returned HTML is parsed by BeautifulSoup.
   - Student profile data (Name, Branch) and subject-wise marks are extracted from `div.table` structures.
5. **Database Storage**: Data is inserted into the `students`, `semester_results`, and `marks` tables using `INSERT OR IGNORE` and `ON CONFLICT` clauses to handle updates gracefully.

## Academic Logic (R20 Compliance)

The system doesn't just store raw data; it applies JNTU R20 regulation logic during ingestion.

### 1. Track Separation
The scraper identifies if a subject belongs to the **Regular**, **Honors**, or **Minors** track. This is critical for accurate GPA calculation, as JNTU calculates these separately.

### 2. Supplementary Resolution
When a supplementary (SUPPLY) result is fetched, the system:
- Compares the new grade point (GP) with the existing GP in the `marks` table.
- Updates the record only if the new GP is higher (indicating the backlog was cleared or performance improved).
- Triggers a recalculation of the affected semester's SGPA.

### 3. SGPA Recalculation
SGPA is calculated using the formula:
`SGPA = Σ(Credits * GradePoints) / Σ(Credits)`
The system ignores subjects with a `grade_points` of 0 (failures) for the numerator but includes their credits in the denominator if applicable to the regulation.

## Data Normalization
- **Missing Values**: Replaces dashes (`-`) or empty strings with `?` or `NA` to maintain data uniformity.
- **Detained Students**: Automatically identifies students who have no records across all semesters and marks them as `DETAINED`.
- **Lateral Entry Gaps**: Fills missing first-year (I-I, I-II) records for lateral entry students to ensure consistent cohort comparisons.

## Usage & Configuration

### Updating Result Links
In `scrape.py`, update the URL dictionaries with the latest results from the university:
```python
REGULAR_URLS = {
    "IV-I": "https://results.jntugvcev.edu.in/result/...",
    # ...
}
```

### Running the Scraper
```bash
python backend/scrape.py
```
*Note: Ensure you have run `playwright install chromium` before first use.*
