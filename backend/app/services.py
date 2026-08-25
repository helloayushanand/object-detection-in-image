import json
import time
from io import BytesIO
from google import genai
from google.genai import types
from PIL import Image
from app.config import settings


def resize_image_max_1k(image: Image.Image, max_dim: int = 1024) -> Image.Image:
    """Resizes PIL image so maximum dimension does not exceed 1024px, maintaining aspect ratio."""
    width, height = image.size
    if max(width, height) > max_dim:
        if width > height:
            new_width = max_dim
            new_height = int(height * (max_dim / width))
        else:
            new_height = max_dim
            new_width = int(width * (max_dim / height))
        return image.resize((new_width, new_height), Image.Resampling.LANCZOS)
    return image


def get_inspection_prompt(category: str) -> str:
    """Generates a tailored prompt based on the selected inspection scope."""
    if category == "Classroom":
        return """
        Analyze this image carefully for a Classroom Inspection.

        STEP 1: Check if the image depicts a classroom setting.
        STEP 2: Inspect for specific classroom assets (Dustbin, Blackboard/Whiteboard, Benches/Desks).
        STEP 3: Evaluate structural integrity (Wall/Ceiling damage, cracks, water seepage).

        Respond STRICTLY in the following JSON schema:
        {
            "is_valid_context": true,
            "detected_environment": "Classroom",
            "assets_detected": {
                "dustbin": {
                    "present": true,
                    "location": "string (or 'NA' if absent)"
                },
                "blackboard_or_whiteboard": {
                    "present": true,
                    "condition": "usable / damaged / NA",
                    "location": "string (or 'NA' if absent)"
                },
                "desks_or_benches": {
                    "present": true,
                    "condition": "good / damaged / NA"
                }
            },
            "infrastructure_safety": {
                "damage_detected": false,
                "description": "string describing wall/ceiling condition"
            },
            "overall_status": "PASS / NEEDS_ATTENTION / FAIL",
            "confidence": "high / medium / low",
            "notes": "string summary"
        }
        """
    elif category == "Washroom / Sanitation":
        return """
        Analyze this image carefully for a Sanitation / Washroom Inspection.

        STEP 1: Check if the image depicts a washroom, toilet, or sanitation area.
        STEP 2: Inspect for toilet fixtures, clean running water infrastructure, and cleanliness.
        STEP 3: Evaluate structural safety and maintenance issues.

        Respond STRICTLY in the following JSON schema:
        {
            "is_valid_context": true,
            "detected_environment": "Washroom / Sanitation",
            "assets_detected": {
                "toilet_fixtures": {
                    "present": true,
                    "condition": "functional / damaged / NA"
                },
                "running_water_sink": {
                    "present": true,
                    "condition": "functional / damaged / NA"
                },
                "dustbin": {
                    "present": true,
                    "location": "string (or 'NA' if absent)"
                }
            },
            "infrastructure_safety": {
                "damage_detected": false,
                "description": "string describing leaks, tiles, walls, ceiling condition"
            },
            "overall_status": "PASS / NEEDS_ATTENTION / FAIL",
            "confidence": "high / medium / low",
            "notes": "string summary"
        }
        """
    else:  # Infrastructure / Safety
        return """
        Analyze this image carefully for Building Infrastructure & Safety Inspection.

        STEP 1: Identify the area (e.g., Corridor, Building Exterior, Staircase, Roof, Playground).
        STEP 2: Perform a deep inspection for hazards: structural wall/ceiling cracks, water seepage stains, exposed wiring, loose plaster, or damaged flooring.

        Respond STRICTLY in the following JSON schema:
        {
            "is_valid_context": true,
            "detected_environment": "string (e.g. Building Exterior / Hallway)",
            "assets_detected": {
                "hazardous_elements": {
                    "present": false,
                    "details": "string (or 'None' if safe)"
                }
            },
            "infrastructure_safety": {
                "damage_detected": true,
                "severity": "none / minor / critical",
                "description": "detailed breakdown of observed structural risks or damages"
            },
            "overall_status": "PASS / NEEDS_ATTENTION / FAIL",
            "confidence": "high / medium / low",
            "notes": "string summary"
        }
        """


async def analyze_inspection_image(image_bytes: bytes, category: str) -> dict:
    """Processes image bytes, invokes Gemini VLM, and measures end-to-end latency."""
    start_time = time.time()
    
    # Process image from byte stream
    raw_image = Image.open(BytesIO(image_bytes)).convert("RGB")
    processed_image = resize_image_max_1k(raw_image)

    # Initialize Gemini client using global settings
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    prompt = get_inspection_prompt(category)

    # Invoke Gemini VLM
    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=[processed_image, prompt],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.1,
        ),
    )

    # Parse and add operational metadata
    result = json.loads(response.text)
    result["latency_seconds"] = round(time.time() - start_time, 2)
    
    return result