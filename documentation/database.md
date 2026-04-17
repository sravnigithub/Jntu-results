# Database Documentation - JNTU Results

The project uses [SQLite3](https://www.sqlite.org/) for data storage. The database (`Results.db`) is highly structured and normalized to handle complex academic scenarios such as supplementary attempts, honors/minors tracks, and lateral entry students.

## Schema Overview

The database consists of 5 main tables with established foreign key relationships.

### 1. `students`
Stores core identity and personal information.
- **`hall_ticket`** (TEXT, PK): Unique university identifier (e.g., `21VV1A1201`).
- **`full_name`** (TEXT): Student's name.
- **`branch`** (TEXT): Academic department (e.g., `Information Technology`).
- **`student_type`** (TEXT): `REGULAR` or `LATERAL`.
- **`degree_type`** (TEXT): `REGULAR`, `HONORS`, or `MINORS`.
- **`status`** (TEXT): `ACTIVE` or `DETAINED`.
- **`photo`** (BLOB): Binary data of the student's profile picture.
- **Personal Info**: `blood_group`, `dob`, `phone`, `address`.

### 2. `semester_results`
Stores aggregated performance metrics per semester.
- **`id`** (INTEGER, PK): Auto-incrementing identifier.
- **`hall_ticket`** (TEXT): Refers to `students`.
- **`semester`** (TEXT): Semester code (e.g., `I-I`, `II-II`).
- **`sgpa`** (REAL): Semester Grade Point Average.
- **`credits`** (REAL): Total credits registered in the semester.
- **`status`** (TEXT): `PASSED` or `FAILED`.
- **Track SGPAs**: `honors_sgpa`, `minors_sgpa`.

### 3. `marks`
Detailed subject-wise results.
- **`id`** (INTEGER, PK): Auto-incrementing identifier.
- **`result_id`** (INTEGER): Refers to `semester_results`.
- **`subject_code`** (TEXT): University subject identifier.
- **`subject_name`** (TEXT): Descriptive subject name.
- **`credits`** (REAL): Credits assigned to the subject.
- **`grade`** (TEXT): Letter grade (e.g., `O`, `A+`, `F`).
- **`grade_points`** (INTEGER): Numeric value of the grade.
- **`subject_type`** (TEXT): `REGULAR`, `HONORS`, or `MINORS`.

### 4. `exam_history`
A comprehensive log of every attempt. This table is crucial for tracking how backlogs are cleared over time.
- **`hall_ticket`** (TEXT): Refers to `students`.
- **`semester`**, **`exam_type`** (`REGULAR` or `SUPPLY`), **`subject_name`**, **`grade`**, **`grade_points`**, **`credits`**, **`subject_type`**.

### 5. `overall_cgpa`
Calculated final standing based on JNTU R20 regulations.
- **`hall_ticket`** (TEXT, PK): Refers to `students`.
- **`regular_cgpa`**, **`regular_percentage`**: Standard degree metrics.
- **`regular_credits_secured`**: Used to determine if the degree is `AWARDED`.
- **`degree_class`**: `FIRST CLASS WITH DISTINCTION`, `FIRST CLASS`, etc.
- **Track Status**: Credits and CGPA for Honors/Minors components.

## Data Integrity

- **Foreign Keys**: Enabled (`PRAGMA foreign_keys = ON`) via the scraping script to ensure cascading deletes and data consistency across `students`, `semester_results`, and `marks`.
- **Unique Constraints**:
  - `semester_results`: Unique combination of `hall_ticket` and `semester`.
  - `marks`: Unique combination of `result_id` and `subject_code`.

## Querying Patterns

### Fetching a Student's Complete Profile
```sql
SELECT s.*, c.regular_cgpa, c.degree_class 
FROM students s 
JOIN overall_cgpa c ON s.hall_ticket = c.hall_ticket 
WHERE s.hall_ticket = '21VV1A1201';
```

### Identifying Active Backlogs
```sql
SELECT subject_name, semester FROM marks 
WHERE result_id IN (SELECT id FROM semester_results WHERE hall_ticket = 'X')
AND grade_points = 0;
```
