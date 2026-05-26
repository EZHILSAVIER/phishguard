import pandas as pd
import pickle
import os
import argparse
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.pipeline import Pipeline

# Configuration
MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(MODEL_DIR, "models", "phishing_model.pkl")
VECTORIZER_PATH = os.path.join(MODEL_DIR, "models", "vectorizer.pkl")

# Ensure models directory exists
os.makedirs(os.path.join(MODEL_DIR, "models"), exist_ok=True)

def train_model(dataset_path):
    print(f"Loading dataset from {dataset_path}...")
    
    try:
        # Load dataset with encoding fallback
        df = None
        encodings = ['utf-8', 'latin-1', 'iso-8859-1', 'cp1252']
        
        for encoding in encodings:
            try:
                print(f"Trying encoding: {encoding}...")
                df = pd.read_csv(dataset_path, encoding=encoding)
                print("Success!")
                break
            except UnicodeDecodeError:
                continue
                
        if df is None:
            print("Error: Failed to read CSV with common encodings.")
            return

        # Simple heuristic to find text and label columns if not standard
        # Added 'message' for the provided dataset
        text_col = next((col for col in df.columns if 'text' in col.lower() or 'email' in col.lower() or 'content' in col.lower() or 'message' in col.lower()), None)
        label_col = next((col for col in df.columns if 'label' in col.lower() or 'type' in col.lower() or 'class' in col.lower()), None)

        if not text_col or not label_col:
            print(f"Error: Could not automatically identify text/label columns. Found: {df.columns}")
            print("Please rename columns to 'text' and 'label' or modify this script.")
            return

        print(f"Using Text Column: '{text_col}'")
        print(f"Using Label Column: '{label_col}'")

        # Drop NaNs
        df = df.dropna(subset=[text_col, label_col])
        
        # Normalize Labels if needed (e.g. 'spam'/'ham' -> 1/0)
        # We want Phishing (Bad) = 1, Safe (Good) = 0
        y = df[label_col].apply(lambda x: 1 if str(x).lower().strip() in ['spam', 'phishing', 'bad', '1'] else 0)
        X = df[text_col]
        
        print(f"Label Distribution:\n{y.value_counts()}")

        # Split Data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        print(f"Training set size: {len(X_train)}")
        print(f"Test set size: {len(X_test)}")

        # Create Pipeline: TF-IDF -> Random Forest
        # TfidfVectorizer converts text to numerical vectors
        # RandomForest is robust and accurate
        pipeline = Pipeline([
            ('tfidf', TfidfVectorizer(max_features=5000, stop_words='english')),
            ('clf', RandomForestClassifier(n_estimators=100, random_state=42))
        ])

        print("Training Random Forest Classifier...")
        pipeline.fit(X_train, y_train)

        # Evaluate
        print("Evaluating Model...")
        y_pred = pipeline.predict(X_test)
        
        accuracy = accuracy_score(y_test, y_pred)
        print(f"\n--- Results ---")
        print(f"Accuracy: {accuracy * 100:.2f}%")
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))

        # Save Model
        print(f"Saving model to {MODEL_PATH}...")
        with open(MODEL_PATH, 'wb') as f:
            pickle.dump(pipeline, f)
        
        print("Done! Model is ready for use.")

    except FileNotFoundError:
        print(f"Error: Dataset file not found at {dataset_path}")
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Phishing Detection Model")
    parser.add_argument("dataset", help="Path to your CSV dataset (e.g., dataset.csv)")
    args = parser.parse_args()

    train_model(args.dataset)
