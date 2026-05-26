import json
import os

def fetch_enron():
    print("Loading datasets library...")
    from datasets import load_dataset
    
    print("Loading SetFit/enron_spam dataset...")
    # This dataset contains subject and text for Enron emails
    dataset = load_dataset("SetFit/enron_spam", split="train")
    
    emails = []
    # Take the first 550 emails
    for i, row in enumerate(dataset):
        if i >= 550:
            break
            
        subject = row.get("subject", "No Subject")
        text = row.get("text", "")
        label = row.get("label", 0)  # 0 is ham, 1 is spam typically
        
        emails.append({
            "subject": subject if subject and str(subject).strip() != "nan" else "No Subject",
            "sender": "enron.employee@enron.com" if label == 0 else "unknown@external.com",
            "snippet": str(text)[:150].replace('\n', ' ').strip(),
            "body": str(text),
            "links": []
        })
        
    print(f"Successfully fetched {len(emails)} emails")
    
    # Save it to app/services/enron_emails.json
    out_path = os.path.join(os.path.dirname(__file__), "..", "app", "services", "enron_emails.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(emails, f, indent=2)
    print(f"Saved to {out_path}")

if __name__ == "__main__":
    fetch_enron()
