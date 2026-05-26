from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.ml.phishing_detector import detector, AnalysisResult

router = APIRouter()

class EmailRequest(BaseModel):
    id: str
    subject: str
    body: str
    sender: str
    urls: List[str] = []

@router.post("/detect", response_model=AnalysisResult)
async def detect_phishing(email: EmailRequest):
    """
    Analyze an email for phishing and social engineering indicators.
    """
    try:
        result = detector.analyze_email(
            subject=email.subject,
            body=email.body,
            sender=email.sender,
            urls=email.urls
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
