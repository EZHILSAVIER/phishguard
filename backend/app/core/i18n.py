from typing import Dict

class EducationModule:
    def __init__(self):
        self.content = {
            "en": {
                "phishing_alert": "⚠️ Warning: This link looks unsafe.",
                "explanation": "Phishers try to trick you into giving up your password. This site pretends to be legitimate but is hosted on a suspicious server.",
                "social_engineering": "They are using 'urgency' to make you panic. Real banks never ask for passwords via email."
            },
            "hi": {
                "phishing_alert": "⚠️ चेतावनी: यह लिंक असुरक्षित लग रहा है।",
                "explanation": "फिशर आपको अपना पासवर्ड देने के लिए चाल चलने की कोशिश कर रहे हैं। यह साइट असली होने का दिखावा करती है लेकिन एक संदिग्ध सर्वर पर होस्ट की गई है।",
                "social_engineering": "वे आपको घबराने के लिए 'तात्कालिकता' (urgency) का उपयोग कर रहे हैं। असली बैंक कभी भी ईमेल के माध्यम से पासवर्ड नहीं मांगते।"
            }
        }

    def get_explanation(self, language: str, attack_type: str) -> Dict[str, str]:
        lang_data = self.content.get(language, self.content["en"])
        
        return {
            "title": lang_data["phishing_alert"],
            "body": lang_data["explanation"],
            "tip": lang_data["social_engineering"]
        }

awareness_engine = EducationModule()
