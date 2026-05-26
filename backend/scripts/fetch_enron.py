import urllib.request
import json
import os

def fetch_enron():
    emails = []
    # Using pietrolesci/enron_spam which has subject and text
    for offset in range(0, 600, 100):
        url = f"https://datasets-server.huggingface.co/rows?dataset=pietrolesci%2Fenron_spam&config=enron_spam&split=train&offset={offset}&length=100"
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as response:
                data = json.loads(response.read().decode('utf-8'))
                for row_data in data.get('rows', []):
                    content = row_data['row']
                    subject = content.get("subject", "No Subject")
                    text = content.get("text", "")
                    
                    # Ensure it's not totally empty
                    if not subject and not text:
                        continue
                        
                    emails.append({
                        "subject": subject if subject else "No Subject",
                        "sender": "enron.employee@enron.com" if content.get("label") == 0 else "unknown@external.com",
                        "snippet": text[:150].replace('\n', ' ').strip(),
                        "body": text,
                        "links": []
                    })
        except Exception as e:
            print(f"Error fetching offset {offset}: {e}")
            break
            
        if len(emails) >= 550:
            break

    emails = emails[:550]
    print(f"Successfully fetched {len(emails)} emails")
    
    # Save it to app/services/enron_emails.json
    out_path = os.path.join(os.path.dirname(__file__), "..", "app", "services", "enron_emails.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(emails, f, indent=2)
    print(f"Saved to {out_path}")

if __name__ == "__main__":
    fetch_enron()
