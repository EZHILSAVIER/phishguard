from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import get_settings

settings = get_settings()

# MongoDB async client
client: AsyncIOMotorClient = None
db = None


async def connect_to_mongo():
    """Connect to MongoDB on app startup."""
    global client, db
    print(f"🔌 Connecting to MongoDB at {settings.MONGODB_URL}...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DB_NAME]

    # Create indexes for performance
    await db.users.create_index("email", unique=True)
    await db.emails.create_index([("user_id", 1), ("gmail_id", 1)], unique=True)
    await db.scan_results.create_index("email_id")
    await db.notifications.create_index([("user_id", 1), ("read", 1)])

    print(f"✅ Connected to MongoDB database: {settings.DB_NAME}")


async def close_mongo_connection():
    """Close MongoDB connection on app shutdown."""
    global client
    if client:
        client.close()
        print("🔌 MongoDB connection closed.")


def get_db():
    """Get database instance."""
    return db
