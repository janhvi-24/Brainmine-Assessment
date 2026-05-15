# ============================================================
# main.py — FastAPI Application (The Backend Server)
# ============================================================
#
# CONCEPT: FastAPI
# FastAPI is a modern, fast Python web framework for building APIs.
# Key features:
#   - Automatic request/response validation via Pydantic
#   - Auto-generated interactive API docs at /docs
#   - Async support (handles many requests concurrently)
#   - Extremely fast (comparable to Node.js)
#
# CONCEPT: REST API
# REST (Representational State Transfer) is a convention for APIs:
#   - GET    → Read data       (e.g., GET /submissions → fetch all)
#   - POST   → Create data     (e.g., POST /submit → save new form)
#   - PUT    → Update data
#   - DELETE → Delete data
# Each "route" is a URL + HTTP method combination.
#
# CONCEPT: CORS (Cross-Origin Resource Sharing)
# Browsers block JavaScript from calling APIs on a different domain
# for security reasons. Since our React app (localhost:5173) calls
# our FastAPI server (localhost:8000), they're on different "origins".
# CORSMiddleware tells the browser: "Yes, this frontend is allowed."
#
# CONCEPT: HTTP Status Codes
# Numbers that tell the client what happened:
#   200 OK           → Success
#   201 Created      → Resource successfully created
#   422 Unprocessable→ Validation failed
#   500 Server Error → Something crashed on our end
#
# CONCEPT: async/await
# Python can handle multiple requests at once using async functions.
# "await" pauses the current task while waiting for I/O (DB calls)
# so other requests can be handled in the meantime.
# ============================================================

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import supabase
from models import ContactFormInput, ContactFormResponse, ContactRecord

# ============================================================
# App Initialization
# FastAPI() creates the application object.
# title, description, version appear in the auto-generated /docs page.
# ============================================================
app = FastAPI(
    title="Contact Form API",
    description="Receives and stores contact form submissions",
    version="1.0.0"
)

# ============================================================
# CORS Middleware
# This MUST be added before any routes.
# allow_origins: which frontends are allowed to call this API
# allow_methods: which HTTP methods are allowed
# allow_headers: which request headers are allowed
# ============================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server (React)
        "http://localhost:3000",   # Alternative React port
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],           # Allow GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],           # Allow all headers
)


# ============================================================
# ROUTE 1: Health Check
# GET /
# A simple route to verify the server is running.
# Useful for deployment health checks.
# ============================================================
@app.get("/")
async def root():
    return {"status": "running", "message": "Contact Form API is live"}


# ============================================================
# ROUTE 2: Submit Form
# POST /submit
#
# CONCEPT: Route Decorator
# @app.post("/submit") registers this function as the handler
# for any POST request to the /submit URL.
#
# CONCEPT: Dependency Injection (FastAPI style)
# By type-hinting the parameter as ContactFormInput, FastAPI
# automatically parses the request body JSON, validates it
# against the Pydantic model, and injects it as `form_data`.
# If validation fails, FastAPI returns a 422 error automatically
# — we don't write that error handling ourselves.
# ============================================================
@app.post("/submit", response_model=ContactFormResponse, status_code=201)
async def submit_form(form_data: ContactFormInput):
    """
    Receive form data, validate it, and store it in Supabase.
    
    FastAPI automatically:
    1. Parses JSON body from the request
    2. Validates it against ContactFormInput (Pydantic)
    3. Returns 422 if validation fails
    4. Calls this function with valid data if it passes
    """
    try:
        # .dict() converts the Pydantic model to a plain Python dictionary
        # so Supabase can insert it as a row
        data_to_insert = form_data.model_dump()

        # Supabase client API:
        # .table("contacts")  → target the "contacts" table
        # .insert({...})      → prepare an INSERT SQL statement
        # .execute()          → actually run it and return the result
        result = supabase.table("contacts").insert(data_to_insert).execute()

        # result.data is a list of inserted rows (Supabase returns them)
        if result.data:
            return ContactFormResponse(
                success=True,
                message="Your message has been received! We'll be in touch.",
                data=result.data[0]   # Return the saved record (includes auto-generated id)
            )
        else:
            # This shouldn't happen normally, but handle it gracefully
            raise HTTPException(status_code=500, detail="Insert succeeded but no data returned")

    except HTTPException:
        # Re-raise HTTPExceptions (don't wrap them in a new 500 error)
        raise
    except Exception as e:
        # Catch any other unexpected errors (network issues, DB errors, etc.)
        # HTTPException lets FastAPI return a proper JSON error response
        # instead of crashing with an HTML error page
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save submission: {str(e)}"
        )


# ============================================================
# ROUTE 3: Get All Submissions
# GET /submissions
#
# This powers the "View Data" page on the frontend.
# Returns ALL rows from the contacts table, ordered newest first.
# ============================================================
@app.get("/submissions", response_model=list[ContactRecord])
async def get_all_submissions():
    """
    Fetch and return all contact form submissions from the database.
    
    response_model=list[ContactRecord] tells FastAPI:
    - The response is a list
    - Each item should match the ContactRecord shape
    - Automatically strip any extra fields not in the model (security)
    """
    try:
        # .select("*")               → SELECT * (all columns)
        # .order("created_at", desc=True) → newest records first
        # .execute()                 → run the query
        result = (
            supabase
            .table("contacts")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        # result.data is a list of dicts, each representing one row
        return result.data

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch submissions: {str(e)}"
        )


# ============================================================
# Entry Point
# When you run "python main.py" directly, this starts uvicorn.
# uvicorn is the ASGI server that actually listens for HTTP requests.
#
# CONCEPT: ASGI vs WSGI
# Old Python servers used WSGI (synchronous). 
# Modern async Python uses ASGI (async). Uvicorn is an ASGI server.
#
# host="0.0.0.0" → listen on all network interfaces (not just localhost)
# port=8000      → listen on port 8000
# reload=True    → auto-restart when you change code (dev only!)
# ============================================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)