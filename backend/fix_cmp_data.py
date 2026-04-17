import sqlite3
from scrape import recalculate_semester_sgpa, calculate_overall_cgpa, DB_NAME

def fix_cmp_records():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    print("Fixing CMP records in 'marks' table...")
    cursor.execute("UPDATE marks SET credits = 0.0, grade_points = 0 WHERE grade = 'CMP'")
    print(f"Updated {cursor.rowcount} records in 'marks'.")
    
    print("Fixing CMP records in 'exam_history' table...")
    cursor.execute("UPDATE exam_history SET credits = 0.0, grade_points = 0 WHERE grade = 'CMP'")
    print(f"Updated {cursor.rowcount} records in 'exam_history'.")
    
    conn.commit()
    
    print("Fetching all student-semester pairs to recalculate SGPAs...")
    cursor.execute("SELECT DISTINCT hall_ticket, semester FROM semester_results")
    pairs = cursor.fetchall()
    conn.close()
    
    for ht, sem in pairs:
        recalculate_semester_sgpa(ht, sem)
    
    print("Recalculating overall CGPAs...")
    calculate_overall_cgpa()
    
    print("Database cleanup complete.")

if __name__ == "__main__":
    fix_cmp_records()
