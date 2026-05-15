# ============================================================
# database.py — Supabase Connection Setup
# ============================================================
#
# CONCEPT: Database Client
# Instead of writing raw SQL, we use the Supabase Python client
# which provides a clean API: supabase.table("x").insert({}).execute()
#
# CONCEPT: Singleton Pattern
# We create ONE client instance and reuse it everywhere.
# Creating a new connection every request would be slow and wasteful.
#
# CONCEPT: python-dotenv
# os.getenv() reads values from environment variables.
# load_dotenv() makes the .env file's contents available as env vars.
# ============================================================

import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Load the .env file into the process environment.
# After this call, os.getenv("SUPABASE_URL") works.
load_dotenv()

# Read the secrets from environment
SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")

# Validate that the secrets are actually set
if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError(
        "Missing SUPABASE_URL or SUPABASE_KEY in environment. "
        "Copy .env.example to .env and fill in your values."
    )

# Create the Supabase client — this is our database connection object.
# We call this "supabase" and import it in other files.
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)