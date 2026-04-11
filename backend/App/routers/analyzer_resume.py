import json
from fastapi import APIRouter, UploadFile, File
import pdfplumber
from openai import OpenAI

router = APIRouter()
client = OpenAI(api_key="YOUR_API_KEY")


def extract_text(file: UploadFile):
    if file.filename.endswith(".pdf"):
        with pdfplumber.open(file.file) as pdf:
            return "\n".join(page.extract_text() or "" for page in pdf.pages)
    return ""


@router.post("/ai/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):
    text = extract_text(file)

    prompt = f"""
Return ONLY valid JSON:
{{
  "score": number,
  "suggestions": [
    {{"type": "critical", "text": "..."}}
  ],
  "missing_keywords": ["..."],
  "summary": "..."
}}

Resume:
{text}
"""

    res = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )

    try:
        data = json.loads(res.choices[0].message.content)
    except:
        data = {
            "score": 60,
            "suggestions": [],
            "missing_keywords": [],
            "summary": "Could not parse AI response"
        }

    return data