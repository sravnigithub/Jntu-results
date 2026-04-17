from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import sqlite3
import pandas as pd
import os
from contextlib import contextmanager

app = FastAPI(title="JNTU Results API")

# Update CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(__file__), 'Results.db')

@contextmanager
def get_db():
    conn = sqlite3.connect(f'file:{DB_PATH}?mode=ro', uri=True, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def execute_query(query, params=()):
    try:
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute(query, params)
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
    except Exception as e:
        print(f"Database error during query: {e}")
        return []

@app.get("/api/students")
def get_students():
    columns = "hall_ticket, full_name, branch, student_type, degree_type, status, blood_group, dob, phone, address"
    query = f"SELECT {columns} FROM students WHERE status = 'ACTIVE'"
    return execute_query(query)

@app.get("/api/cgpa")
def get_cgpa():
    query = """
    SELECT s.hall_ticket, s.full_name, s.branch, s.student_type, s.degree_type, 
           c.regular_cgpa, c.regular_percentage, c.regular_credits_secured, 
           c.regular_credits_registered, c.total_weighted_points, c.total_max_points,
           c.degree_class, c.regular_degree_status, 
           c.honors_cgpa, c.minors_cgpa, c.honors_degree_status, c.minors_degree_status, 
           c.honors_credits_registered, c.honors_credits_secured, 
           c.minors_credits_registered, c.minors_credits_secured 
    FROM students s JOIN overall_cgpa c ON s.hall_ticket = c.hall_ticket 
    WHERE s.status = 'ACTIVE' ORDER BY c.regular_cgpa DESC
    """
    return execute_query(query)

@app.get("/api/semesters")
def get_semesters():
    query = """
    SELECT sr.*, s.full_name, s.branch, s.student_type 
    FROM semester_results sr JOIN students s ON sr.hall_ticket = s.hall_ticket 
    WHERE s.status = 'ACTIVE' AND sr.semester IS NOT NULL AND sr.semester != ''
    ORDER BY sr.semester, sr.sgpa DESC
    """
    return execute_query(query)

@app.get("/api/marks")
def get_marks():
    query = """
    SELECT m.*, sr.hall_ticket, sr.semester, s.full_name 
    FROM marks m JOIN semester_results sr ON m.result_id = sr.id 
    JOIN students s ON sr.hall_ticket = s.hall_ticket 
    WHERE s.status = 'ACTIVE' AND m.grade != 'CMP'
    """
    return execute_query(query)

@app.get("/api/exam-history")
def get_exam_history():
    query = """
    SELECT eh.*, s.student_type as cohort_type 
    FROM exam_history eh JOIN students s ON eh.hall_ticket = s.hall_ticket 
    WHERE s.status = 'ACTIVE'
    """
    return execute_query(query)

@app.get("/api/students/{hall_ticket}")
def get_student_detail(hall_ticket: str):
    columns = "hall_ticket, full_name, branch, student_type, degree_type, status, blood_group, dob, phone, address"
    student = execute_query(f"SELECT {columns} FROM students WHERE hall_ticket = ?", (hall_ticket,))
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
        
    cgpa = execute_query("SELECT * FROM overall_cgpa WHERE hall_ticket = ?", (hall_ticket,))
    semesters = execute_query("SELECT * FROM semester_results WHERE hall_ticket = ? ORDER BY semester", (hall_ticket,))
    history = execute_query("SELECT semester, exam_type, subject_name, grade, grade_points, subject_type, subject_code FROM exam_history WHERE hall_ticket = ? ORDER BY id", (hall_ticket,))
    
    return {
        "student": student[0],
        "cgpa": cgpa[0] if cgpa else None,
        "semesters": semesters,
        "history": history
    }

@app.get("/api/students/{hall_ticket}/marks/{semester}")
def get_student_marks(hall_ticket: str, semester: str):
    query = """
    SELECT m.subject_code, m.subject_name, m.credits, m.grade, m.grade_points, m.subject_type 
    FROM marks m JOIN semester_results sr ON m.result_id = sr.id 
    WHERE sr.hall_ticket = ? AND sr.semester = ? AND m.grade != 'CMP'
    ORDER BY m.subject_type, m.subject_code
    """
    return execute_query(query, (hall_ticket, semester))

from fastapi.responses import Response

@app.get("/api/students/{hall_ticket}/photo")
def get_student_photo(hall_ticket: str):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT photo FROM students WHERE hall_ticket = ?", (hall_ticket,))
        result = cursor.fetchone()
        if result and result[0]:
            return Response(content=result[0], media_type="image/jpeg")
        raise HTTPException(status_code=404, detail="Photo not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
