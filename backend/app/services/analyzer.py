"""
Email Analysis Pipeline
─────────────────────────
For each synced email:
1. Run ML phishing detection
2. For risky emails (score ≥ 50): detonate URLs via honeypot
3. Combine results into final verdict
4. Update email record in MongoDB
5. Create notification if threat found (score ≥ 70)
6. Send push notification via Expo
"""

import asyncio
import subprocess
import json
import os
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.ml.phishing_detector import detector


async def analyze_email_batch(emails: List[dict], user_id: str):
    """Analyze a batch of emails in background."""
    db = get_db()

    for email_doc in emails:
        try:
            result = await analyze_single_email(email_doc, user_id, db)

            # Update email record with results
            await db.emails.update_one(
                {"_id": email_doc["_id"]},
                {
                    "$set": {
                        "is_analyzed": True,
                        "risk_score": result["risk_score"],
                        "verdict": result["verdict"]
                    }
                }
            )

            # Store scan result
            scan_result = {
                "email_id": str(email_doc["_id"]),
                "user_id": user_id,
                "risk_score": result["risk_score"],
                "verdict": result["verdict"],
                "reasons": result["reasons"],
                "attack_type": result.get("attack_type"),
                "honeypot_analysis": result.get("honeypot_analysis"),
                "scanned_at": datetime.utcnow()
            }
            await db.scan_results.insert_one(scan_result)

            # Create notification for threats
            if result["risk_score"] >= 70:
                xai_exp = next((r for r in result["reasons"] if "XAI highlights" in r), None)
                
                notification = {
                    "user_id": user_id,
                    "title": f"🚨 Threat Detected: {result['verdict']}",
                    "message": f"Email '{email_doc['subject'][:50]}' from {email_doc['sender']} scored {result['risk_score']}/100. {'; '.join(result['reasons'][:2])}",
                    "risk_score": result["risk_score"],
                    "email_id": str(email_doc["_id"]),
                    "email_subject": email_doc["subject"],
                    "read": False,
                    "xai_explanation": xai_exp,
                    "created_at": datetime.utcnow()
                }
                await db.notifications.insert_one(notification)

                # Send push notification
                await send_push_notification(user_id, notification)

        except Exception as e:
            print(f"❌ Error analyzing email {email_doc.get('gmail_id')}: {e}")
            continue


async def analyze_single_email(email_doc: dict, user_id: str, db) -> dict:
    """Analyze a single email using ML + honeypot."""

    # Step 1: ML-based phishing detection
    ml_result = detector.analyze_email(
        subject=email_doc["subject"],
        body=email_doc.get("body", ""),
        sender=email_doc["sender"],
        urls=email_doc.get("links", [])
    )

    result = {
        "risk_score": ml_result.risk_score,
        "verdict": ml_result.verdict,
        "reasons": ml_result.reasons,
        "attack_type": ml_result.attack_type,
        "honeypot_analysis": None
    }

    # Step 2: If risky (score ≥ 50) and has links, run honeypot detonation
    links = email_doc.get("links", [])
    if ml_result.risk_score >= 50 and links:
        honeypot_results = []
        for url in links[:3]:  # Limit to 3 URLs per email
            hp_result = await run_honeypot(url)
            if hp_result:
                honeypot_results.append(hp_result)

                # Boost risk score based on honeypot findings
                if hp_result.get("has_login_form"):
                    result["risk_score"] = min(result["risk_score"] + 20, 100)
                    result["reasons"].append(
                        f"Honeypot: Login form detected at {hp_result.get('final_url', url)}"
                    )

                if hp_result.get("final_url") and hp_result["final_url"] != hp_result.get("original_url"):
                    result["risk_score"] = min(result["risk_score"] + 10, 100)
                    result["reasons"].append(
                        f"Honeypot: URL redirects to {hp_result['final_url']}"
                    )

                if hp_result.get("network_requests_count", 0) > 20:
                    result["risk_score"] = min(result["risk_score"] + 10, 100)
                    result["reasons"].append(
                        f"Honeypot: Excessive network activity ({hp_result['network_requests_count']} requests)"
                    )

        result["honeypot_analysis"] = honeypot_results

        # Re-evaluate verdict after honeypot boost
        if result["risk_score"] >= 70:
            result["verdict"] = "Phishing"
        elif result["risk_score"] >= 30:
            result["verdict"] = "Suspicious"

    return result


async def run_honeypot(url: str) -> Optional[dict]:
    """Run the honeypot detonator on a URL."""
    try:
        script_path = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "..", "honeypot", "detonator.js")
        )

        # Fallback path
        if not os.path.exists(script_path):
            script_path = r"D:\cybersecurity\phishing-detection-system\honeypot\detonator.js"

        if not os.path.exists(script_path):
            print(f"⚠️ Honeypot script not found at {script_path}")
            return None

        # Run in a thread pool to avoid blocking the event loop
        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(
            None,
            lambda: _run_detonator(script_path, url)
        )
        return result

    except Exception as e:
        print(f"⚠️ Honeypot error for {url}: {e}")
        return None


def _run_detonator(script_path: str, url: str) -> Optional[dict]:
    """Synchronous wrapper for running the detonator subprocess."""
    try:
        process = subprocess.Popen(
            ["node", script_path, url],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        stdout, stderr = process.communicate(timeout=45)

        if process.returncode != 0:
            print(f"⚠️ Honeypot process error: {stderr}")
            return None

        return json.loads(stdout)
    except subprocess.TimeoutExpired:
        process.kill()
        print(f"⚠️ Honeypot timed out for {url}")
        return None
    except json.JSONDecodeError:
        return None


async def send_push_notification(user_id: str, notification: dict):
    """Send push notification via Expo Push API."""
    try:
        import httpx
        db = get_db()

        user = await db.users.find_one({"_id": __import__("bson").ObjectId(user_id)})
        if not user:
            # Try string match
            user = await db.users.find_one({"_id": user_id})

        push_token = user.get("expo_push_token") if user else None

        if not push_token:
            return  # No push token registered

        async with httpx.AsyncClient() as client:
            await client.post(
                "https://exp.host/--/api/v2/push/send",
                json={
                    "to": push_token,
                    "title": notification["title"],
                    "body": notification["message"],
                    "data": {
                        "email_id": notification.get("email_id"),
                        "risk_score": notification["risk_score"]
                    },
                    "sound": "default",
                    "priority": "high"
                }
            )
    except Exception as e:
        print(f"⚠️ Push notification failed: {e}")
