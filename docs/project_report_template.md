# Project Report: PhishGuard - Phishing Detection System

## 1. Abstract
This project presents **PhishGuard**, an advanced phishing detection system designed to identify and mitigate email-based threats in real-time. The system integrates a robust backend processing engine, dynamic honeypot mechanisms, and an intuitive mobile/desktop interface to provide comprehensive protection and user education.

## 2. Introduction
* **Background:** The rising sophistication of phishing attacks and their impact on global cybersecurity.
* **Problem Statement:** Traditional email filtering tools often fail to catch targeted, adaptive phishing campaigns.
* **Objectives:** 
  - To develop a real-time email analysis engine.
  - To integrate Explainable AI (XAI) to help users understand why an email was classified as a threat.
  - To build a dynamic honeypot for proactive threat intelligence gathering.
  - To provide an educational feed localized in multiple languages (Tamil, Telugu, Kannada, Hindi, English).
* **Scope:** The project covers the backend analytics, frontend mobile/desktop UI, and integration with the Gmail API.

## 3. System Architecture
* **Frontend:** Built with React Native (Expo) and React Navigation, featuring a Gmail-like interface tailored for density on desktop/mobile.
* **Backend:** Built with Python (FastAPI/Flask) to handle API requests, authentication (OAuth), and machine learning inference.
* **Honeypot Component:** Deployed to attract and analyze malicious actors, integrated with the main intelligence feed.

## 4. Implementation Details
* **Authentication:** Secure JWT authentication and Google OAuth integration with `gmail.readonly` scopes.
* **Email Parsing & Scanning:** Automated background synchronization of emails using background services, passing content to the ML API.
* **Educational Module:** Integration with YouTube Data API to fetch localized cybersecurity awareness videos dynamically.
* **Localization:** Implemented internationalization (i18n) workflows to support regional Indian languages natively.

## 5. Methodology & Machine Learning Models
* **Data Preparation:** Preprocessing of Enron email datasets and synthesized phishing payloads.
* **Model Selection:** Overview of the classification algorithms used (e.g., NLP-based neural networks).
* **Feature Engineering:** Extraction of sender reputation, embedded URLs, and content heuristics.

## 6. Testing & Evaluation
* **Unit Testing:** Ensuring the integrity of individual backend endpoints (registration, honeypot telemetry).
* **Integration Testing:** Safe polling mechanisms and real-time syncing of honeypot triggers with the frontend alerts.
* **Performance Metrics:** Accuracy, Precision, Recall, and F1-Score of the classification model.

## 7. Results and Discussion
* Summary of the test outcomes.
* UI/UX improvements (e.g., Dark mode, glassmorphism design adoption).
* Scalability and response times.

## 8. Conclusion & Future Work
* **Conclusion:** PhishGuard effectively reduces user susceptibility to phishing via active intervention and passive education.
* **Future Work:** Integration with Enterprise SIEMs, expanding support to other email providers (Outlook, Yahoo), and continuous learning pipelines for the ML model.

## 9. References
* Smith, J. (2024). *Advances in Phishing Detection*. Cybersecurity Journal.
* [React Native Documentation](https://reactnative.dev/docs/getting-started)
* [FastAPI Documentation](https://fastapi.tiangolo.com/)

---

## Appendix A: Sample Code Implementation

The following is a snippet of the core **Phishing Detection API** in our FastAPI backend (`backend/app/api/endpoints/detection.py`), demonstrating how the system receives email data and passes it to the ML engine for analysis:

```python
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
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
        # Pass the extracted email components to the ML Detector module
        result = detector.analyze_email(
            subject=email.subject,
            body=email.body,
            sender=email.sender,
            urls=email.urls
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```
