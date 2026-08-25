from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.schemas import InspectionResponse
from app.services import analyze_inspection_image

# Initialize FastAPI application instance
app = FastAPI(
    title="AI School Inspection API",
    version="1.0.0",
    description="Backend service for automated infrastructure and safety assessment using Gemini VLM.",
)

# Enable CORS to allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production to match your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    """Health check endpoint to verify backend status and API key configuration."""
    return {
        "status": "ok",
        "api_key_configured": bool(settings.GEMINI_API_KEY),
    }


@app.post("/api/v1/inspect", response_model=InspectionResponse)
async def inspect_infrastructure(
    category: str = Form(...),
    file: UploadFile = File(...),
):
    """Processes uploaded infrastructure images and returns structured inspection analysis."""
    # Check if Gemini API key is configured
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY environment variable is missing on the server.",
        )

    # Validate image MIME type
    valid_content_types = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if file.content_type not in valid_content_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type '{file.content_type}'. Supported types: JPG, PNG, WEBP.",
        )

    # Normalize category string from frontend variations
    category_clean = category.strip()
    if "Infrastructure" in category_clean or "Safety" in category_clean:
        category_clean = "Infrastructure & Safety"
    elif "Washroom" in category_clean or "Sanitation" in category_clean:
        category_clean = "Washroom & Sanitation"
    else:
        category_clean = "Classroom"

    try:
        image_bytes = await file.read()
        analysis_result = await analyze_inspection_image(
            image_bytes=image_bytes,
            category=category_clean,
        )
        return analysis_result
    except Exception as e:
        print(f"Inspection processing failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error processing image with Gemini VLM: {str(e)}",
        )