import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

MONGODB_URI = os.getenv("MONGODB_URI")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is missing from backend/.env")

client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)

database = client["contextvault"]

def test_connection():
    client.admin.command("ping")
    return True