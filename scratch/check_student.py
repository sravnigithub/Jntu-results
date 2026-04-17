import sqlite3

def check_student(ht):
    conn = sqlite3.connect('backend/Results.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print(f"--- Data for student {ht} ---")
    
    print("\nSemester Results:")
    cursor.execute("SELECT * FROM semester_results WHERE hall_ticket = ?", (ht,))
    rows = cursor.fetchall()
    for row in rows:
        print(dict(row))
        
    print("\nMarks detail:")
    cursor.execute("""
        SELECT sr.semester, m.subject_name, m.credits, m.grade, m.grade_points, m.subject_type 
        FROM marks m 
        JOIN semester_results sr ON m.result_id = sr.id 
        WHERE sr.hall_ticket = ?
    """, (ht,))
    rows = cursor.fetchall()
    for row in rows:
        print(dict(row))

    print("\nExam History:")
    cursor.execute("SELECT * FROM exam_history WHERE hall_ticket = ?", (ht,))
    rows = cursor.fetchall()
    for row in rows:
        print(dict(row))
        
    conn.close()

if __name__ == "__main__":
    check_student('21VV1A1201')
