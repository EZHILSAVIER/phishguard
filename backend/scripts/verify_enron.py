import asyncio
import uuid
import sys
import os

# Adjust sys.path to run inside the backend folder
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_enron_emails():
    import uuid
    with TestClient(app) as client:
        # 1. Register a new user
        test_email = f"test_{uuid.uuid4().hex[:6]}@enrontest.com"
        test_pass = "password123"
        
        print(f"Registering user: {test_email}")
        reg_resp = client.post("/api/v1/auth/register", json={
            "email": test_email,
            "password": test_pass,
            "name": "Enron Tester"
        })
        
        if reg_resp.status_code != 200:
            print(f"Registration failed: {reg_resp.text}")
            return
            
        token = reg_resp.json()["access_token"]
        print("Registered successfully. Token acquired.")
        
        # 2. Call /gmail/emails to auto-seed
        print("Calling /gmail/emails to trigger auto-seeding...")
        headers = {"Authorization": f"Bearer {token}"}
        emails_resp = client.get("/api/v1/gmail/emails?limit=600", headers=headers)
        
        if emails_resp.status_code != 200:
            print(f"Failed to get emails: {emails_resp.text}")
            return
            
        data = emails_resp.json()
        emails = data.get("emails", [])
        count = data.get("count", 0)
        
        print(f"Seed complete. Returned exactly {count} emails.")
        
        # Validate it's from Enron
        if count > 0:
            print("Sample email:")
            sample = emails[0]
            print(f"  Subject: {sample.get('subject')}")
            print(f"  Sender: {sample.get('sender')}")
            print(f"  Snippet: {sample.get('snippet')[:100]}...")
            
            # Verify 550
            if count == 550:
                print("SUCCESS: Exactly 550 emails correctly integrated!")
            else:
                print(f"WARNING: Expected 550, got {count}")
        else:
            print("ERROR: No emails seeded.")

if __name__ == "__main__":
    test_enron_emails()
