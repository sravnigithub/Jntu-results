import sqlite3
import os

db_path = 'backend/Results.db'
if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

queries = [
    "SELECT DISTINCT subject_name FROM exam_history WHERE subject_name LIKE '%Environmental%';",
    "SELECT DISTINCT subject_name FROM exam_history WHERE subject_name LIKE '%Constitution%';",
    "SELECT DISTINCT subject_name FROM exam_history WHERE subject_name LIKE '%Ethics%';",
    "SELECT DISTINCT subject_name FROM exam_history WHERE subject_name LIKE '%Intellectual%';"
]

for q in queries:
    print(f"Results for query: {q}")
    cursor.execute(q)
    rows = cursor.fetchall()
    for r in rows:
        print(f"  - {r[0]}")

conn.close()
