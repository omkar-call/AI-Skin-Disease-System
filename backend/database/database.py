import sqlite3
import os

DB_NAME = "skin_disease.db"

DB_PATH = os.path.join(os.path.dirname(__file__), DB_NAME)


def create_database():

    conn = sqlite3.connect(DB_PATH)

    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS predictions(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        patient_name TEXT,

        gender TEXT,

        disease TEXT,

        confidence REAL,

        risk TEXT,

        prediction_time TEXT,

        date TEXT

    )
    """)

    conn.commit()

    # ---------------------------------------------------------
    # Backward compatibility: if this is an existing database
    # created before patient_name/gender existed, add the
    # columns instead of failing.
    # ---------------------------------------------------------

    cursor.execute("PRAGMA table_info(predictions)")

    existing_columns = {row[1] for row in cursor.fetchall()}

    if "patient_name" not in existing_columns:

        cursor.execute(
            "ALTER TABLE predictions ADD COLUMN patient_name TEXT"
        )

    if "gender" not in existing_columns:

        cursor.execute(
            "ALTER TABLE predictions ADD COLUMN gender TEXT"
        )

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS appointments(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        preferred_date TEXT NOT NULL,
        preferred_time TEXT NOT NULL,
        note TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()

    conn.close()


def save_appointment(name, phone, preferred_date, preferred_time, note=""):

    conn = sqlite3.connect(DB_PATH)

    cursor = conn.execute(
        "INSERT INTO appointments (name,phone,preferred_date,preferred_time,note) VALUES (?,?,?,?,?)",
        (name, phone, preferred_date, preferred_time, note)
    )

    conn.commit()

    conn.close()

    return cursor.lastrowid


def get_appointments():

    conn = sqlite3.connect(DB_PATH)

    data = conn.execute(
        "SELECT id,name,phone,preferred_date,preferred_time,note,created_at FROM appointments ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return data


def save_prediction(disease,
                    confidence,
                    risk,
                    prediction_time,
                    date,
                    patient_name="",
                    gender=""):

    conn = sqlite3.connect(DB_PATH)

    cursor = conn.cursor()

    cursor.execute("""

    INSERT INTO predictions

    (patient_name,gender,disease,confidence,risk,prediction_time,date)

    VALUES(?,?,?,?,?,?,?)

    """,

    (

        patient_name,

        gender,

        disease,

        confidence,

        risk,

        prediction_time,

        date

    )

    )

    conn.commit()

    conn.close()


def get_predictions():

    conn = sqlite3.connect(DB_PATH)

    cursor = conn.cursor()

    cursor.execute("""

    SELECT id, patient_name, gender, disease, confidence, risk, prediction_time, date

    FROM predictions

    ORDER BY id DESC

    """)

    data = cursor.fetchall()

    conn.close()

    return data