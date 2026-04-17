import sqlite3
import os
from decimal import Decimal, ROUND_HALF_UP
import logging

DB_NAME = os.path.join(os.path.dirname(__file__), 'Results.db')
# Set up logging for better visibility when running manually
logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s] %(message)s')
logger = logging.getLogger("Recalc")

def calculate_overall_cgpa():
    logger.info("Starting Overall CGPA Calculation (Full Re-sync)...")
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT hall_ticket, student_type FROM students WHERE status='ACTIVE'")
    students = cursor.fetchall()
    
    for student in students:
        hall_ticket = student['hall_ticket']
        s_type = student['student_type']
        
        cursor.execute("""
            SELECT m.credits, m.grade_points, m.subject_type, m.grade
            FROM marks m 
            JOIN semester_results sr ON m.result_id = sr.id 
            WHERE sr.hall_ticket = ?
        """, (hall_ticket,))
        marks = cursor.fetchall()
        
        if not marks:
            continue
            
        reg_credits_registered, reg_credits_secured, reg_weighted_points = 0.0, 0.0, 0.0
        hon_credits_registered, hon_credits_secured, hon_weighted_points = 0.0, 0.0, 0.0
        min_credits_registered, min_credits_secured, min_weighted_points = 0.0, 0.0, 0.0
        
        for m in marks:
            try:
                c = float(m['credits']) if m['credits'] else 0.0
                gp = int(m['grade_points']) if m['grade_points'] else 0
                grade = str(m['grade']).upper()
                sType = m['subject_type']
                is_passed = (gp > 0 or grade == 'CMP')
                
                if sType == "REGULAR":
                    if c > 0:
                        reg_credits_registered += c
                        reg_weighted_points += (c * gp)
                    if is_passed:
                        reg_credits_secured += c
                elif sType == "HONORS":
                    if c > 0:
                        hon_credits_registered += c
                        hon_weighted_points += (c * gp)
                    if is_passed:
                        hon_credits_secured += c
                elif sType == "MINORS":
                    if c > 0:
                        min_credits_registered += c
                        min_weighted_points += (c * gp)
                    if is_passed:
                        min_credits_secured += c
            except Exception as e:
                logger.error(f"Error processing mark for {hall_ticket}: {e}")
                continue
                
        # Regular Class/Status Logic
        final_cgpa = 0.0
        percentage_jntu = 0.0
        reg_status = "NOT AWARDED"
        if reg_credits_registered > 0:
            raw_cgpa = reg_weighted_points / reg_credits_registered
            final_cgpa = float(Decimal(str(raw_cgpa)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
            percentage_jntu = (final_cgpa - 0.75) * 10
            percentage_jntu = float(Decimal(str(percentage_jntu)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
            
            threshold = 121 if s_type == "LATERAL" else 160
            if reg_credits_secured >= threshold:
                reg_status = "AWARDED"
        
        degree_class = "NOT APPLICABLE"
        if reg_status == "AWARDED":
            cursor.execute("SELECT COUNT(*) FROM exam_history WHERE hall_ticket = ? AND exam_type = 'SUPPLY'", (hall_ticket,))
            supply_count = cursor.fetchone()[0]
            if final_cgpa >= 7.75 and supply_count == 0:
                degree_class = "FIRST CLASS WITH DISTINCTION"
            elif final_cgpa >= 6.75:
                degree_class = "FIRST CLASS"
            elif final_cgpa >= 5.75:
                degree_class = "SECOND CLASS"
            elif final_cgpa >= 5.00:
                degree_class = "PASS CLASS"

        # Track Status
        hon_cgpa = 0.0
        hon_status = "NOT AWARDED"
        if hon_credits_registered > 0:
            raw_h = hon_weighted_points / hon_credits_registered
            hon_cgpa = float(Decimal(str(raw_h)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
            if hon_credits_secured >= 20: hon_status = "AWARDED"

        min_cgpa = 0.0
        min_status = "NOT AWARDED"
        if min_credits_registered > 0:
            raw_m = min_weighted_points / min_credits_registered
            min_cgpa = float(Decimal(str(raw_m)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
            if min_credits_secured >= 20: min_status = "AWARDED"
            
        cursor.execute('''
            UPDATE overall_cgpa SET 
                regular_credits_registered = ?,
                regular_credits_secured = ?,
                regular_cgpa = ?,
                regular_percentage = ?,
                total_weighted_points = ?,
                total_max_points = ?,
                regular_degree_status = ?,
                degree_class = ?,
                honors_credits_registered = ?,
                honors_credits_secured = ?,
                honors_cgpa = ?,
                honors_degree_status = ?,
                minors_credits_registered = ?,
                minors_credits_secured = ?,
                minors_cgpa = ?,
                minors_degree_status = ?
            WHERE hall_ticket = ?
        ''', (
            reg_credits_registered, reg_credits_secured, final_cgpa, percentage_jntu, 
            reg_weighted_points, reg_credits_registered * 10,
            reg_status, degree_class,
            hon_credits_registered, hon_credits_secured, hon_cgpa, hon_status,
            min_credits_registered, min_credits_secured, min_cgpa, min_status,
            hall_ticket
        ))
        
    conn.commit()
    conn.close()
    logger.info("Calculation Complete.")

if __name__ == "__main__":
    calculate_overall_cgpa()
