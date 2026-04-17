import sqlite3
import os

def check():
    db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'backend', 'Results.db')
    print(f"Checking DB at: {db_path}")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM overall_cgpa")
    count = cursor.fetchone()[0]
    print(f"Total overall_cgpa records: {count}")
    
    cursor.execute("SELECT COUNT(*) FROM overall_cgpa WHERE regular_cgpa > 0")
    reg_count = cursor.fetchone()[0]
    print(f"Records with regular_cgpa > 0: {reg_count}")
    
    cursor.execute("SELECT COUNT(*) FROM overall_cgpa WHERE honors_cgpa > 0")
    hon_count = cursor.fetchone()[0]
    print(f"Records with honors_cgpa > 0: {hon_count}")
    
    cursor.execute("SELECT COUNT(*) FROM overall_cgpa WHERE minors_cgpa > 0")
    min_count = cursor.fetchone()[0]
    print(f"Records with minors_cgpa > 0: {min_count}")
    
    cursor.execute("SELECT regular_cgpa FROM overall_cgpa ORDER BY regular_cgpa DESC LIMIT 1")
    highest = cursor.fetchone()[0]
    print(f"Highest CGPA: {highest}")
    
    cursor.execute("SELECT AVG(regular_cgpa) FROM overall_cgpa")
    avg = cursor.fetchone()[0]
    print(f"Average CGPA: {avg:.2f}")

    conn.close()

if __name__ == "__main__":
    check()
