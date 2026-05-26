from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, timedelta
from jose import JWTError, jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from passlib.context import CryptContext
import httpx

from app.core.config import get_settings
from app.core.database import get_db
from app.core.models import UserResponse, TokenResponse

router = APIRouter()
security = HTTPBearer()
settings = get_settings()

# ─── Schemas ─────────────────────────────────────────────────
class UserInfoPayload(BaseModel):
    """Inline user info passed from the web OAuth flow (no id_token available)."""
    email: str
    name: str
    picture: str = ""


class GoogleAuthRequest(BaseModel):
    id_token: Optional[str] = None          # Native flow: Google ID token
    access_token: Optional[str] = None      # Both flows: Google access token
    user_info: Optional[UserInfoPayload] = None  # Web flow only: pre-fetched profile
    expo_push_token: Optional[str] = None


class EmailRegisterRequest(BaseModel):
    email: str
    password: str
    name: Optional[str] = None


class EmailLoginRequest(BaseModel):
    email: str
    password: str


class PushTokenRequest(BaseModel):
    expo_push_token: str


# ─── Password Hashing ─────────────────────────────────────────
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


# ─── JWT Helpers ─────────────────────────────────────────────
def create_jwt_token(user_email: str) -> str:
    """Create a JWT token for the authenticated user."""
    expire = datetime.utcnow() + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    payload = {
        "sub": user_email,
        "exp": expire,
        "iat": datetime.utcnow()
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Dependency: Extract and verify user from JWT token."""
    token = credentials.credentials
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        email = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    db = get_db()
    user = await db.users.find_one({"email": email})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")

    return user


# ─── Google OAuth Helpers ─────────────────────────────────────
async def _verify_via_id_token(id_token: str, client_id: str) -> dict:
    """
    Verify a Google ID token and return the user profile dict.
    Used in the native (iOS/Android) sign-in flow.
    """
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"https://oauth2.googleapis.com/tokeninfo?id_token={id_token}"
        )

    if resp.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid Google ID token")

    data = resp.json()

    # Validate audience matches our client ID (skip in dev if not set)
    if client_id and data.get("aud") != client_id:
        raise HTTPException(status_code=401, detail="Token not intended for this application")

    return {
        "email": data.get("email", ""),
        "name": data.get("name", data.get("email", "")),
        "picture": data.get("picture", ""),
        "google_id": data.get("sub", ""),
    }


async def _verify_via_access_token(access_token: str) -> dict:
    """
    Fetch the user profile using an access_token via Google's userinfo endpoint.
    Used in the web sign-in flow where id_token is not returned.
    """
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )

    if resp.status_code == 401:
        raise HTTPException(status_code=401, detail="Google access token is invalid or expired")
    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Google userinfo error: {resp.text}")

    data = resp.json()
    return {
        "email": data.get("email", ""),
        "name": data.get("name", data.get("email", "")),
        "picture": data.get("picture", ""),
        "google_id": data.get("sub", ""),
    }


# ─── Endpoints ───────────────────────────────────────────────
@router.post("/auth/google", response_model=TokenResponse)
async def google_login(request: GoogleAuthRequest):
    """
    Authenticate user with Google OAuth.

    Supports two flows:
    - Native (iOS/Android): id_token is present → verify via tokeninfo endpoint
    - Web (Expo browser):   id_token is null     → use access_token + userinfo endpoint
                            OR use pre-fetched user_info from the client
    """
    try:
        # ── Determine which verification path to use ──────────
        if request.id_token:
            # Native flow
            profile = await _verify_via_id_token(request.id_token, settings.GOOGLE_CLIENT_ID)

        elif request.user_info:
            # Web flow — client already fetched user info via Google.getUserAsync()
            profile = {
                "email": request.user_info.email,
                "name": request.user_info.name,
                "picture": request.user_info.picture,
                "google_id": "",
            }
            # Optionally verify the access_token is still valid
            if request.access_token:
                try:
                    fetched = await _verify_via_access_token(request.access_token)
                    # Trust fetched email over client-supplied one
                    profile["email"] = fetched["email"] or profile["email"]
                    profile["google_id"] = fetched.get("google_id", "")
                except HTTPException:
                    pass  # Keep user_info as-is if token check fails

        elif request.access_token:
            # Web fallback — no user_info, verify directly via userinfo endpoint
            profile = await _verify_via_access_token(request.access_token)

        else:
            raise HTTPException(
                status_code=400,
                detail="Must provide id_token, access_token, or user_info"
            )

        user_email = profile["email"]
        user_name = profile["name"]
        user_picture = profile["picture"]
        google_id = profile.get("google_id", "")

        if not user_email:
            raise HTTPException(status_code=400, detail="Email not found in Google profile")

        db = get_db()

        # Upsert user in MongoDB
        update_data: dict = {
            "$set": {
                "email": user_email,
                "name": user_name,
                "picture": user_picture,
                "last_login": datetime.utcnow(),
            },
            "$setOnInsert": {
                "created_at": datetime.utcnow()
            }
        }
        if google_id:
            update_data["$set"]["google_id"] = google_id
        if request.access_token:
            update_data["$set"]["google_access_token"] = request.access_token
        if request.expo_push_token:
            update_data["$set"]["expo_push_token"] = request.expo_push_token

        await db.users.update_one(
            {"email": user_email},
            update_data,
            upsert=True
        )

        jwt_token = create_jwt_token(user_email)

        return TokenResponse(
            access_token=jwt_token,
            user=UserResponse(
                email=user_email,
                name=user_name,
                picture=user_picture
            )
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Authentication failed: {str(e)}")


@router.get("/auth/me", response_model=UserResponse)
async def get_profile(current_user=Depends(get_current_user)):
    """Get the authenticated user's profile."""
    return UserResponse(
        email=current_user["email"],
        name=current_user["name"],
        picture=current_user.get("picture")
    )


@router.post("/auth/push-token")
async def register_push_token(request: PushTokenRequest, current_user=Depends(get_current_user)):
    """Register an Expo push notification token for the user."""
    db = get_db()
    await db.users.update_one(
        {"email": current_user["email"]},
        {"$set": {"expo_push_token": request.expo_push_token}}
    )
    return {"status": "ok", "message": "Push token registered"}


# ─── Email/Password Auth ─────────────────────────────────────
@router.post("/auth/register", response_model=TokenResponse)
async def register_with_email(request: EmailRegisterRequest):
    """Register a new user with email and password."""
    db = get_db()

    existing = await db.users.find_one({"email": request.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    display_name = request.name or request.email.split("@")[0]
    hashed_pw = hash_password(request.password)

    user_doc = {
        "email": request.email,
        "name": display_name,
        "picture": "",
        "hashed_password": hashed_pw,
        "auth_provider": "email",
        "created_at": datetime.utcnow(),
        "last_login": datetime.utcnow(),
    }
    await db.users.insert_one(user_doc)

    jwt_token = create_jwt_token(request.email)
    return TokenResponse(
        access_token=jwt_token,
        user=UserResponse(email=request.email, name=display_name, picture="")
    )


@router.post("/auth/login", response_model=TokenResponse)
async def login_with_email(request: EmailLoginRequest):
    """Log in with email and password."""
    db = get_db()

    user = await db.users.find_one({"email": request.email})
    if not user or not user.get("hashed_password"):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(request.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    await db.users.update_one(
        {"email": request.email},
        {"$set": {"last_login": datetime.utcnow()}}
    )

    jwt_token = create_jwt_token(request.email)
    return TokenResponse(
        access_token=jwt_token,
        user=UserResponse(
            email=user["email"],
            name=user["name"],
            picture=user.get("picture", "")
        )
    )
