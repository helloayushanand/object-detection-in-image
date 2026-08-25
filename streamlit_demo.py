import json
import os
import time
from google import genai
from google.genai import types
from PIL import Image
import streamlit as st

# Page setup
st.set_page_config(
    page_title="AI School Inspection System",
    page_icon="✨",
    layout="wide",
)


def resize_image_max_1k(
    image: Image.Image, max_dim: int = 1024
) -> Image.Image:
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


def run_vlm_inspection(
    client: genai.Client, image: Image.Image, category: str
):
    """Calls Gemini VLM with category-specific prompt requirements."""
    prompt = get_inspection_prompt(category)

    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=[image, prompt],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.1,
        ),
    )

    return json.loads(response.text)


# --- MAIN APP UI ---
st.title("✨ AI School Inspection System (POC)")
st.caption(
    "Automated multi-asset detection & structural health monitoring for educational infrastructure."
)

# 1. Inspection Category Selector
category = st.radio(
    "📋 Select Inspection Scope:",
    ["Classroom", "Washroom / Sanitation", "Infrastructure / Safety"],
    horizontal=True,
)

st.divider()

# 2. File Uploader
uploaded_file = st.file_uploader(
    f"Upload image for **{category}** inspection...",
    type=["jpg", "jpeg", "png", "webp"],
)

if uploaded_file is not None:
    raw_image = Image.open(uploaded_file).convert("RGB")
    resized_image = resize_image_max_1k(raw_image, max_dim=1024)

    col1, col2 = st.columns([1, 1])

    with col1:
        st.subheader("Uploaded Photo")
        st.image(resized_image, use_container_width=True)

    with col2:
        st.subheader("Inspection Report")

        api_key = os.environ.get("GEMINI_API_KEY")

        if not api_key:
            st.error(
                "⚠️ API Key missing! Set GEMINI_API_KEY environment variable before running."
            )
        else:
            analyze_button = st.button(
                f"🚀 Run {category} Inspection",
                type="primary",
                use_container_width=True,
            )

            if analyze_button:
                with st.spinner(f"Analyzing {category} image..."):
                    try:
                        start_time = time.time()
                        client = genai.Client(api_key=api_key)

                        result = run_vlm_inspection(
                            client, resized_image, category
                        )
                        elapsed_time = round(time.time() - start_time, 2)

                        # Parse response fields
                        is_valid_context = bool(
                            result.get("is_valid_context", False)
                        )
                        overall_status = str(
                            result.get("overall_status", "UNKNOWN")
                        ).upper()
                        confidence = str(
                            result.get("confidence", "UNKNOWN")
                        ).upper()

                        # Context Validation Banner
                        if not is_valid_context:
                            st.warning(
                                f"⚠️ **Context Mismatch:** Image does not appear to match the selected category ({category})."
                            )

                        # Overall Status Banner
                        if overall_status == "PASS":
                            st.success(
                                f"✅ **Inspection PASS** (Confidence: {confidence})"
                            )
                        elif overall_status == "NEEDS_ATTENTION":
                            st.warning(
                                f"⚠️ **Inspection NEEDS ATTENTION** (Confidence: {confidence})"
                            )
                        else:
                            st.error(
                                f"❌ **Inspection FAIL / Issues Found** (Confidence: {confidence})"
                            )

                        # Asset Breakdown UI Cards
                        st.markdown("### 🔍 Detected Assets & Condition")
                        assets = result.get("assets_detected", {})
                        for asset_name, details in assets.items():
                            clean_name = asset_name.replace("_", " ").title()
                            if isinstance(details, dict):
                                present = details.get(
                                    "present", details.get("detected", False)
                                )
                                icon = "✅" if present else "❌"
                                cond = details.get("condition", "N/A")
                                loc = details.get("location", "")
                                st.write(
                                    f"- **{icon} {clean_name}:** Present: `{present}` | Condition: `{cond}` "
                                    + (f"| Location: _{loc}_" if loc else "")
                                )

                        # Infrastructure & Safety Status
                        st.markdown("### 🏗️ Structural Safety")
                        infra = result.get("infrastructure_safety", {})
                        if infra.get("damage_detected", False):
                            st.error(
                                f"⚠️ **Damage/Hazard Identified:** {infra.get('description', 'N/A')}"
                            )
                        else:
                            st.info(
                                f"🛡️ **Safety Status:** {infra.get('description', 'No structural damage detected.')}"
                            )

                        st.caption(f"⏱️ Evaluation completed in {elapsed_time}s")

                        st.divider()

                        # Full Raw Structured JSON
                        st.subheader("Raw Inspection JSON Schema")
                        st.json(result)

                    except Exception as e:
                        st.error(f"Execution Error: {str(e)}")
else:
    st.info(
        f"Upload an image above to run the **{category}** inspection."
    )