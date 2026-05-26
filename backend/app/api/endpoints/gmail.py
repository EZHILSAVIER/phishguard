from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import httpx
import re
import random
import uuid

from app.api.endpoints.auth import get_current_user
from app.core.database import get_db
from app.services.email_dataset import MOCK_EMAIL_DATASET

router = APIRouter()


# ─── Schemas ─────────────────────────────────────────────────
class GmailSyncRequest(BaseModel):
    access_token: str  # Fresh Google access token from mobile client
    max_results: int = 20


class SyncedEmail(BaseModel):
    gmail_id: str
    subject: str
    sender: str
    snippet: str
    body: str
    links: List[str]
    internal_date: str
    risk_score: Optional[int] = None
    verdict: Optional[str] = None


class SyncResponse(BaseModel):
    synced_count: int
    analyzed_count: int
    threats_found: int
    emails: List[SyncedEmail]


# ─── Helpers ─────────────────────────────────────────────────
def extract_links(text: str) -> List[str]:
    """Extract URLs from email body text."""
    url_pattern = re.compile(
        r'https?://[^\s<>"{}|\\^`\[\]]*',
        re.IGNORECASE
    )
    return list(set(url_pattern.findall(text)))


def decode_base64url(data: str) -> str:
    """Decode base64url encoded string (Gmail format)."""
    import base64
    # Add padding if needed
    padding = 4 - len(data) % 4
    if padding != 4:
        data += "=" * padding
    try:
        return base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")
    except Exception:
        return ""


def extract_body_from_payload(payload: dict) -> str:
    """Recursively extract the email body from Gmail API payload."""
    body = ""

    # Check if body data exists directly
    if payload.get("body", {}).get("data"):
        body = decode_base64url(payload["body"]["data"])

    # Check parts (multipart emails)
    for part in payload.get("parts", []):
        mime = part.get("mimeType", "")
        if mime == "text/plain" and part.get("body", {}).get("data"):
            body = decode_base64url(part["body"]["data"])
            break
        elif mime == "text/html" and part.get("body", {}).get("data"):
            body = decode_base64url(part["body"]["data"])
        elif "multipart" in mime:
            body = extract_body_from_payload(part)
            if body:
                break

    return body


# ─── Endpoints ───────────────────────────────────────────────
@router.post("/gmail/sync", response_model=SyncResponse)
async def sync_gmail(
    request: GmailSyncRequest,
    background_tasks: BackgroundTasks,
    current_user=Depends(get_current_user)
):
    """
    Sync user's Gmail inbox:
    1. Fetch recent emails using the user's Google access token
    2. Store new emails in MongoDB
    3. Trigger analysis pipeline in background
    """
    user_email = current_user["email"]
    user_id = str(current_user["_id"])

    # Update user's access token
    db = get_db()
    await db.users.update_one(
        {"email": user_email},
        {"$set": {"google_access_token": request.access_token}}
    )

    try:
        # Fetch email list from Gmail API
        async with httpx.AsyncClient() as client:
            # Get message IDs
            list_resp = await client.get(
                "https://gmail.googleapis.com/gmail/v1/users/me/messages",
                headers={"Authorization": f"Bearer {request.access_token}"},
                params={
                    "maxResults": request.max_results,
                    "q": "in:inbox"
                }
            )

            if list_resp.status_code == 401:
                raise HTTPException(
                    status_code=401,
                    detail="Google access token expired. Please re-authenticate."
                )
            if list_resp.status_code != 200:
                raise HTTPException(
                    status_code=502,
                    detail=f"Gmail API error: {list_resp.text}"
                )

            messages_list = list_resp.json().get("messages", [])

            synced_emails = []
            new_emails_for_analysis = []

            for msg_meta in messages_list:
                msg_id = msg_meta["id"]

                # Skip if already synced
                existing = await db.emails.find_one({
                    "user_id": user_id,
                    "gmail_id": msg_id
                })
                if existing:
                    synced_emails.append(SyncedEmail(
                        gmail_id=existing["gmail_id"],
                        subject=existing["subject"],
                        sender=existing["sender"],
                        snippet=existing["snippet"],
                        body=existing.get("body", "")[:200],
                        links=existing.get("links", []),
                        internal_date=str(existing["internal_date"]),
                        risk_score=existing.get("risk_score"),
                        verdict=existing.get("verdict")
                    ))
                    continue

                # Fetch full message
                msg_resp = await client.get(
                    f"https://gmail.googleapis.com/gmail/v1/users/me/messages/{msg_id}",
                    headers={"Authorization": f"Bearer {request.access_token}"},
                    params={"format": "full"}
                )

                if msg_resp.status_code != 200:
                    continue

                msg_data = msg_resp.json()
                payload = msg_data.get("payload", {})
                headers = {
                    h["name"].lower(): h["value"]
                    for h in payload.get("headers", [])
                }

                subject = headers.get("subject", "(No Subject)")
                sender = headers.get("from", "Unknown")
                snippet = msg_data.get("snippet", "")
                internal_date = datetime.fromtimestamp(
                    int(msg_data.get("internalDate", 0)) / 1000
                )

                # Extract body
                body = extract_body_from_payload(payload)
                links = extract_links(body)

                # Store in MongoDB
                email_doc = {
                    "user_id": user_id,
                    "gmail_id": msg_id,
                    "subject": subject,
                    "sender": sender,
                    "snippet": snippet,
                    "body": body,
                    "links": links,
                    "internal_date": internal_date,
                    "is_analyzed": False,
                    "synced_at": datetime.utcnow()
                }

                await db.emails.insert_one(email_doc)
                new_emails_for_analysis.append(email_doc)

                synced_emails.append(SyncedEmail(
                    gmail_id=msg_id,
                    subject=subject,
                    sender=sender,
                    snippet=snippet,
                    body=body[:200],
                    links=links,
                    internal_date=str(internal_date)
                ))

        # Trigger analysis in background
        threats_found = 0
        if new_emails_for_analysis:
            from app.services.analyzer import analyze_email_batch
            background_tasks.add_task(
                analyze_email_batch,
                new_emails_for_analysis,
                user_id
            )

        return SyncResponse(
            synced_count=len(synced_emails),
            analyzed_count=len(new_emails_for_analysis),
            threats_found=threats_found,
            emails=synced_emails
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gmail sync failed: {str(e)}")


@router.get("/gmail/emails")
async def get_synced_emails(
    background_tasks: BackgroundTasks,
    limit: int = 600,
    current_user=Depends(get_current_user)
):
    """Get user's synced emails with analysis results."""
    db = get_db()
    user_id = str(current_user["_id"])

    # Auto-seed condition: if user has no emails, let's bootstrap them with 25 random mock emails 
    # to show off the system working immediately ("plenty of emails in inbox")
    count_check = await db.emails.count_documents({"user_id": user_id})
    if count_check == 0:
        new_docs = []
        import os, json
        dataset_to_use = MOCK_EMAIL_DATASET
        try:
            enron_path = os.path.join(os.path.dirname(__file__), "..", "..", "services", "enron_emails.json")
            if os.path.exists(enron_path):
                with open(enron_path, "r", encoding="utf-8") as f:
                    dataset_to_use = json.load(f)
        except Exception:
            pass
        sampled_emails = dataset_to_use[:min(550, len(dataset_to_use))]
        for mock_email in sampled_emails:
            msg_id = f"sim-{uuid.uuid4().hex[:12]}"
            email_doc = {
                "user_id": user_id,
                "gmail_id": msg_id,
                "subject": mock_email["subject"],
                "sender": mock_email["sender"],
                "snippet": mock_email["snippet"],
                "body": mock_email["body"],
                "links": mock_email.get("links", []),
                "internal_date": datetime.utcnow() - timedelta(minutes=random.randint(1, 1440)),
                "is_analyzed": False,
                "synced_at": datetime.utcnow()
            }
            new_docs.append(email_doc)
            
        if new_docs:
            await db.emails.insert_many(new_docs)
            from app.services.analyzer import analyze_email_batch
            background_tasks.add_task(analyze_email_batch, new_docs, user_id)

    cursor = db.emails.find(
        {"user_id": user_id}
    ).sort("internal_date", -1).limit(limit)

    emails = []
    async for email in cursor:
        emails.append({
            "id": str(email["_id"]),
            "gmail_id": email["gmail_id"],
            "subject": email["subject"],
            "sender": email["sender"],
            "snippet": email["snippet"],
            "body": email.get("body", ""),
            "links": email.get("links", []),
            "internal_date": str(email["internal_date"]),
            "is_analyzed": email.get("is_analyzed", False),
            "risk_score": email.get("risk_score"),
            "verdict": email.get("verdict")
        })

    return {"emails": emails, "count": len(emails)}


@router.post("/gmail/simulate-stream", response_model=SyncedEmail)
async def simulate_stream(
    background_tasks: BackgroundTasks,
    current_user=Depends(get_current_user)
):
    """
    Simulate receiving a new email in real-time.
    Pulls a random email from the mock dataset, injects it into MongoDB,
    and runs the analysis pipeline.
    """
    db = get_db()
    user_id = str(current_user["_id"])
    
    import os, json
    dataset_to_use = MOCK_EMAIL_DATASET
    try:
        enron_path = os.path.join(os.path.dirname(__file__), "..", "..", "services", "enron_emails.json")
        if os.path.exists(enron_path):
            with open(enron_path, "r", encoding="utf-8") as f:
                dataset_to_use = json.load(f)
    except Exception:
        pass
    mock_email = random.choice(dataset_to_use)
    msg_id = f"sim-{uuid.uuid4().hex[:12]}"
    
    email_doc = {
        "user_id": user_id,
        "gmail_id": msg_id,
        "subject": mock_email["subject"],
        "sender": mock_email["sender"],
        "snippet": mock_email["snippet"],
        "body": mock_email["body"],
        "links": mock_email.get("links", []),
        "internal_date": datetime.utcnow(),
        "is_analyzed": False,
        "synced_at": datetime.utcnow()
    }
    
    await db.emails.insert_one(email_doc)
    
    # Trigger analysis in background
    from app.services.analyzer import analyze_email_batch
    background_tasks.add_task(
        analyze_email_batch,
        [email_doc],
        user_id
    )
    
    return SyncedEmail(
        gmail_id=msg_id,
        subject=mock_email["subject"],
        sender=mock_email["sender"],
        snippet=mock_email["snippet"],
        body=mock_email["body"][:200],
        links=mock_email.get("links", []),
        internal_date=str(email_doc["internal_date"])
    )


# ─── Update Google Access Token ──────────────────────────────
class UpdateTokenRequest(BaseModel):
    access_token: str


@router.post("/gmail/update-token")
async def update_gmail_token(
    request: UpdateTokenRequest,
    current_user=Depends(get_current_user)
):
    """
    Store or refresh the user's Google access token (with Gmail scope).
    Called by the mobile app after the incremental OAuth grant for Gmail.
    """
    db = get_db()
    await db.users.update_one(
        {"email": current_user["email"]},
        {"$set": {"google_access_token": request.access_token}}
    )
    return {"status": "ok", "message": "Gmail access token updated"}
