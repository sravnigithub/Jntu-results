import sqlite3

def check_marks():
    conn = sqlite3.connect('backend/Results.db')
    cursor = conn.cursor()
    cursor.execute("SELECT subject_type, COUNT(*) FROM marks GROUP BY subject_type")
    counts = cursor.fetchall()
    print("Marks counts by subject_type:")
    for row in counts:
        print(row)
    
    cursor.execute("SELECT * FROM marks WHERE subject_type != 'REGULAR' LIMIT 5")
    rows = cursor.fetchall()
    print("\nSome Honors/Minors marks:")
    for row in rows:
        print(row)
    
    conn.close()

if __name__ == "__main__":
    check_marks()
