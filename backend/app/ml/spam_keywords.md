# Spam and Phishing Detection Keywords

This file contains the hardcoded keywords used by the heuristic engine in `phishing_detector.py` to identify potential social engineering attacks, categorize them, and adjust the email's risk score.

## 1. Fear/Intimidation Keywords (Urgency)
These keywords are used to create a false sense of urgency or panic, coercing the user into taking immediate action without thinking.

- urgent
- terminate
- suspend
- unauthorized
- verify immediately

*Impact: Increases risk score to a minimum of 30. Triggers "Social Engineering: Fear/Intimidation" attack type flag.*

## 2. Authority/Impersonation Keywords
These keywords represent attempts to spoof authoritative figures or departments within an organization to gain the user's trust or compel compliance.

- ceo
- admin
- hr department
- security team

*Impact: If found in the sender field (and not originating from `@company.com`), adds 40 to the risk score. Triggers "Impersonation" attack type flag.*

## 3. Trust/Lure Keywords (Greed)
These keywords appeal to the user's greed or curiosity by promising a fake reward, prize, or unexpected benefit.

- prize
- winner
- reward
- refund
- gift

*Impact: Increases risk score to a minimum of 20. Triggers "Social Engineering: Lure/Greed" attack type flag.*

---
**Note:** In addition to these static keywords, the ML model dynamically identifies suspicious terms based on their TF-IDF weight and uses Explainable AI (LIME) to highlight them dynamically per email.
