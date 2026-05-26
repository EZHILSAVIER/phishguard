from fastapi import APIRouter
from app.core.i18n import awareness_engine
import httpx
from datetime import datetime, timedelta
from app.core.config import get_settings

router = APIRouter()

_VIDEO_CACHE = {}
_CACHE_TTL = timedelta(hours=12)

_FALLBACK_VIDEOS = {
    'English': [
        { 'id': 'XBkzBrXlle0', 'title': 'Phishing Explained In 6 Minutes | What Is A Phishing Attack? | Phishing Attack | Simplilearn' },
        { 'id': 'WNVTGTrWcvw', 'title': 'Phishing - A game of deception - Cyber security awareness video - Security Quotient' },
        { 'id': 'daV3thmt6Gg', 'title': 'Phishing Fraud | Cyber Security Awareness' },
        { 'id': 'qdpReVgpQhc', 'title': 'What is Phishing and How to Protect Yourself from it?  | GoldPhish' },
        { 'id': 'dGEdc8mVc5E', 'title': 'Phishing, Vishing, and SMiShing |Phishing attacks |Cyber security awareness video |Security Quotient' },
        { 'id': '00hpRjfbM0A', 'title': 'Cyber Security Awareness: Malware & Spear Phishing' },
        { 'id': 'Y7zNlEMDmI4', 'title': 'What is phishing? Learn how this attack works' },
    ],
    'Hindi': [
        { 'id': '5yfbcQw0hLY', 'title': 'Phishing Attack | Cybersecurity | Ethical Hacking' },
        { 'id': 'ObNNRJhkND4', 'title': 'What is Phishing attack | Types of Phishing | How to prevent phishing | Explained in Hindi' },
        { 'id': '8hFd8lavoTA', 'title': 'What is Security Awareness?  Explained in Hindi | #CyberSecurity #SecurityAwareness2025' },
        { 'id': 'dUDTjmoeEtQ', 'title': '⚠️ What is Phishing? | Simple Explanation in Hindi | Cyber Security Awareness' },
        { 'id': '3xH3opMkyS0', 'title': 'phishing attack - phishing attack explained in hindi |  #phising #cybersecurity  #cyberawareness' },
        { 'id': '2--FvMl_ZbU', 'title': 'Phishing Attack | What is Phishing | Types of Phishing | Phishing in Cyber Security #CyberSecurity' },
        { 'id': '9wlgPRxbpLQ', 'title': 'UGC NET Paper 1 ICT | Phishing vs Smishing vs Vishing | Apni University | By Simran Ma\'am' },
    ],
    'Tamil': [
        { 'id': 'cJJkamsHEzA', 'title': 'Phishing | Types of Phishing | How to prevent it ? | Explained | Learn It In Tamil | தமிழ்' },
        { 'id': 'b3rrIrogqzs', 'title': 'Learning - What is phishing? (தமிழ்) | cybersecurity awareness | cyber attacks | scam @ITthamizha' },
        { 'id': 'W5azecLXhWU', 'title': 'PHISHING Attacks Explained in Tamil ! | Cyber Infoverse' },
        { 'id': 'qwBA-a2tDV4', 'title': '📧 What is Phishing Attack ? How to Detect  Phishing Emails Easily🔍|TAMIL |@Kathuka neraya irukku' },
        { 'id': '0TKXqJVTcZs', 'title': '🛡️ Types of Phishing Attacks & Prevention Tips🚨 |TAMIL |@Kathuka neraya irukku' },
        { 'id': 'EjY26pq9yME', 'title': 'Mastering Phishing Email Analysis: Incident Response' },
        { 'id': 'gSQgbCo6PAg', 'title': 'Phishing Attack' },
    ],
    'Telugu': [
        { 'id': 'dn3Xy4DPxt0', 'title': 'What is PHISHING ? Explained! in telugu | Hacking report #3 | courseera! telugu' },
        { 'id': 'fiHSh1hIBXs', 'title': 'Phishing Attack Practica In Telugu | Voice Of Telugu - Ethical Hacking' },
        { 'id': 'st1PQChPUac', 'title': 'what is social engineering | phishing cyber threat.? | voice of telugu - ethical hacking' },
        { 'id': 'DpJhWnJ6VZU', 'title': 'E-mail Investigation | Phishing Attack | Cyber Security | Email Security | SPF | DKIM | DMARC|Telugu' },
        { 'id': 'gSQgbCo6PAg', 'title': 'Phishing Attack' },
        { 'id': 'x88AqMmY3O0', 'title': 'A Cyber Security Guideline to Companies - Phishing | Part - 4 | Cyber Security Telugu | Raju K' },
        { 'id': 'G6M2v6F6lCY', 'title': 'Beware of Quishing #cybersecurity #socanalyst #telugu #phishing #email #qrcode #digitalarrest #yt' },
    ],
    'Kannada': [
        { 'id': 'Mz8gG1tNEeU', 'title': 'Phishing Attack explained in kannada(Phishing Attack ಬಗೆಗಿನ ಮಾಹಿತಿ)' },
        { 'id': 'UvzWUKqTGkk', 'title': 'Phishing in ethical hacking kannada | ಫಿಶಿಂಗ್ ಎಂದರೇನು | Cyber security' },
        { 'id': 'gSQgbCo6PAg', 'title': 'Phishing Attack' },
        { 'id': 'daV3thmt6Gg', 'title': 'Phishing Fraud | Cyber Security Awareness' },
        { 'id': '889Q4DUUWyU', 'title': 'Phishing simulations (Google, LUCY and GoPhish) / Cybersecurity Lab Experiment-3 VTU' },
        { 'id': 'hR7brCl9ACw', 'title': 'Cybersecurity awareness : Phishing, cybercriminals purposes' },
        { 'id': 'XBkzBrXlle0', 'title': 'Phishing Explained In 6 Minutes | What Is A Phishing Attack? | Phishing Attack | Simplilearn' },
    ]
}

@router.get("/education/explain")
async def get_explanation(lang: str = "en", attack_type: str = "general"):
    """
    Get educational content in the specified language.
    """
    return awareness_engine.get_explanation(lang, attack_type)

@router.get("/education/videos")
async def get_videos(language: str = "English"):
    """
    Fetch trending cybersecurity videos from YouTube in the specified language.
    Uses in-memory caching to avoid depleting the YouTube API quota.
    """
    if language in _VIDEO_CACHE:
        cache_time, data = _VIDEO_CACHE[language]
        if datetime.utcnow() - cache_time < _CACHE_TTL:
            return data

    settings = get_settings()
    api_key = settings.GOOGLE_API_KEY
    if not api_key:
        print("⚠️ No GOOGLE_API_KEY found, returning fallback video list.")
        return _FALLBACK_VIDEOS.get(language, _FALLBACK_VIDEOS['English'])

    lang_map = {
        "English": ("en", "US"),
        "Hindi": ("hi", "IN"),
        "Tamil": ("ta", "IN"),
        "Telugu": ("te", "IN"),
        "Kannada": ("kn", "IN")
    }
    lang_code, region_code = lang_map.get(language, ("en", "US"))

    # For strict date ordering, YT API sometimes ignores language. 
    # Switching order back to relevance while injecting strict region & language codes ensures quality translations!
    query = f"phishing attack cyber security awareness" # Removed explicit language word from query to let relevanceLanguage do the lifting
    url = "https://www.googleapis.com/youtube/v3/search"
    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": 10,
        "key": api_key,
        "order": "relevance", 
        "relevanceLanguage": lang_code,
        "regionCode": region_code
    }
    
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(url, params=params)
            if resp.status_code == 200:
                data = resp.json()
                videos = []
                for item in data.get("items", []):
                    videos.append({
                        "id": item["id"]["videoId"],
                        "title": item["snippet"]["title"].replace("&quot;", "'").replace("&#39;", "'").replace("&amp;", "&"),
                        "publishedAt": item["snippet"].get("publishedAt"),
                        "channelTitle": item["snippet"].get("channelTitle")
                    })
                _VIDEO_CACHE[language] = (datetime.utcnow(), videos)
                return videos
            else:
                print(f"⚠️ YouTube API error (status {resp.status_code}):", resp.text)
                return _FALLBACK_VIDEOS.get(language, _FALLBACK_VIDEOS['English'])
    except Exception as e:
        print("⚠️ YouTube fetch failed:", e)
        return _FALLBACK_VIDEOS.get(language, _FALLBACK_VIDEOS['English'])
