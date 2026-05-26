import pickle
import os

model_path = r"backend/app/ml/models/phishing_model.pkl"

try:
    with open(model_path, "rb") as f:
        model = pickle.load(f)
    print("✅ Model loaded successfully.")
    
    # Test Prediction
    test_text = ["URGENT: Your account will be suspended. Click here to verify."]
    prob = model.predict_proba(test_text)[0][1]
    
    print(f"Test Text: '{test_text[0]}'")
    print(f"Phishing Probability: {prob:.4f}")
    
    if prob > 0.5:
        print("Verdict: PHISHING detected (Expected for this text)")
    else:
        print("Verdict: SAFE")

except Exception as e:
    print(f"❌ Verification failed: {e}")
