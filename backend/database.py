import sqlite3
import json
import pickle
from datetime import datetime
from pathlib import Path

DB_PATH = Path(__file__).parent / "models.db"

def init_db():
    """Initialize the database and create tables if they don't exist."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS models (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            vocab_size INTEGER,
            config_json TEXT,
            model_state BLOB,
            tokenizer_chars TEXT
        )
    """)
    
    conn.commit()
    conn.close()

def save_model(name: str, vocab_size: int, config: dict, model_state: dict, tokenizer_chars: list):
    """Save a model to the database."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    config_json = json.dumps(config)
    model_state_blob = pickle.dumps(model_state)
    tokenizer_chars_json = json.dumps(tokenizer_chars)
    
    try:
        cursor.execute("""
            INSERT INTO models (name, vocab_size, config_json, model_state, tokenizer_chars)
            VALUES (?, ?, ?, ?, ?)
        """, (name, vocab_size, config_json, model_state_blob, tokenizer_chars_json))
        
        conn.commit()
        model_id = cursor.lastrowid
        conn.close()
        return model_id
    except sqlite3.IntegrityError:
        conn.close()
        raise ValueError(f"Model with name '{name}' already exists")

def load_model(model_id: int):
    """Load a model from the database."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT name, vocab_size, config_json, model_state, tokenizer_chars, created_at
        FROM models WHERE id = ?
    """, (model_id,))
    
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise ValueError(f"Model with id {model_id} not found")
    
    name, vocab_size, config_json, model_state_blob, tokenizer_chars_json, created_at = row
    
    return {
        "name": name,
        "vocab_size": vocab_size,
        "config": json.loads(config_json),
        "model_state": pickle.loads(model_state_blob),
        "tokenizer_chars": json.loads(tokenizer_chars_json),
        "created_at": created_at
    }

def list_models():
    """List all saved models."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, name, vocab_size, created_at
        FROM models
        ORDER BY created_at DESC
    """)
    
    rows = cursor.fetchall()
    conn.close()
    
    return [
        {
            "id": row[0],
            "name": row[1],
            "vocab_size": row[2],
            "created_at": row[3]
        }
        for row in rows
    ]

def delete_model(model_id: int):
    """Delete a model from the database."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM models WHERE id = ?", (model_id,))
    
    if cursor.rowcount == 0:
        conn.close()
        raise ValueError(f"Model with id {model_id} not found")
    
    conn.commit()
    conn.close()

# Initialize database on module import
init_db()
