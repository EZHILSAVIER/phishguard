from pydantic import BaseModel
from typing import List, Optional
import re

class AnalysisResult(BaseModel):
    risk_score: int
    verdict: str  # "Phishing", "Suspicious", "Benign"
    reasons: List[str]
    attack_type: Optional[str] = None

import pickle
import os
import numpy as np
from lime.lime_text import LimeTextExplainer

class PhishingDetector:
    def __init__(self):
        # Heuristic keywords for social engineering
        self.fear_keywords = ["urgent", "terminate", "suspend", "unauthorized", "verify immediately"]
        self.authority_keywords = ["ceo", "admin", "hr department", "security team"]
        self.trust_keywords = ["prize", "winner", "reward", "refund", "gift"]
        
        # Explainable AI (XAI)
        self.explainer = LimeTextExplainer(class_names=['Safe', 'Phishing'])
        
        # ML Model Loading
        self.model = None
        self.model_path = os.path.join(os.path.dirname(__file__), "models", "phishing_model.pkl")
        self.load_model()
        
    def load_model(self):
        try:
            if os.path.exists(self.model_path):
                with open(self.model_path, "rb") as f:
                    self.model = pickle.load(f)
                print("[INFO] ML Model loaded successfully.")
            else:
                print("[WARN] ML Model not found. Running in Heuristic Mode.")
        except Exception as e:
             print(f"[ERROR] Failed to load ML model: {e}")

    def analyze_email(self, subject: str, body: str, sender: str, urls: List[str]) -> AnalysisResult:
        score = 0
        reasons = []
        attack_type = None

        # combines text for analysis
        text_content = subject + " " + body
        
        # --- ML ANALYSIS (Priority) ---
        if self.model:
            try:
                # Predict probability (0 = Safe, 1 = Phishing)
                # Pipeline handles vectorization automatically
                prob = self.model.predict_proba([text_content])[0][1]
                ml_score = int(prob * 100)
                
                score = ml_score
                if ml_score > 70:
                    reasons.append(f"AI Model detected high probability of phishing ({ml_score}% confidence).")
                    
                    # --- EXPLAINABLE AI (XAI) ---
                    try:
                        # Generate explanation for the prediction
                        exp = self.explainer.explain_instance(
                            text_content, 
                            self.model.predict_proba, 
                            num_features=6
                        )
                        explanation_features = exp.as_list()
                        
                        # Extract features (words) that push toward class 1 (Phishing)
                        suspicious_words = [word for word, weight in explanation_features if weight > 0]
                        
                        if suspicious_words:
                            reasons.append(f"XAI highlights suspicious keywords: {', '.join(suspicious_words)}")
                    except Exception as expl_e:
                        print(f"XAI Explanation failed: {expl_e}")
                        
                elif ml_score > 40:
                     reasons.append("AI Model detected suspicious patterns.")
                
            except Exception as e:
                print(f"ML Prediction failed: {e}")
                # Fallthrough to heuristics on error

        # --- HEURISTIC ANALYSIS (Fallback / Augmentation) ---
        # If no model, or to add specific granular reasons
        
        text_lower = text_content.lower()
        
        if any(w in text_lower for w in self.fear_keywords):
            score = max(score, 30) # Ensure at least 30 if fear present
            if "AI Model" not in str(reasons): # Avoid double counting context if model caught it
                 reasons.append("Contains fear-inducing language (Urgency).")
            attack_type = "Social Engineering: Fear/Intimidation"
            
        if any(w in text_lower for w in self.trust_keywords):
            score = max(score, 20)
            reasons.append("Contains promise of reward (Lure).")
            attack_type = "Social Engineering: Lure/Greed"

        # 2. Sender Analysis
        if "admin" in sender.lower() or "security" in sender.lower():
            if not sender.endswith("@company.com"):
                score += 40
                reasons.append("Sender impersonating authority figures.")
                attack_type = "Impersonation"

        # 3. URL Analysis
        for url in urls:
            if "bit.ly" in url or "tinyurl" in url:
                score += 15
                reasons.append("Uses URL shorteners to hide destination.")
            if re.search(r"http://\d{1,3}\.\d{1,3}", url):
                score += 50
                reasons.append("URL uses raw IP address.")

        # Final Verdict Logic
        if score >= 70:
            verdict = "Phishing"
        elif score >= 30:
            verdict = "Suspicious"
        else:
            verdict = "Benign"

        return AnalysisResult(
            risk_score=min(score, 100),
            verdict=verdict,
            reasons=reasons,
            attack_type=attack_type
        )

        return AnalysisResult(
            risk_score=min(score, 100),
            verdict=verdict,
            reasons=reasons,
            attack_type=attack_type
        )

# Singleton instance
detector = PhishingDetector()
