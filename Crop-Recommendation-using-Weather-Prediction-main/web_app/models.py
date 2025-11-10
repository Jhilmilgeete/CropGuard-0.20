import sqlite3
import os

def init_db(db_path):
    # If DB doesn't exist, create with the simplified schema (no city)
    if not os.path.exists(db_path):
        conn = sqlite3.connect(db_path)
        cur = conn.cursor()
        cur.execute('''CREATE TABLE predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            N REAL,
            P REAL,
            K REAL,
            temperature REAL,
            humidity REAL,
            ph REAL,
            rainfall REAL,
            predicted_crop TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )''')
        conn.commit()
        conn.close()
        return

    # If DB exists, ensure the predictions table does not include a 'city' column.
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    try:
        cur.execute("PRAGMA table_info(predictions)")
        cols = [r[1] for r in cur.fetchall()]
        # If old table had 'city' and only (month, soil, predicted_crop), migrate and add feature columns
        required = ['N','P','K','temperature','humidity','ph','rainfall','predicted_crop','created_at']
        missing = [c for c in required if c not in cols]
        if 'city' in cols or missing:
            # Create a new table with the full schema
            cur.execute('''CREATE TABLE IF NOT EXISTS predictions_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                N REAL,
                P REAL,
                K REAL,
                temperature REAL,
                humidity REAL,
                ph REAL,
                rainfall REAL,
                predicted_crop TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )''')
            # Try to copy over existing columns safely
            # If earlier table had fewer columns, use NULL/defaults for missing ones
            # Build select expression mapping existing columns to new schema
            existing = cols
            select_cols = []
            for c in ['id','N','P','K','temperature','humidity','ph','rainfall','predicted_crop','created_at']:
                if c in existing:
                    select_cols.append(c)
                else:
                    select_cols.append('NULL')
            sel = ','.join(select_cols)
            cur.execute(f"INSERT OR IGNORE INTO predictions_new (id,N,P,K,temperature,humidity,ph,rainfall,predicted_crop,created_at) SELECT {sel} FROM predictions")
            cur.execute('DROP TABLE IF EXISTS predictions')
            cur.execute('ALTER TABLE predictions_new RENAME TO predictions')
            conn.commit()
    except Exception:
        # If table doesn't exist, create it
        cur.execute('''CREATE TABLE IF NOT EXISTS predictions (id INTEGER PRIMARY KEY AUTOINCREMENT, predicted_crop TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
        conn.commit()
    finally:
        conn.close()

def get_db(db_path):
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn
