MOCK_EMAIL_DATASET = [
    # Spam / Malicious - Phishing
    {
        "subject": "Action Required: Verify Your PayPal Account",
        "sender": "service@paypal-security-update.com",
        "snippet": "We detected unusual activity on your PayPal account. Please verify your identity.",
        "body": "Dear Customer, \n\nWe detected unusual activity on your PayPal account. Please verify your identity by clicking the link below:\n\nhttp://paypal-security-auth.net/login\n\nFailure to do so will result in account suspension.\n\nThanks,\nPayPal Support",
        "links": ["http://paypal-security-auth.net/login"]
    },
    {
        "subject": "URGENT: Your Apple account has been compromised",
        "sender": "admin@apple-support-alert.com",
        "snippet": "Someone accessed your Apple ID from Russia. Click here to secure your account immediately.",
        "body": "Dear Customer,\n\nYour Apple ID was used to sign in to a new device in Russia.\n\nIf this was not you, please secure your account by navigating to the following link:\nhttps://apple-id-verify.co/secure\n\nThank you,\nApple Security",
        "links": ["https://apple-id-verify.co/secure"]
    },
    {
        "subject": "You've won a $1,000 Amazon Gift Card!",
        "sender": "rewards@amazon-prizes-daily.org",
        "snippet": "Congratulations! You have been selected to receive a $1,000 Amazon Gift Card.",
        "body": "Congratulations!\n\nYou have been specially selected to receive a $1,000 Amazon Gift Card. To claim your prize, please fill out the shipping details at the link below:\n\nhttp://claim-your-amazon-prize-now.com/gift\n\nHurry, this offer expires in 24 hours!\n\nBest,\nAmazon Rewards Team",
        "links": ["http://claim-your-amazon-prize-now.com/gift"]
    },
    {
        "subject": "Document Shared: Q4 Financial Report.pdf",
        "sender": "hr-updates@company-internal-doc.com",
        "snippet": "A new important document has been shared with you via OneDrive.",
        "body": "Hello,\n\nA new document 'Q4 Financial Report.pdf' has been shared with you securely. Please log in with your corporate credentials to view it: \n\nhttps://onedrive-secure-login-portal.net/auth\n\nRegards,\nHR Department",
        "links": ["https://onedrive-secure-login-portal.net/auth"]
    },
    {
        "subject": "Final Notice: Unpaid Invoice #99821",
        "sender": "billing@quickbooks-invoice-system.com",
        "snippet": "Your invoice is past due. Please remit payment immediately to avoid service interruption.",
        "body": "Dear Client,\n\nThis is your final notice for Invoice #99821. Your account balance is overdue by 14 days.\nTo avoid immediate suspension of your services, please pay the outstanding amount via our secure billing portal:\n\nhttp://quickbooks-invoice-system.com/pay/99821\n\nRegards,\nBilling Department",
        "links": ["http://quickbooks-invoice-system.com/pay/99821"]
    },
    {
        "subject": "Bank Alert: Suspicious login attempt",
        "sender": "alerts@chase-bank-security.org",
        "snippet": "We blocked a suspicious login attempt on your account.",
        "body": "Dear Customer,\n\nWe recently blocked a login attempt to your online banking from an unrecognized device in China. \nIf this was not you, please click the link below to verify your device and change your password:\n\nhttp://chase-bank-security.org/verify-device\n\nThank you for banking with us,\nSecurity Team",
        "links": ["http://chase-bank-security.org/verify-device"]
    },
    {
        "subject": "Netflix Subscription Expired",
        "sender": "renewals@netfflix-billing.com",
        "snippet": "Your Netflix membership has expired. Update your payment, continue watching.",
        "body": "Hi there,\n\nWe couldn't process your last payment. Your Netflix membership has been paused.\nTo continue enjoying your favorite shows, please update your billing details immediately:\n\nhttps://netfflix-billing.com/update-payment\n\nThe Netflix Team",
        "links": ["https://netfflix-billing.com/update-payment"]
    },
    {
        "subject": "UPS Delivery Failure Notification",
        "sender": "noreply@ups-tracking-notice.com",
        "snippet": "We missed you. Reschedule your delivery today.",
        "body": "Hello,\n\nYour package delivery was unsuccessful today because no one was available to sign for it. \nPlease click the link below to reschedule your delivery or to locate the nearest pickup point:\n\nhttp://ups-tracking-notice.com/reschedule\n\nNote: Packages not claimed within 48 hours will be returned to sender.\n\nUPS Support",
        "links": ["http://ups-tracking-notice.com/reschedule"]
    },
    {
        "subject": "Your Microsoft Office 365 Password Expires Today",
        "sender": "admin@office365-admin-portal.net",
        "snippet": "Action required: Keep your current password or update it now.",
        "body": "User,\n\nYour Office 365 password is set to expire in 2 hours. \nYou can choose to keep your same password or change it by logging into the portal below:\n\nhttp://office365-admin-portal.net/password-reset\n\nFailure to act will result in being locked out of your email.\n\nIT Service Desk",
        "links": ["http://office365-admin-portal.net/password-reset"]
    },
    {
        "subject": "LinkedIn: You appeared in 14 searches this week",
        "sender": "messages@linked-in-network.com",
        "snippet": "See who is looking at your profile.",
        "body": "Hi,\n\nYou appeared in 14 searches this week! People from top companies are looking at your profile.\nClick below to see who viewed your profile and connect with them:\n\nhttp://linked-in-network.com/profile-views\n\nGrow your network today!\nLinkedIn Team",
        "links": ["http://linked-in-network.com/profile-views"]
    },

    # Real / Legitimate - Work & Personal
    {
        "subject": "Your GitHub Copilot subscription",
        "sender": "support@github.com",
        "snippet": "Here is your receipt for your recent GitHub Copilot subscription.",
        "body": "Hi there,\n\nThanks for subscribing to GitHub Copilot! Your receipt is attached and your subscription is now active.\n\nYou can manage your subscription at https://github.com/settings/billing.\n\nThe GitHub Team",
        "links": ["https://github.com/settings/billing"]
    },
    {
        "subject": "Meeting Notes: Q3 Planning",
        "sender": "jane.doe@acmecorp.com",
        "snippet": "Hi team, attached are the notes from today's planning session.",
        "body": "Hi team,\n\nThanks for a great meeting today. You can find the summary and action items in our internal wiki:\nhttps://wiki.acmecorp.com/q3-planning-notes\n\nLet me know if I missed anything.\n\nBest,\nJane",
        "links": ["https://wiki.acmecorp.com/q3-planning-notes"]
    },
    {
        "subject": "Your order #812391 is out for delivery",
        "sender": "shipments@amazon.com",
        "snippet": "Your package will arrive by 8 PM today.",
        "body": "Hello,\n\nGood news! Your order #812391 is out for delivery and will arrive by 8 PM today.\n\nYou can track your package here:\nhttps://www.amazon.com/progress-tracker/812391\n\nThanks for shopping with Amazon!",
        "links": ["https://www.amazon.com/progress-tracker/812391"]
    },
    {
        "subject": "Welcome to Phishing Detection System!",
        "sender": "noreply@phishing-detect.io",
        "snippet": "We are glad to have you on board.",
        "body": "Hi there,\n\nWelcome to the Phishing Detection System! We're thrilled to help you keep your inbox safe from cyber threats. \n\nGet started by connecting your Gmail account in the app.\n\nStay safe,\nThe Team",
        "links": []
    },
    {
        "subject": "New login to your Google Account on Windows",
        "sender": "no-reply@accounts.google.com",
        "snippet": "We noticed a new login to your Google Account.",
        "body": "Hi,\n\nYour Google Account was just signed in to from a new Windows device. You're getting this email to make sure that it was you.\nIf this was you, you don't need to do anything. If not, please review your account activity at https://myaccount.google.com/notifications\n\nThe Google Accounts Team",
        "links": ["https://myaccount.google.com/notifications"]
    },
    {
        "subject": "Flight Confirmation: SFO to JFK",
        "sender": "reservations@flight-booking.com",
        "snippet": "Your flight is confirmed for tomorrow at 8:00 AM.",
        "body": "Hello,\n\nYour flight from SFO to JFK is confirmed. Your confirmation number is XYZ123.\nPlease check in 24 hours before your flight at https://flight-booking.com/check-in/XYZ123\n\nSafe travels!\nFlight Booking Team",
        "links": ["https://flight-booking.com/check-in/XYZ123"]
    },
    {
        "subject": "Your Uber receipt for a ride on Tuesday evening",
        "sender": "receipts@uber.com",
        "snippet": "Total: $15.42. View your receipt.",
        "body": "Total: $15.42\nYour ride on Tuesday evening was completed successfully.\nYou rode with John in a Toyota Camry. \nRate your driver and leave a tip in the app: https://uber.com/receipt/998822\n\nUber Technologies Inc.",
        "links": ["https://uber.com/receipt/998822"]
    },
    {
        "subject": "Upcoming Event Reminder: Doctor's Appointment",
        "sender": "appointments@city-clinic.org",
        "snippet": "Reminder for your appointment on Friday at 2:00 PM.",
        "body": "Dear Patient,\n\nThis is a reminder for your upcoming appointment with Dr. Smith at City Clinic on Friday at 2:00 PM.\nPlease arrive 10 minutes early to fill out any necessary paperwork.\n\nIf you need to reschedule, visit https://city-clinic.org/reschedule\n\nThank you.",
        "links": ["https://city-clinic.org/reschedule"]
    },
    {
        "subject": "Weekly Newsletter: Tech Trends",
        "sender": "newsletter@tech-trends-weekly.com",
        "snippet": "Top 10 AI startups to watch this year.",
        "body": "Welcome to this week's Tech Trends Newsletter!\n\nIn this issue:\n- Top 10 AI startups to watch this year\n- New framework updates released\n- Best practices for cybersecurity\n\nRead the full issue online at https://tech-trends-weekly.com/issue-42\n\nHappy reading!",
        "links": ["https://tech-trends-weekly.com/issue-42"]
    },
    {
        "subject": "Code Review Requested: Fix authentication bug",
        "sender": "notifications@github.com",
        "snippet": "Jane Doe requested your review on PR #452.",
        "body": "Hi,\n\nJane Doe requested your review on Pull Request #452 (Fix authentication bug).\nPlease review the changes here: https://github.com/acmecorp/project/pull/452\n\nThanks,\nGitHub",
        "links": ["https://github.com/acmecorp/project/pull/452"]
    },
    {
        "subject": "Invitation to collaborate on Figma",
        "sender": "invites@figma.com",
        "snippet": "Mark has invited you to edit 'Dashboard Mockups'.",
        "body": "Hi,\n\nMark invited you to edit the 'Dashboard Mockups' file in the AcmeCorp team on Figma.\nClick here to open the file: https://www.figma.com/file/abc1234\n\nCollaborate together seamlessly!\nFigma Team",
        "links": ["https://www.figma.com/file/abc1234"]
    },
    {
        "subject": "Your Spotify Premium Receipt",
        "sender": "no-reply@spotify.com",
        "snippet": "Your monthly subscription payment was successful.",
        "body": "Hello,\n\nWe successfully processed your monthly payment of $9.99 for Spotify Premium.\nKeep listening to all your favorite tracks ad-free!\n\nManage your account at: https://www.spotify.com/account\n\nSpotify",
        "links": ["https://www.spotify.com/account"]
    },
    {
        "subject": "Reminder: Complete your performance review",
        "sender": "hr@workday.com",
        "snippet": "Your self-evaluation is due by this Friday.",
        "body": "Hi Team,\n\nThis is a friendly reminder to complete your Q4 Performance Review self-evaluation by this Friday, Dec 15th.\nYou can log in and complete it here: https://wd5.myworkday.com/acmecorp/login.htm\n\nPlease reach out to HR if you have any questions.\n\nBest,\nHR Operations",
        "links": ["https://wd5.myworkday.com/acmecorp/login.htm"]
    },
    {
        "subject": "You have a new message from Sarah",
        "sender": "notifications@slack.com",
        "snippet": "Sarah sent you a direct message in the #engineering channel.",
        "body": "Hi,\n\nSarah mentioned you in a message on Slack:\n'Hey, can you review the deploy logs when you have a minute?'\n\nReply in Slack: https://slack.com/app_redirect?channel=C12345\n\nSlack Technologies",
        "links": ["https://slack.com/app_redirect?channel=C12345"]
    },
    {
        "subject": "Security Alert: New Sign-in",
        "sender": "security@microsoft.com",
        "snippet": "A new sign-in was detected on your account.",
        "body": "Hello,\n\nWe detected a sign-in from a new device to your Microsoft account.\nIf this was you, you can safely ignore this email.\nIf not, review your recent activity at https://account.live.com/Activity\n\nMicrosoft Security",
        "links": ["https://account.live.com/Activity"]
    },
    {
        "subject": "Your Airbnb reservation is confirmed",
        "sender": "automated@airbnb.com",
        "snippet": "You're all set for your trip to Austin.",
        "body": "Hi,\n\nYour reservation in Austin, TX is confirmed for next month.\nCheck-in details and your host's contact info can be found here: https://www.airbnb.com/trips/v1/987654\n\nHave a great trip!\nAirbnb",
        "links": ["https://www.airbnb.com/trips/v1/987654"]
    },
    {
        "subject": "Delivery update: Signature required",
        "sender": "tracking@fedex.com",
        "snippet": "Your FedEx package requires a signature upon delivery.",
        "body": "Hello,\n\nYour package from Apple Inc. will be delivered tomorrow between 10am and 2pm.\nPlease note that a direct signature is required for delivery.\n\nTrack your package here: https://www.fedex.com/tracking?tracknumbers=123456789\n\nFedEx Express",
        "links": ["https://www.fedex.com/tracking?tracknumbers=123456789"]
    },
    {
        "subject": "Receipt from Apple Services",
        "sender": "no_reply@email.apple.com",
        "snippet": "Receipt for iCloud+ 50GB Storage Plan.",
        "body": "Apple ID: example@apple.com\n\nBilled To: Visa .... 1234\n\niCloud+ with 50GB Storage Plan - $0.99\n\nTo view or manage your subscriptions, go to: https://buy.itunes.apple.com/WebObjects/MZFinance.woa/wa/accountSummary\n\nApple",
        "links": ["https://buy.itunes.apple.com/WebObjects/MZFinance.woa/wa/accountSummary"]
    },
    {
        "subject": "Your weekly screen time summary",
        "sender": "noreply@apple.com",
        "snippet": "Your screen time was up 10% last week.",
        "body": "Weekly Report:\n\nYour average screen time was 4 hours and 15 minutes per day last week, up 10% from the previous week.\nSee more details in Settings > Screen Time on your device.\n\nApple",
        "links": []
    },
    {
        "subject": "Updates to our Terms of Service",
        "sender": "legal@twitter.com",
        "snippet": "We're updating our terms of service and privacy policy.",
        "body": "Hi,\n\nWe are updating our Terms of Service and Privacy Policy to provide more transparency.\nThese changes take effect in 30 days.\nYou can review the updated terms at https://twitter.com/en/tos\n\nThank you,\nTwitter Team",
        "links": ["https://twitter.com/en/tos"]
    }
]
