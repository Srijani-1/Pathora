import json
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException
import pdfplumber
from openai import OpenAI

# Setup logging to catch errors
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()
# Ensure your API key is set in environment variables for security
client = OpenAI(api_key="YOUR_API_KEY")


def extract_text(file: UploadFile):
    try:
        if file.filename.endswith(".pdf"):
            with pdfplumber.open(file.file) as pdf:
                text = "\n".join(page.extract_text() or "" for page in pdf.pages)
                if not text.strip():
                    raise ValueError("PDF appears to be empty or an image-based scan.")
                return text
        # Basic text file support
        elif file.filename.endswith(".txt"):
            content = file.file.read()
            return content.decode("utf-8")
        else:
            raise ValueError("Unsupported file format. Please upload a PDF or TXT.")
    except Exception as e:
        logger.error(f"Text extraction failed: {e}")
        return ""

@router.post("/ai/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):
    # 1. Extract Text
    text = extract_text(file)
    if not text:
        raise HTTPException(status_code=400, detail="Could not extract text from the uploaded file.")

    # 2. Refined AI Prompt for consistent JSON
    prompt = f"""
    Analyze the following resume and provide a structured feedback report.
    You must return ONLY a valid JSON object. Do not include markdown formatting or extra text.

    Expected JSON Structure:
    {{
      "score": <integer 0-100>,
      "summary": "<brief professional overview of the resume>",
      "strengths": ["<strength 1>", "<strength 2>"],
      "improvements": ["<specific area to improve 1>", "<specific area to improve 2>"],
      "missing_keywords": ["<keyword 1>", "<keyword 2>"]
    }}

    Resume Content:
    {text[:4000]} 
    """

    try:
        # 3. Call OpenAI
        res = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a professional HR recruiter and resume expert. You provide honest, actionable feedback in JSON format."},
                {"role": "user", "content": prompt}
            ],
            response_format={ "type": "json_object" } # Forces JSON mode if using gpt-4o/gpt-3.5-turbo-1106+
        )

        raw_content = res.choices[0].message.content
        data = json.loads(raw_content)

        # Ensure all keys exist for the frontend even if AI misses them
        default_keys = ["score", "summary", "strengths", "improvements", "missing_keywords"]
        for key in default_keys:
            if key not in data:
                data[key] = [] if "s" in key else 0 if key == "score" else ""

        return data

    except Exception as e:
        logger.error(f"AI Analysis failed: {e}")
        # Return a fallback object so the frontend doesn't crash
        return {
            "score": 0,
            "summary": "We encountered an error while analyzing your resume. Please try again later.",
            "strengths": [],
            "improvements": ["Analysis failed due to a server error."],
            "missing_keywords": []
        }