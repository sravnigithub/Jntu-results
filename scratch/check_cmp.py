import sqlite3

def check_db():
    conn = sqlite3.connect('backend/Results.db')
    cursor = conn.cursor()
    
    print("Checking for CMP grades in 'marks' table:")
    cursor.execute("SELECT grade, grade_points, count(*) FROM marks WHERE grade = 'CMP' GROUP BY grade, grade_points")
    rows = cursor.fetchall()
    for row in rows:
        print(row)
        
    print("\nChecking for CMP grades in 'exam_history' table:")
    cursor.execute("SELECT grade, grade_points, count(*) FROM exam_history WHERE grade = 'CMP' GROUP BY grade, grade_points")
    rows = cursor.fetchall()
    for row in rows:
        print(row)

    print("\nSample records for CMP in 'exam_history':")
    cursor.execute("SELECT hall_ticket, semester, subject_name, grade, grade_points FROM exam_history WHERE grade = 'CMP' LIMIT 5")
    rows = cursor.fetchall()
    for row in rows:
        print(row)
        
    conn.close()

if __name__ == "__main__":
    check_db()
