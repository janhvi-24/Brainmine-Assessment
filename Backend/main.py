from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import supabase
from models import ContactFormInput, ContactFormResponse, ContactRecord

app = FastAPI(
    title="Contact Form API",
    description="Receives and stores contact form submissions",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"status": "running", "message": "Contact Form API is live"}
@app.post("/submit", response_model=ContactFormResponse, status_code=201)
async def submit_form(form_data: ContactFormInput):
    try:
        data_to_insert = form_data.model_dump()
        result = supabase.table("contacts").insert(data_to_insert).execute()
        if result.data:
            return ContactFormResponse(
                success=True,
                message="Your message has been received! We'll be in touch.",
                data=result.data[0]
            )
        else:
            raise HTTPException(status_code=500, detail="Insert succeeded but no data returned")

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save submission: {str(e)}"
        )

@app.get("/submissions", response_model=list[ContactRecord])
async def get_all_submissions():
    try:
        result = (
            supabase
            .table("contacts")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )
        return result.data

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch submissions: {str(e)}"
        )
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)