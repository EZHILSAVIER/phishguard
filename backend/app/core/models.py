from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


# ─── User Models ─────────────────────────────────────────────
class UserDB(BaseModel):
    email: str
    name: str
    picture: Optional[str] = None
    google_id: Optional[str] = None
    google_access_token: Optional[str] = None
    google_refresh_token: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: datetime = Field(default_factory=datetime.utcnow)
    expo_push_token: Optional[str] = None


class UserResponse(BaseModel):
    email: str
    name: str
    picture: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ─── Email Models ────────────────────────────────────────────
class EmailDB(BaseModel):
    user_id: str
    gmail_id: str
    subject: str
    sender: str
    snippet: str
    body: str
    links: List[str] = []
    internal_date: datetime
    is_analyzed: bool = False
    risk_score: Optional[int] = None
    verdict: Optional[str] = None
    synced_at: datetime = Field(default_factory=datetime.utcnow)


# ─── Scan Result Models ─────────────────────────────────────
class ScanResultDB(BaseModel):
    email_id: str
    user_id: str
    risk_score: int
    verdict: str
    reasons: List[str] = []
    attack_type: Optional[str] = None
    honeypot_analysis: Optional[dict] = None
    scanned_at: datetime = Field(default_factory=datetime.utcnow)


# ─── Notification Models ────────────────────────────────────
class NotificationDB(BaseModel):
    user_id: str
    title: str
    message: str
    risk_score: int
    email_id: Optional[str] = None
    email_subject: Optional[str] = None
    read: bool = False
    xai_explanation: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class NotificationResponse(BaseModel):
    id: str
    title: str
    message: str
    risk_score: int
    email_subject: Optional[str] = None
    read: bool
    xai_explanation: Optional[str] = None
    created_at: datetime
