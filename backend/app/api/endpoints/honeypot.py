from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import subprocess
import json
import os

router = APIRouter()

class DetonationRequest(BaseModel):
    url: str

@router.post("/detonate")
async def detonate_url(request: DetonationRequest):
    """
    Trigger the honeypot to visit the URL safely and analyze behavior.
    """
    try:
        # Path to detonator script
        script_path = os.path.join(os.getcwd(), "honeypot", "detonator.js")
        
        # Verify script exists
        if not os.path.exists(script_path):
             # Fallback for dev environment path differences
             script_path = os.path.abspath(r"d:\cybersecurity\phishing-detection-system\honeypot\detonator.js")

        # Call Node.js script
        process = subprocess.Popen(
            ["node", script_path, request.url],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        try:
            stdout, stderr = process.communicate(timeout=60)
        except subprocess.TimeoutExpired:
            process.kill()
            raise HTTPException(status_code=504, detail="Honeypot timed out analysing the URL")
        
        if process.returncode != 0:
            raise Exception(f"Honeypot failed: {stderr}")

        # Parse JSON output from script
        try:
            analysis_data = json.loads(stdout)
        except json.JSONDecodeError:
            analysis_data = {"raw_output": stdout, "error": "Failed to parse JSON"}

        return {
            "status": "success",
            "analysis": analysis_data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
