from fastapi import APIRouter, HTTPException, Depends
from typing import List
from bson import ObjectId

from app.api.endpoints.auth import get_current_user
from app.core.database import get_db
from app.core.models import NotificationResponse

router = APIRouter()


@router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(
    unread_only: bool = False,
    limit: int = 50,
    current_user=Depends(get_current_user)
):
    """Get user's notifications, sorted by most recent."""
    db = get_db()
    user_id = str(current_user["_id"])

    query = {"user_id": user_id}
    if unread_only:
        query["read"] = False

    cursor = db.notifications.find(query).sort("created_at", -1).limit(limit)

    notifications = []
    async for notif in cursor:
        notifications.append(NotificationResponse(
            id=str(notif["_id"]),
            title=notif["title"],
            message=notif["message"],
            risk_score=notif["risk_score"],
            email_subject=notif.get("email_subject"),
            read=notif.get("read", False),
            xai_explanation=notif.get("xai_explanation"),
            created_at=notif["created_at"]
        ))

    return notifications


@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user=Depends(get_current_user)
):
    """Mark a notification as read."""
    db = get_db()
    user_id = str(current_user["_id"])

    try:
        result = await db.notifications.update_one(
            {
                "_id": ObjectId(notification_id),
                "user_id": user_id
            },
            {"$set": {"read": True}}
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID")

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")

    return {"status": "ok"}


@router.put("/notifications/read-all")
async def mark_all_read(current_user=Depends(get_current_user)):
    """Mark all notifications as read."""
    db = get_db()
    user_id = str(current_user["_id"])

    await db.notifications.update_many(
        {"user_id": user_id, "read": False},
        {"$set": {"read": True}}
    )

    return {"status": "ok"}


@router.get("/notifications/count")
async def get_unread_count(current_user=Depends(get_current_user)):
    """Get count of unread notifications."""
    db = get_db()
    user_id = str(current_user["_id"])

    count = await db.notifications.count_documents({
        "user_id": user_id,
        "read": False
    })

    return {"unread_count": count}
