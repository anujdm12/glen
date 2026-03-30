import os
import sqlite3


DB_PATH = os.path.join(os.path.dirname(__file__), "portfolio.db")


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_database() -> None:
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS visitor_stats (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            count INTEGER DEFAULT 0,
            last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    cursor.execute("INSERT OR IGNORE INTO visitor_stats (id, count) VALUES (1, 0)")

    conn.commit()
    conn.close()


def add_contact(name: str, email: str, message: str) -> bool:
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO contacts (name, email, message)
            VALUES (?, ?, ?)
            """,
            (name, email, message),
        )
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        print(f"Error adding contact: {e}")
        return False


def get_all_contacts():
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM contacts ORDER BY created_at DESC")
        contacts = cursor.fetchall()
        conn.close()
        return contacts
    except Exception as e:
        print(f"Error getting contacts: {e}")
        return []


def delete_contact(contact_id: int) -> bool:
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM contacts WHERE id = ?", (contact_id,))
        deleted = cursor.rowcount
        conn.commit()
        conn.close()
        return deleted > 0
    except Exception as e:
        print(f"Error deleting contact: {e}")
        return False


def get_visitor_count() -> int:
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT count FROM visitor_stats WHERE id = 1")
        row = cursor.fetchone()
        conn.close()
        return int(row["count"]) if row else 0
    except Exception as e:
        print(f"Error getting visitor count: {e}")
        return 0


def increment_visitor_count() -> int:
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE visitor_stats
            SET count = count + 1, last_updated = CURRENT_TIMESTAMP
            WHERE id = 1
            """
        )
        cursor.execute("SELECT count FROM visitor_stats WHERE id = 1")
        row = cursor.fetchone()
        conn.commit()
        conn.close()
        return int(row["count"]) if row else 0
    except Exception as e:
        print(f"Error incrementing visitor count: {e}")
        return 0


if __name__ == "__main__":
    init_database()
    print("✅ Database initialized.")

